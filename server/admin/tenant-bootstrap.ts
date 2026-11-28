import { createAuditLog, createTenant } from "../admin-storage";
import { AUTH_COOKIE, AUTH_COOKIE_OPTIONS, signToken } from "../auth";
import { db } from "../db";
import { getAuthUser, requireAuth } from "../middleware";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { Express } from "express";

export function registerAdminTenantBootstrapRoutes(app: Express) {
  app.post("/api/admin/ensure-tenant", requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(req);

      if (user.tenantId) {
        return res.json({ tenantId: user.tenantId, alreadyExists: true });
      }

      const tenant = await createTenant(user.name || user.email || "My Business");
      await (db.update(users) as any)
        .set({ tenantId: tenant.id, role: "owner" })
        .where(eq(users.id, user.id));

      const updatedUser = { ...user, tenantId: tenant.id, role: "owner" as const };
      const token = signToken(updatedUser);
      res.cookie(AUTH_COOKIE, token, {
        ...AUTH_COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      await createAuditLog({
        tenantId: tenant.id,
        userId: user.id,
        action: "create",
        entity: "tenant",
        entityId: tenant.id,
        metadata: { name: tenant.name },
      });

      res.json({ tenantId: tenant.id, token, alreadyExists: false });
    } catch (err) {
      next(err);
    }
  });
}
