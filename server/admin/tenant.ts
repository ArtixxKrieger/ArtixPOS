import { createAuditLog, getTenant, updateTenant } from "../admin-storage";
import { getAuthUser, requireAuth, requireOwner, requireTenant } from "../middleware";
import type { Express } from "express";
import { z } from "zod";

export function registerAdminTenantRoutes(app: Express) {
  app.get("/api/admin/tenant", requireAuth, requireTenant, async (req, res, next) => {
    try {
      const { tenantId } = getAuthUser(req);
      const tenant = await getTenant(tenantId!);
      if (!tenant) return res.status(404).json({ message: "Tenant not found" });
      res.json(tenant);
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/admin/tenant", requireAuth, requireTenant, requireOwner, async (req, res, next) => {
    try {
      const user = getAuthUser(req);
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const tenant = await updateTenant(user.tenantId!, name);
      await createAuditLog({
        tenantId: user.tenantId!,
        userId: user.id,
        action: "update",
        entity: "tenant",
        entityId: user.tenantId!,
        metadata: { name },
      });
      res.json(tenant);
    } catch (err) {
      if (err instanceof z.ZodError)
        return res.status(400).json({ message: err.errors[0].message });
      next(err);
    }
  });
}
