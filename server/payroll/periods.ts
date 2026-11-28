import { ensurePro } from "./route-helpers";
import { db } from "../db";
import { getAuthUser, requireAuth, requireOwner, requireTenant } from "../middleware";
import { payrollAuditLog, payrollEntries, payrollPeriods } from "@shared/schema";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { Express } from "express";
import { z } from "zod";

export function registerPayrollPeriodRoutes(app: Express) {
  app.post(
    "/api/payroll/periods",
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
          notes: z.string().optional().default(""),
          entries: z
            .array(
              z.object({
                userId: z.string(),
                employeeName: z.string().nullable().optional(),
                wageType: z.string(),
                hoursWorked: z.number().optional(),
                baseAmount: z.union([z.string(), z.number()]).transform(String),
                commissionAmount: z.union([z.string(), z.number()]).transform(String).optional(),
                tipAmount: z.union([z.string(), z.number()]).transform(String).optional(),
                bonusAmount: z.union([z.string(), z.number()]).transform(String).optional(),
                deductionAmount: z.union([z.string(), z.number()]).transform(String).optional(),
                advanceAmount: z.union([z.string(), z.number()]).transform(String).optional(),
                netAmount: z.union([z.string(), z.number()]).transform(String),
                notes: z.string().optional(),
              }),
            )
            .optional()
            .default([]),
        });
        const input = schema.parse(req.body);

        const rows = (await db
          .insert(payrollPeriods as any)
          .values({
            tenantId: user.tenantId,
            userId: user.id,
            name: input.name,
            startDate: input.from,
            endDate: input.to,
            notes: input.notes || null,
            status: "draft",
          })
          .returning()) as any[];
        const period = rows[0];

        if (input.entries.length > 0) {
          await db.insert(payrollEntries as any).values(
            input.entries.map((e) => ({
              periodId: (period as any).id,
              userId: e.userId,
              employeeName: e.employeeName ?? null,
              wageType: e.wageType,
              hoursWorked: e.hoursWorked ?? 0,
              baseAmount: e.baseAmount,
              commissionAmount: e.commissionAmount ?? "0",
              tipAmount: e.tipAmount ?? "0",
              bonusAmount: e.bonusAmount ?? "0",
              deductionAmount: e.deductionAmount ?? "0",
              advanceAmount: e.advanceAmount ?? "0",
              netAmount: e.netAmount,
              notes: e.notes ?? "",
            })),
          );
        }

        res.status(201).json({ period, entryCount: input.entries.length });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.issues[0].message });
        next(err);
      }
    },
  );

  app.get("/api/payroll/periods", requireAuth, requireTenant, async (req, res, next) => {
    try {
      if (!(await ensurePro(req, res))) return;
      const user = getAuthUser(req);
      const periods = await db
        .select()
        .from(payrollPeriods as any)
        .where(
          and(
            eq((payrollPeriods as any).tenantId, user.tenantId!),
            isNull((payrollPeriods as any).deletedAt),
          ),
        )
        .orderBy(desc((payrollPeriods as any).createdAt));
      res.json(periods);
    } catch (err: unknown) {
      next(err);
    }
  });

  app.get(
    "/api/payroll/periods/:id/entries",
    requireAuth,
    requireTenant,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const [period] = await db
          .select()
          .from(payrollPeriods as any)
          .where(eq((payrollPeriods as any).id, id));
        if (!period || (period as any).tenantId !== user.tenantId)
          return res.status(404).json({ message: "Not found" });
        const entries = await db
          .select()
          .from(payrollEntries as any)
          .where(eq((payrollEntries as any).periodId, id));
        res.json(entries);
      } catch (err) {
        next(err);
      }
    },
  );

  app.post(
    "/api/payroll/periods/:id/finalize",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const [period] = await db
          .select()
          .from(payrollPeriods as any)
          .where(eq((payrollPeriods as any).id, id));
        if (!period || (period as any).tenantId !== user.tenantId)
          return res.status(404).json({ message: "Not found" });
        if ((period as any).status !== "draft")
          return res.status(409).json({ message: "Period is not in draft status" });
        const [updated] = (await db
          .update(payrollPeriods as any)
          .set({ status: "finalized", finalizedAt: new Date().toISOString() })
          .where(eq((payrollPeriods as any).id, id))
          .returning()) as any[];
        await db.insert(payrollAuditLog as any).values({
          tenantId: user.tenantId,
          action: "finalize",
          periodId: id,
          periodName: (period as any).name,
          startDate: (period as any).startDate,
          endDate: (period as any).endDate,
          performedBy: user.id,
          performedByName: user.name || user.email || user.id,
          totalAmount: (period as any).totalAmount,
        });
        res.json(updated);
      } catch (err) {
        next(err);
      }
    },
  );

  app.post(
    "/api/payroll/periods/:id/pay",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const bodySchema = z.object({
          paymentMethod: z.string().optional().default("cash"),
          paymentReference: z.string().optional().default(""),
        });
        const body = bodySchema.parse(req.body ?? {});
        const [period] = await db
          .select()
          .from(payrollPeriods as any)
          .where(eq((payrollPeriods as any).id, id));
        if (!period || (period as any).tenantId !== user.tenantId)
          return res.status(404).json({ message: "Not found" });
        if ((period as any).status !== "finalized")
          return res.status(409).json({ message: "Period must be finalized first" });
        const [updated] = (await db
          .update(payrollPeriods as any)
          .set({
            status: "paid",
            paidAt: new Date().toISOString(),
            paymentMethod: body.paymentMethod || "cash",
            paymentReference: body.paymentReference || null,
          })
          .where(eq((payrollPeriods as any).id, id))
          .returning()) as any[];
        const entryRows = await db
          .select()
          .from(payrollEntries as any)
          .where(eq((payrollEntries as any).periodId, id));
        await db.insert(payrollAuditLog as any).values({
          tenantId: user.tenantId,
          action: "mark_paid",
          periodId: id,
          periodName: (period as any).name,
          startDate: (period as any).startDate,
          endDate: (period as any).endDate,
          paymentMethod: body.paymentMethod || "cash",
          paymentReference: body.paymentReference || null,
          entryCount: (entryRows as any[]).length,
          totalAmount: (period as any).totalAmount,
          performedBy: user.id,
          performedByName: user.name || user.email || user.id,
        });
        res.json(updated);
      } catch (err) {
        next(err);
      }
    },
  );

  app.delete(
    "/api/payroll/periods/:id",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const [period] = await db
          .select()
          .from(payrollPeriods as any)
          .where(eq((payrollPeriods as any).id, id));
        if (!period || (period as any).tenantId !== user.tenantId)
          return res.status(404).json({ message: "Not found" });
        if ((period as any).status !== "draft")
          return res.status(409).json({ message: "Only draft periods can be deleted" });
        await db
          .update(payrollPeriods as any)
          .set({ deletedAt: new Date().toISOString() })
          .where(eq((payrollPeriods as any).id, id));
        await db.insert(payrollAuditLog as any).values({
          tenantId: user.tenantId,
          action: "delete",
          periodId: id,
          periodName: (period as any).name,
          startDate: (period as any).startDate,
          endDate: (period as any).endDate,
          performedBy: user.id,
          performedByName: user.name || user.email || user.id,
          totalAmount: (period as any).totalAmount,
        });
        res.json({ ok: true });
      } catch (err) {
        next(err);
      }
    },
  );

  app.put(
    "/api/payroll/entries/:id",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const entryId = Number(req.params.id);
        const schema = z.object({
          hoursWorked: z.union([z.string(), z.number()]).transform(String).optional(),
          baseAmount: z.union([z.string(), z.number()]).transform(String).optional(),
          commissionAmount: z.union([z.string(), z.number()]).transform(String).optional(),
          tipAmount: z.union([z.string(), z.number()]).transform(String).optional(),
          bonusAmount: z.union([z.string(), z.number()]).transform(String).optional(),
          deductionAmount: z.union([z.string(), z.number()]).transform(String).optional(),
          advanceAmount: z.union([z.string(), z.number()]).transform(String).optional(),
          netAmount: z.union([z.string(), z.number()]).transform(String).optional(),
          notes: z.string().optional(),
        });
        const input = schema.parse(req.body);
        const [entry] = await db
          .select()
          .from(payrollEntries as any)
          .where(eq((payrollEntries as any).id, entryId));
        if (!entry) return res.status(404).json({ message: "Entry not found" });
        const [period] = await db
          .select()
          .from(payrollPeriods as any)
          .where(eq((payrollPeriods as any).id, (entry as any).periodId));
        if (!period || (period as any).tenantId !== user.tenantId)
          return res.status(403).json({ message: "Unauthorized" });
        if ((period as any).status !== "draft")
          return res.status(409).json({ message: "Can only edit entries in draft periods" });
        const [updated] = (await db
          .update(payrollEntries as any)
          .set(input as any)
          .where(eq((payrollEntries as any).id, entryId))
          .returning()) as any[];

        const allEntries = await db
          .select()
          .from(payrollEntries as any)
          .where(eq((payrollEntries as any).periodId, (period as any).id));
        const newTotal = (allEntries as any[]).reduce(
          (s, e) => s + (parseFloat(e.netAmount) || 0),
          0,
        );
        await db
          .update(payrollPeriods as any)
          .set({ totalAmount: newTotal.toFixed(2) })
          .where(eq((payrollPeriods as any).id, (period as any).id));
        res.json(updated);
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.issues[0].message });
        next(err);
      }
    },
  );
}
