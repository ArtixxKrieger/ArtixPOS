import { ensurePro } from "./route-helpers";
import { db } from "../db";
import { getAuthUser, requireAuth, requireOwner, requireTenant } from "../middleware";
import { payrollAuditLog } from "@shared/schema";
import { desc, eq } from "drizzle-orm";
import type { Express } from "express";

export function registerPayrollAuditRoutes(app: Express) {
  app.get(
    "/api/payroll/audit-log",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const limit = Math.min(Number(req.query.limit) || 100, 500);
        const offset = Number(req.query.offset) || 0;
        const rows = (await db
          .select()
          .from(payrollAuditLog as any)
          .where(eq((payrollAuditLog as any).tenantId, user.tenantId))
          .orderBy(desc((payrollAuditLog as any).performedAt))
          .limit(limit)
          .offset(offset)) as any[];
        res.json(rows);
      } catch (err) {
        next(err);
      }
    },
  );
}
