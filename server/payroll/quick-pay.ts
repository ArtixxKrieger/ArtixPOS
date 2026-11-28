import { ensurePro } from "./route-helpers";
import { db } from "../db";
import { getAuthUser, requireAuth, requireOwner, requireTenant } from "../middleware";
import {
  payrollAuditLog,
  payrollEntries,
  payrollPeriods,
  sales,
  timeLogs,
  userBranches,
  users,
} from "@shared/schema";
import { and, eq, gte, inArray, isNotNull, isNull, lte } from "drizzle-orm";
import type { Express } from "express";
import { z } from "zod";

export function registerPayrollQuickPayRoutes(app: Express) {
  app.post(
    "/api/payroll/quick-pay",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const schema = z.object({
          name: z.string().min(1),
          from: z.string().min(1),
          to: z.string().min(1),
          branchId: z.number().optional().nullable(),
          paymentMethod: z.string().optional().default("cash"),
          paymentReference: z.string().optional().default(""),
          force: z.boolean().optional().default(false),
        });
        const input = schema.parse(req.body);

        if (!input.force) {
          const overlap = (await db
            .select()
            .from(payrollPeriods as any)
            .where(
              and(
                eq((payrollPeriods as any).tenantId, user.tenantId),
                eq((payrollPeriods as any).status, "paid"),
                isNull((payrollPeriods as any).deletedAt),
                lte((payrollPeriods as any).startDate, input.to),
                gte((payrollPeriods as any).endDate, input.from),
              ),
            )) as any[];
          if (overlap.length > 0) {
            return res.status(409).json({
              message: "A paid period already exists for this date range.",
              conflict: {
                name: overlap[0].name,
                startDate: overlap[0].startDate,
                endDate: overlap[0].endDate,
              },
            });
          }
        }

        let tenantUsers = await db
          .select()
          .from(users)
          .where(and(eq(users.tenantId, user.tenantId!), isNull(users.deletedAt)));
        if (input.branchId) {
          const branchRows = await db
            .select({ userId: userBranches.userId })
            .from(userBranches)
            .where(eq(userBranches.branchId, input.branchId));
          const branchUserIds = new Set(branchRows.map((r) => r.userId));
          tenantUsers = tenantUsers.filter((u) => branchUserIds.has(u.id));
        }
        const userIds = tenantUsers.map((u) => u.id);

        const fromISO = `${input.from}T00:00:00.000Z`;
        const toISO = `${input.to}T23:59:59.999Z`;
        const logs = userIds.length
          ? await db
              .select()
              .from(timeLogs)
              .where(
                and(
                  inArray(timeLogs.userId, userIds),
                  isNotNull(timeLogs.clockOut),
                  gte(timeLogs.clockIn, fromISO),
                  lte(timeLogs.clockIn, toISO),
                ),
              )
          : [];
        const tenantSales = userIds.length
          ? await db
              .select({ cashierId: sales.cashierId, total: sales.total })
              .from(sales)
              .where(
                and(
                  inArray(sales.userId, userIds),
                  isNull(sales.deletedAt),
                  gte(sales.createdAt, fromISO),
                  lte(sales.createdAt, toISO),
                ),
              )
          : [];

        const hoursMap = new Map<string, number>();
        for (const log of logs) {
          if (!log.clockOut) continue;
          const gross =
            (new Date(log.clockOut).getTime() - new Date(log.clockIn).getTime()) / 3600000;
          const breakH = (log.breakMinutes ?? 0) / 60;
          hoursMap.set(log.userId, (hoursMap.get(log.userId) ?? 0) + Math.max(0, gross - breakH));
        }
        const salesMap = new Map<string, number>();
        for (const s of tenantSales) {
          if (!s.cashierId) continue;
          salesMap.set(s.cashierId, (salesMap.get(s.cashierId) ?? 0) + (parseFloat(s.total) || 0));
        }

        const now = new Date().toISOString();

        const [period] = (await db
          .insert(payrollPeriods as any)
          .values({
            tenantId: user.tenantId,
            userId: user.id,
            createdBy: user.id,
            name: input.name,
            startDate: input.from,
            endDate: input.to,
            status: "paid",
            finalizedAt: now,
            paidAt: now,
            paymentMethod: input.paymentMethod || "cash",
            paymentReference: input.paymentReference || null,
          })
          .returning()) as any[];

        const payableUsers = tenantUsers.filter((u) => u.wageType && u.wageType !== "none");
        const entries = payableUsers.map((u) => {
          const wageType = u.wageType as string;
          const wageRate = parseFloat(u.wageRate ?? "0") || 0;
          const commissionPct = parseFloat(u.commissionPercent ?? "0") || 0;
          const hoursWorked = Number((hoursMap.get(u.id) ?? 0).toFixed(2));
          const salesAmount = Number((salesMap.get(u.id) ?? 0).toFixed(2));
          let payout = 0;
          if (wageType === "hourly") payout = hoursWorked * wageRate;
          else if (wageType === "monthly") payout = wageRate;
          else if (wageType === "commission") payout = (salesAmount * commissionPct) / 100;
          return {
            periodId: period.id,
            employeeUserId: u.id,
            employeeName: u.name || u.email || "Staff",
            wageType,
            wageRate: String(wageRate),
            hoursWorked: hoursWorked.toFixed(2),
            baseAmount: payout.toFixed(2),
            commissionAmount: "0",
            tipAmount: "0",
            bonusAmount: "0",
            deductionAmount: "0",
            advanceAmount: "0",
            netAmount: payout.toFixed(2),
            notes: "",
          };
        });

        if (entries.length > 0) {
          await db.insert(payrollEntries as any).values(entries);
        }

        const totalAmount = entries.reduce((s, e) => s + parseFloat(e.netAmount), 0);
        const [updated] = (await db
          .update(payrollPeriods as any)
          .set({ totalAmount: totalAmount.toFixed(2) })
          .where(eq((payrollPeriods as any).id, period.id))
          .returning()) as any[];

        await db.insert(payrollAuditLog as any).values({
          tenantId: user.tenantId,
          action: "quick_pay",
          periodId: period.id,
          periodName: input.name,
          startDate: input.from,
          endDate: input.to,
          paymentMethod: input.paymentMethod || "cash",
          paymentReference: input.paymentReference || null,
          entryCount: entries.length,
          totalAmount: totalAmount.toFixed(2),
          performedBy: user.id,
          performedByName: user.name || user.email || user.id,
        });
        res.status(201).json({ period: updated, entryCount: entries.length, totalAmount });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.errors[0].message });
        next(err);
      }
    },
  );
}
