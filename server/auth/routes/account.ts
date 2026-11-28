import { cache, settingsCacheKey } from "../../cache";
import { db, pool } from "../../db";
import { invalidateTenantCache } from "../../storage";
import { runAsAdmin } from "../../tenant-context";
import { clearAuthCookie, revokeToken, setAuthCookie } from "../core";
import { deleteTenantShell, deleteUsersData } from "../delete-data";
import { updateSessionJti } from "../sessions";
import {
  appointments,
  auditLogs,
  branches,
  customers,
  discountCodes,
  expenses,
  ingredients,
  membershipCheckIns,
  membershipPlans,
  memberships,
  payrollEntries,
  payrollPeriods,
  pendingOrders,
  productModifiers,
  productRecipes,
  productSizes,
  products,
  purchaseOrderItems,
  purchaseOrders,
  refunds,
  rolePermissions,
  sales,
  serviceRooms,
  serviceStaff,
  shifts,
  subscriptionPayments,
  suppliers,
  tables,
  tenantSubscriptions,
  tenants,
  timeLogs,
  userBranches,
  userSettings,
  users,
  wifiVouchers,
} from "@shared/schema";
import { eq, inArray } from "drizzle-orm";
import type { Express } from "express";

export function registerAccountRoutes(app: Express) {
  app.get("/api/auth/export", async (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const uid = req.user.id;

    try {
      const [liveUser] = await db.select().from(users).where(eq(users.id, uid));
      if (!liveUser) return res.status(404).json({ message: "User not found" });

      const tenantId = liveUser.tenantId;
      const isOwnerWithTenant = liveUser.role === "owner" && !!tenantId;

      let userIds: string[] = [uid];
      if (isOwnerWithTenant) {
        const tenantUsers = await db.select().from(users).where(eq(users.tenantId, tenantId!));
        userIds = Array.from(new Set([uid, ...tenantUsers.map((u) => u.id)]));
      }

      const sanitizeUser = (u: any) => {
        const { passwordHash: _ph, resetToken: _rt, resetTokenExpires: _rte, ...safe } = u;
        return safe;
      };

      const teamUsers = (await db.select().from(users).where(inArray(users.id, userIds))).map(
        sanitizeUser,
      );

      const [
        productsRows,
        productSizesRows,
        productModifiersRows,
        ingredientsRows,
        productRecipesRows,
        salesRows,
        refundsRows,
        pendingOrdersRows,
        customersRows,
        expensesRows,
        shiftsRows,
        discountCodesRows,
        suppliersRows,
        purchaseOrdersRows,
        purchaseOrderItemsRows,
        tablesRows,
        serviceStaffRows,
        serviceRoomsRows,
        appointmentsRows,
        membershipPlansRows,
        membershipsRows,
        membershipCheckInsRows,
        timeLogsRows,
        payrollPeriodsRows,
        payrollEntriesRows,
        userSettingsRows,
        wifiVouchersRows,
        userBranchesRows,
      ] = await Promise.all([
        db.select().from(products).where(inArray(products.userId, userIds)),
        db.select().from(productSizes),
        db.select().from(productModifiers),
        db.select().from(ingredients).where(inArray(ingredients.userId, userIds)),
        db.select().from(productRecipes),
        db.select().from(sales).where(inArray(sales.userId, userIds)),
        db.select().from(refunds).where(inArray(refunds.userId, userIds)),
        db.select().from(pendingOrders).where(inArray(pendingOrders.userId, userIds)),
        db.select().from(customers).where(inArray(customers.userId, userIds)),
        db.select().from(expenses).where(inArray(expenses.userId, userIds)),
        db.select().from(shifts).where(inArray(shifts.userId, userIds)),
        db.select().from(discountCodes).where(inArray(discountCodes.userId, userIds)),
        db.select().from(suppliers).where(inArray(suppliers.userId, userIds)),
        db.select().from(purchaseOrders).where(inArray(purchaseOrders.userId, userIds)),
        db.select().from(purchaseOrderItems),
        db.select().from(tables).where(inArray(tables.userId, userIds)),
        db.select().from(serviceStaff).where(inArray(serviceStaff.userId, userIds)),
        db.select().from(serviceRooms).where(inArray(serviceRooms.userId, userIds)),
        db.select().from(appointments).where(inArray(appointments.userId, userIds)),
        db.select().from(membershipPlans).where(inArray(membershipPlans.userId, userIds)),
        db.select().from(memberships).where(inArray(memberships.userId, userIds)),
        db.select().from(membershipCheckIns).where(inArray(membershipCheckIns.userId, userIds)),
        db.select().from(timeLogs).where(inArray(timeLogs.userId, userIds)),
        db.select().from(payrollPeriods).where(inArray(payrollPeriods.userId, userIds)),
        db.select().from(payrollEntries).where(inArray(payrollEntries.employeeUserId, userIds)),
        db.select().from(userSettings).where(inArray(userSettings.userId, userIds)),
        db.select().from(wifiVouchers).where(inArray(wifiVouchers.userId, userIds)),
        db.select().from(userBranches).where(inArray(userBranches.userId, userIds)),
      ]);

      const productIdSet = new Set(productsRows.map((p) => p.id));
      const ingredientIdSet = new Set(ingredientsRows.map((i) => i.id));
      const purchaseOrderIdSet = new Set(purchaseOrdersRows.map((po) => po.id));

      const filteredSizes = productSizesRows.filter((r) => productIdSet.has(r.productId));
      const filteredModifiers = productModifiersRows.filter((r) => productIdSet.has(r.productId));
      const filteredRecipes = productRecipesRows.filter(
        (r) => productIdSet.has(r.productId) && ingredientIdSet.has(r.ingredientId),
      );
      const filteredPoItems = purchaseOrderItemsRows.filter((r) =>
        purchaseOrderIdSet.has(r.purchaseOrderId),
      );

      let tenantData: Record<string, any> = {};
      if (isOwnerWithTenant) {
        const [
          tenantRow,
          branchesRows,
          rolePermissionsRows,
          tenantSubscriptionsRows,
          subscriptionPaymentsRows,
          auditLogsRows,
        ] = await Promise.all([
          db.select().from(tenants).where(eq(tenants.id, tenantId!)),
          db.select().from(branches).where(eq(branches.tenantId, tenantId!)),
          db.select().from(rolePermissions).where(eq(rolePermissions.tenantId, tenantId!)),
          db.select().from(tenantSubscriptions).where(eq(tenantSubscriptions.tenantId, tenantId!)),
          db
            .select()
            .from(subscriptionPayments)
            .where(eq(subscriptionPayments.tenantId, tenantId!)),
          db.select().from(auditLogs).where(eq(auditLogs.tenantId, tenantId!)),
        ]);
        tenantData = {
          tenant: tenantRow[0] ?? null,
          branches: branchesRows,
          rolePermissions: rolePermissionsRows,
          tenantSubscriptions: tenantSubscriptionsRows,
          subscriptionPayments: subscriptionPaymentsRows,
          auditLogs: auditLogsRows,
        };
      }

      const archive = {
        meta: {
          exportedAt: new Date().toISOString(),
          schemaVersion: 1,
          accountId: liveUser.id,
          accountEmail: liveUser.email,
          accountRole: liveUser.role,
          tenantId: tenantId ?? null,
          notes: isOwnerWithTenant
            ? "Owner export — includes the entire store, branches, team, and tenant data."
            : "Personal export — limited to records owned by your account.",
        },
        account: sanitizeUser(liveUser),
        users: teamUsers,
        userBranches: userBranchesRows,
        userSettings: userSettingsRows,
        ...tenantData,
        products: productsRows,
        productSizes: filteredSizes,
        productModifiers: filteredModifiers,
        ingredients: ingredientsRows,
        productRecipes: filteredRecipes,
        sales: salesRows,
        refunds: refundsRows,
        pendingOrders: pendingOrdersRows,
        customers: customersRows,
        expenses: expensesRows,
        shifts: shiftsRows,
        discountCodes: discountCodesRows,
        suppliers: suppliersRows,
        purchaseOrders: purchaseOrdersRows,
        purchaseOrderItems: filteredPoItems,
        tables: tablesRows,
        serviceStaff: serviceStaffRows,
        serviceRooms: serviceRoomsRows,
        appointments: appointmentsRows,
        membershipPlans: membershipPlansRows,
        memberships: membershipsRows,
        membershipCheckIns: membershipCheckInsRows,
        timeLogs: timeLogsRows,
        payrollPeriods: payrollPeriodsRows,
        payrollEntries: payrollEntriesRows,
        wifiVouchers: wifiVouchersRows,
      };

      const safeName =
        (liveUser.email || liveUser.id)
          .toString()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 40) || "account";
      const stamp = new Date().toISOString().slice(0, 10);
      const filename = `artixpos-export-${safeName}-${stamp}.json`;

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Pragma", "no-cache");
      res.send(JSON.stringify(archive, null, 2));
    } catch (err: unknown) {
      console.error("[export-account] failed:", err instanceof Error ? err.message : String(err));
      next(err);
    }
  });

  app.delete("/api/auth/account", async (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const uid = req.user.id;
    try {
      const [liveUser] = await db.select().from(users).where(eq(users.id, uid));
      if (!liveUser) {
        clearAuthCookie(res);
        return res.json({ ok: true });
      }

      const tenantId = liveUser.tenantId;
      const isOwnerWithTenant = liveUser.role === "owner" && !!tenantId;

      let userIdsToWipe: string[] = [uid];
      if (isOwnerWithTenant) {
        const tenantUsers = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.tenantId, tenantId!));
        if (tenantUsers.length > 0) {
          userIdsToWipe = Array.from(new Set([uid, ...tenantUsers.map((u) => u.id)]));
        }
      }

      await deleteUsersData(userIdsToWipe);

      if (isOwnerWithTenant) {
        await deleteTenantShell(tenantId!);
      }

      if (userIdsToWipe.length > 0) {
        await db.delete(users).where(inArray(users.id, userIdsToWipe));
      }

      for (const wuid of userIdsToWipe) {
        cache.del(settingsCacheKey(wuid));
        invalidateTenantCache(wuid);
      }

      const jti = req.tokenJti;
      const exp = req.tokenExp;
      if (jti && uid && exp) {
        await revokeToken(jti, uid, new Date(exp * 1000).toISOString()).catch(() => {});
      }
      clearAuthCookie(res);
      res.json({ ok: true });
    } catch (err: unknown) {
      console.error("[delete-account] failed:", err instanceof Error ? err.message : String(err));
      next(err);
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    if (req.isBanned) {
      return res.status(403).json({
        banned: true,
        message: "Your account has been suspended for violating our Terms of Service.",
      });
    }
    if (!req.user) return res.status(401).json({ user: null });
    const u = req.user;

    let liveRole = u.role ?? "owner";
    let liveTenantId: string | null = u.tenantId ?? null;
    let liveActiveBranchId: number | null = u.activeBranchId ?? null;
    let liveEmailVerified: boolean = (u as any).emailVerified ?? true;
    try {
      const [dbUser] = await runAsAdmin(pool, async (adminDb) =>
        adminDb
          .select({
            tenantId: users.tenantId,
            role: users.role,
            isBanned: users.isBanned,
            emailVerified: users.emailVerified,
          })
          .from(users)
          .where(eq(users.id, u.id))
          .limit(1),
      );
      if (dbUser) {
        if (dbUser.isBanned) {
          return res.status(403).json({
            banned: true,
            message: "Your account has been suspended for violating our Terms of Service.",
          });
        }
        liveRole = (dbUser.role as string) ?? liveRole;
        liveTenantId = (dbUser.tenantId as string | null) ?? liveTenantId;
        liveEmailVerified = dbUser.emailVerified ?? true;
      }
    } catch (err) {
      console.warn("[auth/me] live user re-read failed, using JWT values:", (err as Error).message);
    }

    let activeBranch: {
      id: number;
      name: string;
      color: string | null;
      businessType: string | null;
      businessSubType: string | null;
    } | null = null;
    try {
      if (liveActiveBranchId && liveTenantId) {
        const { branches: branchesTable } = await import("@shared/schema");
        const { and, eq: eqLocal } = await import("drizzle-orm");
        const [b] = await db
          .select({
            id: branchesTable.id,
            name: branchesTable.name,
            color: branchesTable.color,
            businessType: branchesTable.businessType,
            businessSubType: branchesTable.businessSubType,
          })
          .from(branchesTable)
          .where(
            and(
              eqLocal(branchesTable.id, liveActiveBranchId),
              eqLocal(branchesTable.tenantId, liveTenantId),
            ),
          )
          .limit(1);
        if (b) activeBranch = b;
      }
    } catch (err) {
      console.warn("[auth/me] active branch lookup failed:", (err as Error).message);
    }

    // Silent token rotation for "remember this device" sessions.
    // If the token was issued with rem=true and expires within 30 days,
    // issue a fresh 90-day token so the user stays logged in indefinitely
    // as long as they open the app at least once every 60 days.
    // We require a JTI so we can atomically revoke the old token — never
    // issue a new token without being able to invalidate the old one.
    let rotatedToken: string | undefined;
    if (req.tokenRem && req.tokenExp && req.tokenJti) {
      const secsUntilExpiry = req.tokenExp - Math.floor(Date.now() / 1000);
      const thirtyDaysInSecs = 30 * 24 * 60 * 60;
      if (secsUntilExpiry < thirtyDaysInSecs) {
        try {
          rotatedToken = setAuthCookie(
            res,
            {
              id: u.id,
              name: u.name,
              email: u.email,
              avatar: u.avatar,
              provider: u.provider,
              tenantId: liveTenantId,
              role: liveRole,
              activeBranchId: liveActiveBranchId,
              emailVerified: liveEmailVerified,
            },
            true,
          );
          // Update the session row to track the new JTI (keeps it visible in "active sessions")
          updateSessionJti(req.tokenJti, rotatedToken).catch(() => {});
          // Revoke old token immediately in-memory, then persist async.
          // revokeToken adds to _revokedJtis synchronously before awaiting DB,
          // so the old JTI is blocked from reuse even if DB persistence fails.
          revokeToken(req.tokenJti, u.id, new Date(req.tokenExp * 1000).toISOString()).catch(
            (err) => console.error("[auth/me] token revocation persistence failed:", err),
          );
        } catch (err) {
          console.warn("[auth/me] token rotation failed:", (err as Error).message);
          rotatedToken = undefined; // don't send a partial state
        }
      }
    }

    res.json({
      ...(rotatedToken ? { token: rotatedToken } : {}),
      user: {
        id: u.id,
        name: u.name,
        email: u.email,
        avatar: u.avatar,
        provider: u.provider,
        tenantId: liveTenantId,
        role: liveRole,
        activeBranchId: liveActiveBranchId,
        activeBranch,
        emailVerified: liveEmailVerified,
      },
    });
  });

  app.get("/api/auth/db-check", async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      await db.select().from(users).limit(1);
      res.json({ ok: true, db: "connected" });
    } catch {
      res.status(500).json({ ok: false, error: "Database connection check failed" });
    }
  });
}
