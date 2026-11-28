import { createAuditLog, getRolePermissionForRole, getTenantUsers } from "../admin-storage";
import { db } from "../db";
import {
  getAuthUser,
  requireAuth,
  requireManagerOrAbove,
  requireOwner,
  requireTenant,
} from "../middleware";
import { sales } from "@shared/schema";
import { and, desc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import type { Express } from "express";

export function registerAdminSalesRoutes(app: Express) {
  app.delete(
    "/api/sales/:id",
    requireAuth,
    requireTenant,
    requireManagerOrAbove,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);

        if (user.role !== "owner") {
          const perm = await getRolePermissionForRole(user.tenantId!, user.role);
          if (perm && perm.canDeleteSale === false) {
            return res.status(403).json({ message: "You don't have permission to delete sales" });
          }
        }

        const saleId = Number(req.params.id);

        const tenantUsers = await getTenantUsers(user.tenantId!);
        const userIds = tenantUsers.map((u) => u.id);

        const [sale] = await db
          .select()
          .from(sales)
          .where(
            and(eq(sales.id, saleId), inArray(sales.userId, userIds), isNull(sales.deletedAt)),
          );

        if (!sale) return res.status(404).json({ message: "Sale not found" });

        await (db.update(sales) as any)
          .set({ deletedAt: new Date().toISOString(), deletedBy: user.id })
          .where(eq(sales.id, saleId));

        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "delete_sale",
          entity: "sale",
          entityId: String(saleId),
          metadata: {
            total: sale.total,
            receiptNumber: (sale as any).receiptNumber ?? null,
            orNumber: (sale as any).orNumber ?? null,
            invoiceNumber: (sale as any).invoiceNumber ?? null,
            deletedBy: user.name || user.id,
          },
        });

        res.status(204).end();
      } catch (err) {
        next(err);
      }
    },
  );

  app.get(
    "/api/sales/deleted",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const tenantUsers = await getTenantUsers(user.tenantId!);
        const userIds = tenantUsers.map((u) => u.id);

        const deletedSales = await db
          .select()
          .from(sales)
          .where(and(inArray(sales.userId, userIds), isNotNull(sales.deletedAt)));

        res.json(deletedSales);
      } catch (err) {
        next(err);
      }
    },
  );

  app.get("/api/sales/export", requireAuth, requireTenant, requireOwner, async (req, res, next) => {
    try {
      const user = getAuthUser(req);
      const tenantUsers = await getTenantUsers(user.tenantId!);
      const userIds = tenantUsers.map((u) => u.id);
      const rows = await db
        .select()
        .from(sales)
        .where(and(inArray(sales.userId, userIds), isNull(sales.deletedAt)))
        .orderBy(desc(sales.createdAt));
      const headers = [
        "id",
        "createdAt",
        "receiptNumber",
        "orNumber",
        "invoiceNumber",
        "subtotal",
        "tax",
        "discount",
        "total",
        "paymentMethod",
        "customerName",
      ];
      const csv = [
        headers.join(","),
        ...rows.map((sale) =>
          [
            sale.id,
            sale.createdAt ?? "",
            (sale as any).receiptNumber ?? "",
            (sale as any).orNumber ?? "",
            (sale as any).invoiceNumber ?? "",
            sale.subtotal ?? "",
            sale.tax ?? "",
            sale.discount ?? "",
            sale.total ?? "",
            sale.paymentMethod ?? "",
            sale.customerName ?? "",
          ]
            .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
            .join(","),
        ),
      ].join("\n");
      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="sales-journal-${new Date().toISOString().slice(0, 10)}.csv"`,
      );
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Pragma", "no-cache");
      res.send(csv);
    } catch (err) {
      next(err);
    }
  });
}
