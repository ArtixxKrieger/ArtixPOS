import { ensurePro } from "./route-helpers";
import { db } from "../db";
import { getAuthUser, requireAuth, requireTenant } from "../middleware";
import { payrollEntries, payrollPeriods } from "@shared/schema";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import type { Express } from "express";

export function registerPayrollAnalyticsRoutes(app: Express) {
  app.get("/api/payroll/analytics", requireAuth, requireTenant, async (req, res, next) => {
    try {
      if (!(await ensurePro(req, res))) return;
      const user = getAuthUser(req);

      const recentPeriods = (await db
        .select()
        .from(payrollPeriods as any)
        .where(
          and(
            eq((payrollPeriods as any).tenantId, user.tenantId!),
            isNull((payrollPeriods as any).deletedAt),
          ),
        )
        .orderBy(desc((payrollPeriods as any).createdAt))
        .limit(12)) as any[];

      if (!recentPeriods.length)
        return res.json({ periods: [], topEarners: [], wageTypeBreakdown: [] });

      const periodIds = recentPeriods.map((p: any) => p.id);
      const allEntries = (await db
        .select()
        .from(payrollEntries as any)
        .where(inArray((payrollEntries as any).periodId, periodIds))) as any[];

      const periodTotals = recentPeriods
        .map((p: any) => ({
          id: p.id,
          name: p.name,
          startDate: p.startDate,
          endDate: p.endDate,
          status: p.status,
          totalAmount: parseFloat(p.totalAmount || "0"),
        }))
        .reverse();

      const earnerMap = new Map<string, { name: string; total: number; periods: number }>();
      for (const e of allEntries) {
        const net = parseFloat(e.netAmount || "0");
        const existing = earnerMap.get(e.employeeUserId);
        if (existing) {
          existing.total += net;
          existing.periods++;
        } else earnerMap.set(e.employeeUserId, { name: e.employeeName, total: net, periods: 1 });
      }
      const topEarners = Array.from(earnerMap.values())
        .sort((a, b) => b.total - a.total)
        .slice(0, 8);

      const wageTypeMap = new Map<string, number>();
      for (const e of allEntries) {
        const net = parseFloat(e.netAmount || "0");
        wageTypeMap.set(e.wageType, (wageTypeMap.get(e.wageType) ?? 0) + net);
      }
      const wageTypeBreakdown = Array.from(wageTypeMap.entries())
        .map(([type, total]) => ({ type, total }))
        .sort((a, b) => b.total - a.total);

      res.json({ periods: periodTotals, topEarners, wageTypeBreakdown });
    } catch (err) {
      next(err);
    }
  });
}
