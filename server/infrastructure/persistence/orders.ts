import { db } from "../../db";
import { pendingOrders, type PendingOrder, type InsertPendingOrder } from "@shared/schema";
import { eq, and, isNull, inArray, desc, sql, type SQL } from "drizzle-orm";
import { getTenantUserIds } from "./base";

export async function getPendingOrders(
  userId: string,
  branchId?: number | null,
  opts: { limit?: number; offset?: number } = {},
): Promise<PendingOrder[]> {
  try {
    const { limit = 300, offset = 0 } = opts;
    const userIds = await getTenantUserIds(userId);
    const conditions: SQL<unknown>[] = [];
    conditions.push(
      userIds.length === 1
        ? eq(pendingOrders.userId, userIds[0])
        : inArray(pendingOrders.userId, userIds),
    );
    if (branchId != null) conditions.push(eq(pendingOrders.branchId, branchId));
    conditions.push(isNull(pendingOrders.deletedAt));
    return await db
      .select()
      .from(pendingOrders)
      .where(and(...conditions))
      .orderBy(desc(pendingOrders.id))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    // Same reasoning as getProducts: an empty array is a legitimate state
    // ("no open orders"), so returning [] on failure makes a DB hiccup
    // indistinguishable from "this till has nothing pending" and lets the
    // client cache that answer.
    console.error("Error fetching pending orders:", error);
    throw error;
  }
}

export async function getPendingOrder(
  id: number,
  userId: string,
): Promise<PendingOrder | undefined> {
  try {
    const userIds = await getTenantUserIds(userId);
    const conditions =
      userIds.length === 1
        ? and(
            eq(pendingOrders.id, id),
            eq(pendingOrders.userId, userIds[0]),
            isNull(pendingOrders.deletedAt),
          )
        : and(
            eq(pendingOrders.id, id),
            inArray(pendingOrders.userId, userIds),
            isNull(pendingOrders.deletedAt),
          );
    const [order] = await db.select().from(pendingOrders).where(conditions);
    return order;
  } catch (error) {
    console.error("Error fetching pending order:", error);
    return undefined;
  }
}

export async function createPendingOrder(
  userId: string,
  order: Omit<InsertPendingOrder, "userId">,
): Promise<PendingOrder> {
  try {
    const [created] = await db
      .insert(pendingOrders)
      .values({ ...order, userId } as any)
      .returning();
    return created;
  } catch (error) {
    console.error("Error creating pending order:", error);
    throw error;
  }
}

export async function updatePendingOrder(
  id: number,
  userId: string,
  order: Partial<InsertPendingOrder>,
): Promise<PendingOrder | undefined> {
  try {
    const existing = await getPendingOrder(id, userId);
    if (!existing) return undefined;
    const [updated] = await db
      .update(pendingOrders)
      .set(order as any)
      .where(eq(pendingOrders.id, id))
      .returning();
    return updated;
  } catch (error) {
    console.error("Error updating pending order:", error);
    return undefined;
  }
}

export async function deletePendingOrder(id: number, userId: string): Promise<void> {
  try {
    const existing = await getPendingOrder(id, userId);
    if (!existing) return;
    await db
      .update(pendingOrders)
      .set({ deletedAt: new Date().toISOString() } as any)
      .where(eq(pendingOrders.id, id));
  } catch (error) {
    console.error("Error deleting pending order:", error);
    throw error;
  }
}

export type PendingOrderFinalizationState =
  | { status: "active" }
  | { status: "finalized"; saleId: number | null }
  | { status: "missing" }
  | { status: "unknown" };

/**
 * Atomically claims a pending order for finalization by soft-deleting it only
 * if it is still active. Returns true for exactly one caller when several
 * terminals (or a double-tap) race the same order.
 *
 * The previous read-then-write guard could not stop that race: two requests
 * both read "active", both created a sale, and each Finalize tap carries its
 * own idempotency key so the key guard never fired either.
 */
export async function claimPendingOrderForFinalization(
  id: number,
  userId: string,
): Promise<boolean> {
  const userIds = await getTenantUserIds(userId);
  const rows = await db
    .update(pendingOrders)
    .set({ deletedAt: new Date().toISOString() } as any)
    .where(
      and(
        eq(pendingOrders.id, id),
        userIds.length === 1 ? eq(pendingOrders.userId, userIds[0]) : inArray(pendingOrders.userId, userIds),
        isNull(pendingOrders.deletedAt),
      ),
    )
    .returning({ id: pendingOrders.id });
  return rows.length > 0;
}

/**
 * Releases a claim after the sale failed to persist, so the cashier can retry
 * instead of losing the order.
 */
export async function releasePendingOrderClaim(id: number, userId: string): Promise<void> {
  const userIds = await getTenantUserIds(userId);
  await db
    .update(pendingOrders)
    .set({ deletedAt: null } as any)
    .where(
      and(
        eq(pendingOrders.id, id),
        userIds.length === 1 ? eq(pendingOrders.userId, userIds[0]) : inArray(pendingOrders.userId, userIds),
      ),
    );
}

/**
 * Stamps the saleId without requiring the row to still be active — the claim
 * has already soft-deleted it, so updatePendingOrder() (which filters
 * deletedAt IS NULL) would silently skip the stamp.
 */
export async function stampPendingOrderSaleId(
  id: number,
  userId: string,
  saleId: number,
): Promise<void> {
  const userIds = await getTenantUserIds(userId);
  await db
    .update(pendingOrders)
    .set({ saleId } as any)
    .where(
      and(
        eq(pendingOrders.id, id),
        userIds.length === 1 ? eq(pendingOrders.userId, userIds[0]) : inArray(pendingOrders.userId, userIds),
      ),
    );
}

/**
 * Reads the finalization state of a pending order *including* soft-deleted rows.
 * A finalized order is soft-deleted server-side, so without this a stale client
 * list (offline IndexedDB cache) lets the cashier tap Finalize a second time and
 * each tap carries a *different* idempotency key — producing two sales for one
 * bill. "unknown" means the lookup itself failed, so callers must not block.
 */
export async function getPendingOrderFinalizationState(
  id: number,
  userId: string,
): Promise<PendingOrderFinalizationState> {
  try {
    const userIds = await getTenantUserIds(userId);
    const [row] = await db
      .select({ saleId: pendingOrders.saleId, deletedAt: pendingOrders.deletedAt })
      .from(pendingOrders)
      .where(and(eq(pendingOrders.id, id), inArray(pendingOrders.userId, userIds)));
    if (!row) return { status: "missing" };
    if (row.deletedAt != null || row.saleId != null)
      return { status: "finalized", saleId: row.saleId ?? null };
    return { status: "active" };
  } catch (error) {
    console.error("Error reading pending order finalization state:", error);
    return { status: "unknown" };
  }
}

// ── SSE / alerts ──────────────────────────────────────────────────────────────

/**
 * Returns the count of pending (non-paid, non-deleted) orders for a user.
 * Used by the SSE alert poller.
 */
export async function getPendingOrderCount(userId: string): Promise<number> {
  const result = await db.execute(sql`
    SELECT COUNT(*)::int AS cnt
    FROM   pending_orders
    WHERE  user_id = ${userId}
      AND  deleted_at IS NULL
      AND  status != 'paid'
  `);
  return Number((result.rows[0] as any)?.cnt ?? 0);
}
