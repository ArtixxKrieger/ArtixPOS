import {
  assignBranch,
  createAuditLog,
  createBranch,
  deleteBranch,
  getBranch,
  getBranches,
  getTenantUsers,
  getUserBranches,
  getUserById,
  recordBranchHeartbeat,
  setMainBranch,
  updateBranch,
} from "../admin-storage";
import { AUTH_COOKIE, AUTH_COOKIE_OPTIONS, signToken } from "../auth";
import { SEED_TEMPLATES, getSeedTemplate } from "../branch-seeds";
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
import { storage } from "../storage";
import {
  pendingOrders,
  productModifiers,
  productRecipes,
  productSizes,
  products,
  purchaseOrderItems,
  sales,
  tables,
  userBranches,
} from "@shared/schema";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import type { Express } from "express";
import { z } from "zod";

export function registerAdminBranchRoutes(app: Express) {
  app.get(
    "/api/admin/branches",
    requireAuth,
    requireTenant,
    requireAdminOrAbove,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        let branchList = await getBranches(user.tenantId!);

        if (user.role === "admin") {
          const assigned = await getUserBranches(user.id);
          branchList = branchList.filter((b) => assigned.includes(b.id));
        }
        res.json(branchList);
      } catch (err) {
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/branches",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const sub = await getSubscription(user.tenantId!);
        const existingBranches = await getBranches(user.tenantId!);
        if (!isProSubscription(sub)) {
          if (existingBranches.length >= 1) {
            return res.status(403).json({
              message:
                "The Free plan includes 1 branch. Upgrade to Pro when you are ready to manage multiple locations.",
              code: "BRANCH_LIMIT_REACHED",
            });
          }
        } else if (!isBusinessSubscription(sub)) {
          if (existingBranches.length >= 1) {
            return res.status(403).json({
              message:
                "The Pro plan includes 1 branch. Upgrade to Business to manage multiple locations.",
              code: "BRANCH_LIMIT_REACHED",
            });
          }
        } else {
          if (existingBranches.length >= 10) {
            return res.status(403).json({
              message:
                "The Business plan supports up to 10 branches. Contact support if you need more.",
              code: "BRANCH_LIMIT_REACHED",
            });
          }
        }
        const input = z
          .object({
            name: z.string().min(1),
            address: z.string().optional().nullable(),
            phone: z.string().optional().nullable(),
            email: z.string().email().optional().nullable(),
            website: z.string().optional().nullable(),
            description: z.string().optional().nullable(),
            color: z.string().optional().nullable(),
            timezone: z.string().optional().nullable(),
            taxRate: z.string().optional().nullable(),
            openingHours: z
              .record(
                z.string(),
                z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
              )
              .optional()
              .nullable(),
            isActive: z.boolean().optional().default(true),
            businessType: z.string().optional().nullable(),
            businessSubType: z.string().optional().nullable(),
          })
          .parse(req.body);
        const branch = await createBranch(user.tenantId!, input as any);
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "create",
          entity: "branch",
          entityId: String(branch.id),
          metadata: { name: branch.name },
        });

        const allBranches = await getBranches(user.tenantId!);
        let newToken: string | undefined;
        if (allBranches.length === 1) {
          await assignBranch(user.id, branch.id);
          const dbUser = await getUserById(user.id);
          if (dbUser) {
            newToken = signToken({
              id: dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              avatar: dbUser.avatar,
              provider: dbUser.provider,
              tenantId: dbUser.tenantId,
              role: dbUser.role ?? "owner",
              activeBranchId: branch.id,
            });
            res.cookie(AUTH_COOKIE, newToken, {
              ...AUTH_COOKIE_OPTIONS,
              maxAge: 7 * 24 * 60 * 60 * 1000,
            });
          }
        }

        res.status(201).json({ ...branch, autoSelected: allBranches.length === 1 });
      } catch (err: unknown) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.issues[0].message });
        next(err);
      }
    },
  );

  app.get(
    "/api/admin/branches/:id/seed-template",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const branch = await getBranch(id, user.tenantId!);
        if (!branch) return res.status(404).json({ message: "Branch not found" });
        const template = getSeedTemplate(branch.businessType, branch.businessSubType);
        if (!template) return res.json({ available: false });
        res.json({
          available: true,
          label: template.label,
          description: template.description,
          itemCount: template.items.length,
          tableCount: template.tables?.length ?? 0,
        });
      } catch (err) {
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/branches/:id/seed",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const branch = await getBranch(id, user.tenantId!);
        if (!branch) return res.status(404).json({ message: "Branch not found" });

        const body = z
          .object({
            templateKey: z.string().optional(),
          })
          .parse(req.body ?? {});

        const template = body.templateKey
          ? (SEED_TEMPLATES[body.templateKey] ?? null)
          : getSeedTemplate(branch.businessType, branch.businessSubType);

        if (!template) {
          return res
            .status(400)
            .json({ message: "No seed template available for this business type." });
        }

        let productsCreated = 0;
        for (const item of template.items) {
          try {
            await storage.createProduct(user.id, {
              name: item.name,
              price: item.price,
              category: item.category,
              branchId: branch.id,
            } as any);
            productsCreated++;
          } catch (err) {
            console.error("[branch-seed] failed to create product", item.name, err);
          }
        }

        let tablesCreated = 0;
        if (template.tables?.length) {
          for (const t of template.tables) {
            try {
              await storage.createTable(user.id, {
                name: t.name,
                seats: t.seats,
                branchId: branch.id,
              } as any);
              tablesCreated++;
            } catch (err) {
              console.error("[branch-seed] failed to create table", t.name, err);
            }
          }
        }

        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "seed",
          entity: "branch",
          entityId: String(branch.id),
          metadata: { template: template.label, productsCreated, tablesCreated },
        });

        res.json({ ok: true, productsCreated, tablesCreated, template: template.label });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.issues[0].message });
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/branches/:id/reset",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const branch = await getBranch(id, user.tenantId!);
        if (!branch) return res.status(404).json({ message: "Branch not found" });

        const body = z
          .object({
            reseed: z.boolean().optional().default(false),
            templateKey: z.string().optional(),
          })
          .parse(req.body ?? {});

        const tenantUserIds = (await getTenantUsers(user.tenantId!)).map((u) => u.id);
        if (tenantUserIds.length === 0) {
          return res.status(400).json({ message: "No tenant users found" });
        }

        const branchProducts = await db
          .select({ id: products.id })
          .from(products)
          .where(and(eq(products.branchId, branch.id), inArray(products.userId, tenantUserIds)));
        const branchTables = await db
          .select({ id: tables.id })
          .from(tables)
          .where(and(eq(tables.branchId, branch.id), inArray(tables.userId, tenantUserIds)));

        const productIds = branchProducts.map((p) => p.id);
        const tableIds = branchTables.map((t) => t.id);

        await db.transaction(async (tx) => {
          if (productIds.length) {
            await tx.delete(productRecipes).where(inArray(productRecipes.productId, productIds));
            await tx.delete(productSizes).where(inArray(productSizes.productId, productIds));
            await tx
              .delete(productModifiers)
              .where(inArray(productModifiers.productId, productIds));

            await tx
              .update(purchaseOrderItems)

              .set({ productId: null } as any)
              .where(inArray(purchaseOrderItems.productId, productIds));
            await tx.delete(products).where(inArray(products.id, productIds));
          }
          if (tableIds.length) {
            await tx
              .update(sales)

              .set({ tableId: null } as any)
              .where(inArray(sales.tableId, tableIds));
            await tx
              .update(pendingOrders)

              .set({ tableId: null } as any)
              .where(inArray(pendingOrders.tableId, tableIds));
            await tx.delete(tables).where(inArray(tables.id, tableIds));
          }
        });

        let productsCreated = 0;
        let tablesCreated = 0;
        let templateLabel: string | null = null;

        if (body.reseed) {
          const template = body.templateKey
            ? (SEED_TEMPLATES[body.templateKey] ?? null)
            : getSeedTemplate(branch.businessType, branch.businessSubType);

          if (template) {
            templateLabel = template.label;
            for (const item of template.items) {
              try {
                await storage.createProduct(user.id, {
                  name: item.name,
                  price: item.price,
                  category: item.category,
                  branchId: branch.id,
                } as any);
                productsCreated++;
              } catch (err) {
                console.error("[branch-reset] failed to create product", item.name, err);
              }
            }
            if (template.tables?.length) {
              for (const t of template.tables) {
                try {
                  await storage.createTable(user.id, {
                    name: t.name,
                    seats: t.seats,
                    branchId: branch.id,
                  } as any);
                  tablesCreated++;
                } catch (err) {
                  console.error("[branch-reset] failed to create table", t.name, err);
                }
              }
            }
          }
        }

        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "reset",
          entity: "branch",
          entityId: String(branch.id),
          metadata: {
            productsDeleted: productIds.length,
            tablesDeleted: tableIds.length,
            reseed: body.reseed,
            template: templateLabel,
            productsCreated,
            tablesCreated,
          },
        });

        res.json({
          ok: true,
          productsDeleted: productIds.length,
          tablesDeleted: tableIds.length,
          productsCreated,
          tablesCreated,
          template: templateLabel,
        });
      } catch (err) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.issues[0].message });
        next(err);
      }
    },
  );

  app.put(
    "/api/admin/branches/:id",
    requireAuth,
    requireTenant,
    requireAdminOrAbove,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        if (user.role === "admin") {
          const assigned = await getUserBranches(user.id);
          if (!assigned.includes(id))
            return res.status(403).json({ message: "You are not assigned to this branch" });
        }
        const input = z
          .object({
            name: z.string().min(1).optional(),
            address: z.string().optional().nullable(),
            phone: z.string().optional().nullable(),
            email: z.string().email().optional().nullable(),
            website: z.string().optional().nullable(),
            description: z.string().optional().nullable(),
            color: z.string().optional().nullable(),
            timezone: z.string().optional().nullable(),
            taxRate: z.string().optional().nullable(),
            openingHours: z
              .record(
                z.string(),
                z.object({
                  open: z.string(),
                  close: z.string(),
                  closed: z.boolean(),
                }),
              )
              .optional()
              .nullable(),
            isActive: z.boolean().optional(),
            businessType: z.string().optional().nullable(),
            businessSubType: z.string().optional().nullable(),
          })
          .parse(req.body);
        const branch = await updateBranch(id, user.tenantId!, input as any);
        if (!branch) return res.status(404).json({ message: "Branch not found" });
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "update",
          entity: "branch",
          entityId: String(id),
          metadata: { name: input.name },
        });
        res.json(branch);
      } catch (err: unknown) {
        if (err instanceof z.ZodError)
          return res.status(400).json({ message: err.issues[0].message });
        next(err);
      }
    },
  );

  app.get(
    "/api/admin/branches/:id/stats",
    requireAuth,
    requireTenant,
    requireAdminOrAbove,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const branch = await getBranch(id, user.tenantId!);
        if (!branch) return res.status(404).json({ message: "Branch not found" });

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = today.toISOString();

        const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

        const [allTimeRow, todayRow, monthRow, _staffCount, topProductRows, last7Days] =
          await Promise.all([
            db
              .select({
                revenue: sql<string>`COALESCE(SUM(CAST(${sales.total} AS REAL)), 0)`,
                orders: sql<string>`COUNT(*)`,
              })
              .from(sales)
              .where(and(eq(sales.branchId, id), isNull(sales.deletedAt))),

            db
              .select({
                revenue: sql<string>`COALESCE(SUM(CAST(${sales.total} AS REAL)), 0)`,
                orders: sql<string>`COUNT(*)`,
              })
              .from(sales)
              .where(
                and(
                  eq(sales.branchId, id),
                  isNull(sales.deletedAt),
                  sql`${sales.createdAt} >= ${todayStr}`,
                ),
              ),

            db
              .select({
                revenue: sql<string>`COALESCE(SUM(CAST(${sales.total} AS REAL)), 0)`,
                orders: sql<string>`COUNT(*)`,
              })
              .from(sales)
              .where(
                and(
                  eq(sales.branchId, id),
                  isNull(sales.deletedAt),
                  sql`${sales.createdAt} >= ${thisMonth}`,
                ),
              ),

            db
              .select({ count: sql<string>`COUNT(DISTINCT user_id)` })
              .from(userBranches)
              .where(eq(userBranches.branchId, id)),

            db.execute(sql`
          SELECT items.product_name, CAST(SUM(items.qty) AS INTEGER) as total_qty
          FROM sales s, LATERAL jsonb_array_elements(s.items) AS items
          WHERE s.branch_id = ${id} AND s.deleted_at IS NULL
          GROUP BY items.product_name
          ORDER BY total_qty DESC
          LIMIT 5
        `),

            db.execute(sql`
          SELECT
            DATE_TRUNC('day', CAST(created_at AS TIMESTAMP)) as day,
            COALESCE(SUM(CAST(total AS REAL)), 0) as revenue,
            COUNT(*) as orders
          FROM sales
          WHERE branch_id = ${id}
            AND deleted_at IS NULL
            AND CAST(created_at AS TIMESTAMP) >= NOW() - INTERVAL '7 days'
          GROUP BY day
          ORDER BY day ASC
        `),
          ]);

        const allUsers = await getTenantUsers(user.tenantId!);
        const branchStaff = allUsers.filter((u) => u.branches.includes(id) || u.role === "owner");

        res.json({
          allTime: {
            revenue: Number(allTimeRow[0]?.revenue) || 0,
            orders: Number(allTimeRow[0]?.orders) || 0,
          },
          today: {
            revenue: Number(todayRow[0]?.revenue) || 0,
            orders: Number(todayRow[0]?.orders) || 0,
          },
          thisMonth: {
            revenue: Number(monthRow[0]?.revenue) || 0,
            orders: Number(monthRow[0]?.orders) || 0,
          },
          staffCount: branchStaff.length,
          topProducts: (topProductRows.rows as any[]).map((r) => ({
            name: r.product_name,
            qty: Number(r.total_qty),
          })),
          last7Days: (last7Days.rows as any[]).map((r) => ({
            day: r.day,
            revenue: Number(r.revenue),
            orders: Number(r.orders),
          })),
        });
      } catch (err: unknown) {
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/branches/:id/duplicate",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const source = await getBranch(id, user.tenantId!);
        if (!source) return res.status(404).json({ message: "Branch not found" });

        const sub = await getSubscription(user.tenantId!);
        const existingBranches = await getBranches(user.tenantId!);
        if (!isProSubscription(sub)) {
          if (existingBranches.length >= 1) {
            return res.status(403).json({
              message: "Upgrade to Pro to duplicate branches.",
              code: "BRANCH_LIMIT_REACHED",
            });
          }
        } else if (!isBusinessSubscription(sub)) {
          if (existingBranches.length >= 1) {
            return res.status(403).json({
              message:
                "The Pro plan includes 1 branch. Upgrade to Business to manage multiple locations.",
              code: "BRANCH_LIMIT_REACHED",
            });
          }
        } else {
          if (existingBranches.length >= 10) {
            return res.status(403).json({
              message:
                "The Business plan supports up to 10 branches. Contact support if you need more.",
              code: "BRANCH_LIMIT_REACHED",
            });
          }
        }

        const newBranch = await createBranch(user.tenantId!, {
          name: `${source.name} (Copy)`,
          address: source.address,
          phone: source.phone,
          email: (source as any).email,
          website: (source as any).website,
          description: (source as any).description,
          color: (source as any).color,
          timezone: (source as any).timezone,
          taxRate: (source as any).taxRate,
          openingHours: (source as any).openingHours,
          isActive: false,
          businessType: source.businessType,
          businessSubType: source.businessSubType,
        });

        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "duplicate",
          entity: "branch",
          entityId: String(newBranch.id),
          metadata: { sourceId: id, sourceName: source.name },
        });

        res.status(201).json(newBranch);
      } catch (err) {
        next(err);
      }
    },
  );

  app.delete(
    "/api/admin/branches/:id",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        await deleteBranch(id, user.tenantId!);
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "delete",
          entity: "branch",
          entityId: String(id),
        });
        res.status(204).end();
      } catch (err) {
        next(err);
      }
    },
  );

  app.post(
    "/api/admin/branches/:id/heartbeat",
    requireAuth,
    requireTenant,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const branch = await recordBranchHeartbeat(id, user.tenantId!);
        if (!branch) return res.status(404).json({ message: "Branch not found" });
        res.json({ ok: true, lastHeartbeatAt: branch.lastHeartbeatAt });
      } catch (err) {
        next(err);
      }
    },
  );

  app.patch(
    "/api/admin/branches/:id/set-main",
    requireAuth,
    requireTenant,
    requireOwner,
    async (req, res, next) => {
      try {
        const user = getAuthUser(req);
        const id = Number(req.params.id);
        const branch = await setMainBranch(id, user.tenantId!);
        if (!branch) return res.status(404).json({ message: "Branch not found" });
        await createAuditLog({
          tenantId: user.tenantId!,
          userId: user.id,
          action: "set_main",
          entity: "branch",
          entityId: String(id),
        });
        res.json(branch);
      } catch (err) {
        next(err);
      }
    },
  );
}
