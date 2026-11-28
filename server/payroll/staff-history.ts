import { ensurePro } from "./route-helpers";
import { db } from "../db";
import { getAuthUser, requireAuth, requireTenant } from "../middleware";
import { payrollEntries, payrollPeriods, users } from "@shared/schema";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { Express } from "express";

export function registerPayrollStaffHistoryRoutes(app: Express) {
  app.get("/api/payroll/staff/:id/history", requireAuth, requireTenant, async (req, res, next) => {
    try {
      if (!(await ensurePro(req, res))) return;
      const user = getAuthUser(req);
      const targetUserId = req.params.id;
      const tenantId = user.tenantId as string;
      const [target] = await db
        .select()
        .from(users)
        .where(and(eq(users.id, String(targetUserId)), eq(users.tenantId, tenantId)));
      if (!target) return res.status(404).json({ message: "Not found" });

      const entries = (await db
        .select({
          entryId: (payrollEntries as any).id,
          periodId: (payrollEntries as any).periodId,
          periodName: (payrollPeriods as any).name,
          startDate: (payrollPeriods as any).startDate,
          endDate: (payrollPeriods as any).endDate,
          status: (payrollPeriods as any).status,
          paidAt: (payrollPeriods as any).paidAt,
          netAmount: (payrollEntries as any).netAmount,
          baseAmount: (payrollEntries as any).baseAmount,
          hoursWorked: (payrollEntries as any).hoursWorked,
          wageType: (payrollEntries as any).wageType,
        })
        .from(payrollEntries as any)
        .innerJoin(
          payrollPeriods as any,
          eq((payrollEntries as any).periodId, (payrollPeriods as any).id),
        )
        .where(
          and(
            eq((payrollEntries as any).employeeUserId, targetUserId),
            isNull((payrollPeriods as any).deletedAt),
          ),
        )
        .orderBy(desc((payrollPeriods as any).createdAt))
        .limit(10)) as any[];

      res.json(entries);
    } catch (err) {
      next(err);
    }
  });
}
