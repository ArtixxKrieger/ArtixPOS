import { ensurePro } from "./route-helpers";
import { db } from "../db";
import { getAuthUser, requireAuth, requireOwner, requireTenant } from "../middleware";
import { payrollEntries, payrollPeriods } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { Express } from "express";
import { z } from "zod";

export function registerPayrollEntryRoutes(app: Express) {
  app.post(
    "/api/payroll/periods/:id/entries",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const periodId = Number(req.params.id);
        const [period] = await db
          .select()
          .from(payrollPeriods as any)
          .where(eq((payrollPeriods as any).id, periodId));
        if (!period || (period as any).tenantId !== user.tenantId)
          return res.status(404).json({ message: "Not found" });
        if ((period as any).status !== "draft")
          return res.status(409).json({ message: "Can only add entries to draft periods" });

        const schema = z.object({
          employeeUserId: z.string(),
          employeeName: z.string(),
          wageType: z.string().default("none"),
          wageRate: z.union([z.string(), z.number()]).transform(String).default("0"),
          hoursWorked: z.union([z.string(), z.number()]).transform(String).default("0"),
          baseAmount: z.union([z.string(), z.number()]).transform(String).default("0"),
          commissionAmount: z.union([z.string(), z.number()]).transform(String).default("0"),
          tipAmount: z.union([z.string(), z.number()]).transform(String).default("0"),
          bonusAmount: z.union([z.string(), z.number()]).transform(String).default("0"),
          deductionAmount: z.union([z.string(), z.number()]).transform(String).default("0"),
          advanceAmount: z.union([z.string(), z.number()]).transform(String).default("0"),
          netAmount: z.union([z.string(), z.number()]).transform(String),
          notes: z.string().optional().default(""),
        });
        const input = schema.parse(req.body);

        const [entry] = (await db
          .insert(payrollEntries as any)
          .values({
            periodId,
            employeeUserId: input.employeeUserId,
            employeeName: input.employeeName,
            wageType: input.wageType,
            wageRate: input.wageRate,
            hoursWorked: input.hoursWorked,
            baseAmount: input.baseAmount,
            commissionAmount: input.commissionAmount,
            tipAmount: input.tipAmount,
            bonusAmount: input.bonusAmount,
            deductionAmount: input.deductionAmount,
            advanceAmount: input.advanceAmount,
            netAmount: input.netAmount,
            notes: input.notes,
          })
          .returning()) as any[];

        const allEntries = await db
          .select()
          .from(payrollEntries as any)
          .where(eq((payrollEntries as any).periodId, periodId));
        const newTotal = (allEntries as any[]).reduce(
          (s, e) => s + (parseFloat(e.netAmount) || 0),
          0,
        );
        await db
          .update(payrollPeriods as any)
          .set({ totalAmount: newTotal.toFixed(2) })
          .where(eq((payrollPeriods as any).id, periodId));

        res.status(201).json(entry);
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.issues[0].message });
        next(err);
      }
    },
  );

  app.delete(
    "/api/payroll/entries/:id",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const entryId = Number(req.params.id);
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
          return res.status(409).json({ message: "Can only delete entries from draft periods" });
        await db.delete(payrollEntries as any).where(eq((payrollEntries as any).id, entryId));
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
        res.json({ ok: true });
      } catch (err) {
        next(err);
      }
    },
  );
}
