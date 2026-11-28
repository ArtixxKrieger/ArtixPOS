import { ensurePro } from "./route-helpers";
import { db } from "../db";
import { getAuthUser, requireAuth, requireOwner, requireTenant } from "../middleware";
import { branches, userBranches, users } from "@shared/schema";
import { and, eq, inArray, isNull } from "drizzle-orm";
import type { Express } from "express";
import { z } from "zod";

export function registerPayrollStaffRoutes(app: Express) {
  app.get("/api/payroll/staff", requireAuth, requireTenant, async (req, res, next) => {
    try {
      if (!(await ensurePro(req, res))) return;
      const user = getAuthUser(req);
      const list = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          wageType: users.wageType,
          wageRate: users.wageRate,
          commissionPercent: users.commissionPercent,
          staffGroup: users.staffGroup,
        })
        .from(users)
        .where(and(eq(users.tenantId, user.tenantId!), isNull(users.deletedAt)));

      const userIds = list.map((u) => u.id);
      const branchRows = userIds.length
        ? await db
            .select({
              userId: userBranches.userId,
              branchId: userBranches.branchId,
              branchName: branches.name,
            })
            .from(userBranches)
            .innerJoin(branches, eq(branches.id, userBranches.branchId))
            .where(inArray(userBranches.userId, userIds))
        : [];
      const branchMap = new Map<string, { branchId: number; branchName: string }>();
      for (const row of branchRows) {
        if (!branchMap.has(row.userId))
          branchMap.set(row.userId, { branchId: row.branchId, branchName: row.branchName });
      }
      res.json(
        list.map((u) => ({
          ...u,
          branchId: branchMap.get(u.id)?.branchId ?? null,
          branchName: branchMap.get(u.id)?.branchName ?? null,
        })),
      );
    } catch (err) {
      next(err);
    }
  });

  app.put(
    "/api/payroll/staff/:id",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        if (!(await ensurePro(req, res))) return;
        const user = getAuthUser(req);
        const schema = z.object({
          wageType: z.enum(["none", "hourly", "monthly", "commission"]),
          wageRate: z.union([z.string(), z.number()]).transform((v) => String(v)),
          commissionPercent: z
            .union([z.string(), z.number()])
            .transform((v) => String(v))
            .optional(),
          staffGroup: z.string().optional().nullable(),
        });
        const input = schema.parse(req.body);

        const [target] = await db
          .select()
          .from(users)
          .where(eq(users.id, req.params.id as string));
        if (!target || target.tenantId !== user.tenantId) {
          return res.status(404).json({ message: "Staff member not found" });
        }

        await db
          .update(users)
          .set({
            wageType: input.wageType,
            wageRate: input.wageRate,
            commissionPercent: input.commissionPercent ?? "0",
            staffGroup: input.staffGroup ?? null,
          })
          .where(eq(users.id, req.params.id as string));

        res.json({ ok: true });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.errors[0].message });
        next(err);
      }
    },
  );
}
