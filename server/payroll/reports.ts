import { ensurePro } from "./route-helpers";
import { db } from "../db";
import { getAuthUser, requireAuth, requireTenant } from "../middleware";
import { payrollEntries, payrollPeriods } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { Express } from "express";

export function registerPayrollReportsRoutes(app: Express) {
  app.get(
    "/api/payroll/periods/:id/export-csv",
    requireAuth,
    requireTenant,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const _user = getAuthUser(req);
        const periodId = Number(req.params.id);

        const [period] = await db
          .select()

          .from(payrollPeriods as any)
          .where(eq((payrollPeriods as any).id, periodId));

        if (!period || (period as any).deletedAt) {
          return res.status(404).json({ message: "Period not found" });
        }

        const entries = await db
          .select()

          .from(payrollEntries as any)
          .where(eq((payrollEntries as any).periodId, periodId));

        const rows = (entries as any[]).map((e) => ({
          Employee: e.employeeName,
          "Wage Type": e.wageType,
          "Hours Worked": e.hoursWorked || "0",
          "Base Pay": e.baseAmount,
          Commission: e.commissionAmount || "0",
          Tips: e.tipAmount || "0",
          Bonus: e.bonusAmount || "0",
          Deductions: e.deductionAmount || "0",
          "Advance Deduction": e.advanceAmount || "0",
          "Net Pay": e.netAmount,
          Notes: e.notes || "",
        }));

        const headers = rows.length > 0 ? Object.keys(rows[0]) : [];

        const csvEscapeField = (v: unknown): string => JSON.stringify(v ?? "");
        const csvRow = (r: Record<string, unknown>): string =>
          headers.map((h) => csvEscapeField(r[h])).join(",");
        const lines = [headers.join(","), ...rows.map(csvRow)].join("\n");

        const name = ((period as any).name || `period-${periodId}`).replace(/[^a-z0-9_\-]/gi, "_");
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", `attachment; filename="payroll-${name}.csv"`);
        res.send(lines);
      } catch (err) {
        next(err);
      }
    },
  );
}
