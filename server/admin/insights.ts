import {
  createAuditLog,
  getAuditLogs,
  getBranchAnalytics,
  getRolePermissions,
  getUserBranches,
  upsertRolePermission,
  verifyAuditLogChain,
} from "../admin-storage";
import {
  getAuthUser,
  requireAdminOrAbove,
  requireAuth,
  requireOwner,
  requireTenant,
} from "../middleware";
import type { Express } from "express";
import { z } from "zod";

export function registerAdminInsightsRoutes(app: Express) {
  app.get(
    "/api/admin/analytics",
    requireAuth,
    requireTenant,
    requireAdminOrAbove,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        let branchIds: number[] | undefined;
        if (user.role === "admin") {
          branchIds = await getUserBranches(user.id);
        }
        const analytics = await getBranchAnalytics(user.tenantId!, branchIds);
        res.json(analytics);
      } catch (err) {
        next(err);
      }
    },
  );

  app.get(
    "/api/admin/audit-logs",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const limit = Math.min(Number(req.query.limit) || 200, 1000);
        const {
          userId: filterUserId,
          action,
          entity,
          startDate,
          endDate,
        } = req.query as Record<string, string>;
        const logs = await getAuditLogs(user.tenantId!, {
          limit,
          userId: filterUserId || undefined,
          action: action || undefined,
          entity: entity || undefined,
          startDate: startDate || undefined,
          endDate: endDate ? endDate + "T23:59:59.999Z" : undefined,
        });
        res.json(logs);
      } catch (err) {
        next(err);
      }
    },
  );

  app.get(
    "/api/admin/audit-logs/verify",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const result = await verifyAuditLogChain(user.tenantId!);

        const safeBreaks = result.breaks.map(({ position, entryId, createdAt }) => ({
          position,
          entryId,
          createdAt,
        }));
        res.json({ ...result, breaks: safeBreaks });
      } catch (err) {
        next(err);
      }
    },
  );

  app.get(
    "/api/admin/permissions",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const perms = await getRolePermissions(user.tenantId!);
        res.json(perms);
      } catch (err) {
        next(err);
      }
    },
  );

  app.put(
    "/api/admin/permissions/:role",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const role = req.params.role as "manager" | "cashier";
        if (!["manager", "cashier"].includes(role)) {
          return res.status(400).json({
            message: "Invalid role. Only manager and cashier permissions can be configured.",
          });
        }
        const input = z
          .object({
            maxDiscountPercent: z.number().min(0).max(100).optional(),
            canRefund: z.boolean().optional(),
            canDeleteSale: z.boolean().optional(),
            canVoidOrder: z.boolean().optional(),
          })
          .parse(req.body);
        const perm = await upsertRolePermission(user.tenantId!, role, input);
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "update_permissions",
          entity: "role_permissions",
          metadata: { role, ...input },
        });
        res.json(perm);
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.errors[0].message });
        next(err);
      }
    },
  );

  app.get("/api/my-permissions", requireAuth, requireTenant, async (req, res, next) => {
    try {
      const user = getAuthUser(req);
      const { getRolePermissionForRole } = await import("../admin-storage");
      const perm = await getRolePermissionForRole(user.tenantId!, user.role);

      if (!perm) {
        return res.json({
          role: user.role,
          maxDiscountPercent: 100,
          canRefund: true,
          canDeleteSale: true,
          canVoidOrder: true,
        });
      }
      res.json({ ...perm, role: user.role });
    } catch (err) {
      next(err);
    }
  });
}
