import {
  assignBranch,
  banUser,
  bulkAssignBranches,
  createAuditLog,
  createStaffUser,
  deleteUser,
  getBranch,
  getDeletedUsers,
  getTenantUsers,
  getUserBranches,
  getUserById,
  hashPassword,
  removeBranch,
  restoreDeletedUser,
  unbanUser,
  updateUserRole,
} from "../admin-storage";
import { AUTH_COOKIE, AUTH_COOKIE_OPTIONS, bannedUserIds, signToken } from "../auth";
import { db } from "../db";
import {
  getAuthUser,
  getSubscription,
  isBusinessSubscription,
  isProSubscription,
  requireAdminOrAbove,
  requireAuth,
  requireOwner,
  requireTenant,
} from "../middleware";
import { invalidateTenantCache } from "../storage";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { Express } from "express";
import { z } from "zod";

export function registerAdminUserRoutes(app: Express) {
  app.get(
    "/api/admin/users",
    requireAuth,
    requireTenant,
    requireAdminOrAbove,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const { status, role, sort, order } = req.query as Record<string, string>;

        // B-pattern: ?status=deleted returns soft-deleted users
        if (status === "deleted") {
          if (user.role !== "owner")
            return res.status(403).json({ message: "Only owners can view deleted users." });
          const sub = await getSubscription(user.tenantId!);
          if (!isBusinessSubscription(sub)) {
            return res.status(403).json({
              message: "Restoring deleted staff is a Business Suite feature.",
              code: "UPGRADE_REQUIRED",
            });
          }
          const deleted = await getDeletedUsers(user.tenantId!);
          return res.json(
            deleted.map((u) => ({ ...u, passwordHash: undefined, staffPin: undefined })),
          );
        }

        const tenantUsers = await getTenantUsers(user.tenantId!);
        const isOwner = user.role === "owner";

        let result = tenantUsers.map((u) => {
          const { passwordHash: _ph, resetToken: _rt, resetTokenExpires: _rte, ...safe } = u as any;
          if (!isOwner && u.id !== user.id) {
            return {
              ...safe,
              wageType: undefined,
              wageRate: undefined,
              commissionPercent: undefined,
            };
          }
          return safe;
        });

        // B-pattern: ?role=admin filters by role
        if (role) {
          result = result.filter((u: any) => u.role === role);
        }

        // B-pattern: ?sort=name&order=asc
        if (sort) {
          const dir = order === "desc" ? -1 : 1;
          result = [...result].sort((a: any, b: any) => {
            const va = a[sort] ?? "";
            const vb = b[sort] ?? "";
            return va < vb ? -dir : va > vb ? dir : 0;
          });
        }

        res.json(result);
      } catch (err) {
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/users",
    requireAuth,
    requireTenant,
    requireAdminOrAbove,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const sub = await getSubscription(user.tenantId!);
        const tenantUsers = await getTenantUsers(user.tenantId!);
        if (!isProSubscription(sub)) {
          if (tenantUsers.length >= 3) {
            return res.status(403).json({
              message:
                "The Free plan includes the owner plus 2 staff accounts. Upgrade to Pro to add more team members.",
              code: "STAFF_LIMIT_REACHED",
            });
          }
        } else if (!isBusinessSubscription(sub)) {
          if (tenantUsers.length >= 16) {
            return res.status(403).json({
              message:
                "The Pro plan supports up to 15 staff accounts. Upgrade to Business for unlimited team members.",
              code: "STAFF_LIMIT_REACHED",
            });
          }
        }

        const input = z
          .object({
            name: z.string().min(1),
            role: z.enum(["manager", "admin", "cashier", "staff"]),
            branchIds: z.array(z.number()).min(1, "Assign at least one branch"),
            pin: z.string().min(4).max(6).regex(/^\d+$/, "PIN must be 4–6 digits").optional(),
          })
          .parse(req.body);

        if (user.role === "admin" && (input.role === "admin" || input.role === "manager")) {
          return res.status(403).json({ message: "Admins cannot create admin or manager users" });
        }

        const hashedPin = input.pin ? await hashPassword(input.pin) : undefined;

        const newUser = await createStaffUser(user.tenantId!, {
          name: input.name,
          role: input.role as "manager" | "admin" | "cashier" | "staff",
          hashedPin,
        });

        await bulkAssignBranches(newUser.id, input.branchIds);

        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "create",
          entity: "user",
          entityId: newUser.id,
          metadata: { name: newUser.name, role: newUser.role },
        });
        res.status(201).json({ ...newUser, staffPin: undefined, branches: input.branchIds });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.errors[0].message });
        next(err);
      }
    },
  );

  app.put(
    "/api/admin/users/:id",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const targetId = req.params.id as string;
        const input = z
          .object({
            role: z.enum(["owner", "manager", "admin", "cashier", "staff"]).optional(),
            name: z.string().min(1).optional(),
          })
          .parse(req.body);

        if (input.role && targetId === user.id) {
          return res.status(403).json({ message: "You cannot change your own role." });
        }

        if (input.role) {
          const updated = await updateUserRole(targetId, user.tenantId!, input.role);
          if (!updated) return res.status(404).json({ message: "User not found" });
          invalidateTenantCache(targetId);
          await createAuditLog({
            tenantId: user.tenantId!,
            userId: user.id,
            action: "update_role",
            entity: "user",
            entityId: targetId,
            metadata: { role: input.role },
          });
        }
        const updated = await getUserById(targetId);
        res.json({ ...updated, passwordHash: undefined });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.errors[0].message });
        next(err);
      }
    },
  );

  app.delete(
    "/api/admin/users/:id",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const targetId = req.params.id as string;
        if (targetId === user.id)
          return res.status(400).json({ message: "Cannot delete yourself" });
        const target = await getUserById(targetId);
        if (!target || target.tenantId !== user.tenantId)
          return res.status(404).json({ message: "User not found" });
        await deleteUser(targetId, user.tenantId!);
        bannedUserIds.delete(targetId);
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "delete",
          entity: "user",
          entityId: targetId,
          metadata: { name: target.name },
        });
        res.status(204).end();
      } catch (err) {
        next(err);
      }
    },
  );

  app.get(
    "/api/admin/users/deleted",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const sub = await getSubscription(user.tenantId!);
        if (!isBusinessSubscription(sub)) {
          return res.status(403).json({
            message: "Restoring deleted staff is a Business Suite feature.",
            code: "UPGRADE_REQUIRED",
          });
        }
        const deleted = await getDeletedUsers(user.tenantId!);
        res.json(deleted.map((u) => ({ ...u, passwordHash: undefined, staffPin: undefined })));
      } catch (err) {
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/users/:id/restore",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const sub = await getSubscription(user.tenantId!);
        if (!isBusinessSubscription(sub)) {
          return res.status(403).json({
            message: "Restoring deleted staff is a Business Suite feature.",
            code: "UPGRADE_REQUIRED",
          });
        }
        const targetId = req.params.id as string;
        const restored = await restoreDeletedUser(targetId, user.tenantId!);
        if (!restored) return res.status(404).json({ message: "User not found" });
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "restore",
          entity: "user",
          entityId: targetId,
          metadata: { name: restored.name },
        });
        res.json({ ...restored, passwordHash: undefined, staffPin: undefined });
      } catch (err) {
        next(err);
      }
    },
  );

  app.patch(
    "/api/admin/users/:id/ban",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const targetId = req.params.id as string;
        if (targetId === user.id)
          return res.status(400).json({ message: "Cannot revoke your own access" });
        const { banned } = z.object({ banned: z.boolean() }).parse(req.body);
        let updated;
        if (banned) {
          updated = await banUser(targetId, user.tenantId!);
          bannedUserIds.add(targetId);
          await createAuditLog({
            tenantId: user.tenantId!,
            userId: user.id,
            action: "ban",
            entity: "user",
            entityId: targetId,
            metadata: {},
          });
        } else {
          updated = await unbanUser(targetId, user.tenantId!);
          bannedUserIds.delete(targetId);
          await createAuditLog({
            tenantId: user.tenantId!,
            userId: user.id,
            action: "unban",
            entity: "user",
            entityId: targetId,
            metadata: {},
          });
        }
        if (!updated) return res.status(404).json({ message: "User not found" });
        res.json({ ok: true, isBanned: updated.isBanned });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.errors[0].message });
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/users/:id/branches",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const { branchId } = z.object({ branchId: z.number() }).parse(req.body);
        const branch = await getBranch(branchId, user.tenantId!);
        if (!branch) return res.status(404).json({ message: "Branch not found" });
        await assignBranch(req.params.id as string, branchId);
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "assign_branch",
          entity: "user",
          entityId: req.params.id as string,
          metadata: { branchId },
        });
        res.json({ ok: true });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.errors[0].message });
        next(err);
      }
    },
  );

  app.delete(
    "/api/admin/users/:id/branches/:branchId",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        await removeBranch(req.params.id as string, Number(req.params.branchId));
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "remove_branch",
          entity: "user",
          entityId: req.params.id as string,
          metadata: { branchId: Number(req.params.branchId) },
        });
        res.status(204).end();
      } catch (err) {
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/switch-branch",
    requireAuth,
    requireTenant,
    requireAdminOrAbove,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const { branchId } = z.object({ branchId: z.number().nullable() }).parse(req.body);

        if (branchId !== null && user.role === "cashier") {
          const assigned = await getUserBranches(user.id);
          if (!assigned.includes(branchId))
            return res.status(403).json({ message: "Not assigned to this branch" });
        }

        const dbUser = await getUserById(user.id);
        if (!dbUser) return res.status(404).json({ message: "User not found" });

        // Persist the selected branch to the DB so the next login restores it.
        await (db.update(users) as any)
          .set({ activeBranchId: branchId })
          .where(eq(users.id, user.id));

        const token = signToken({
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          avatar: dbUser.avatar,
          provider: dbUser.provider,
          tenantId: dbUser.tenantId,
          role: dbUser.role ?? "owner",
          activeBranchId: branchId,
        });
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "switch_branch",
          entity: "user",
          entityId: user.id,
          metadata: { branchId },
        });
        res.cookie(AUTH_COOKIE, token, { ...AUTH_COOKIE_OPTIONS, maxAge: 7 * 24 * 60 * 60 * 1000 });
        res.json({ token, activeBranchId: branchId });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.errors[0].message });
        next(err);
      }
    },
  );
}
