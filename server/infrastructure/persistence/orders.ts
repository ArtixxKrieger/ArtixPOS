import { db } from "../../db";
import { pendingOrders, type PendingOrder, type InsertPendingOrder } from "@shared/schema";
import { eq, and, or, isNull, inArray, desc, sql, type SQL } from "drizzle-orm";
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
    if (branchId != null) {
      conditions.push(or(eq(pendingOrders.branchId, branchId), isNull(pendingOrders.branchId))!);
    }
    conditions.push(isNull(pendingOrders.deletedAt));
    // A stamped saleId means the order is already billed — never list it as
    // active, even if an old deploy left it without a soft-delete.
    conditions.push(isNull(pendingOrders.saleId));
    return await db
      .select()
      .from(pendingOrders)
      .where(and(...conditions))
      .orderBy(desc(pendingOrders.id))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    // [] is a valid result here; rethrow so a DB hiccup is not cached as "no orders".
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

/** A drizzle handle — either the pool-backed `db` or a transaction. */
type UpdateExecutor = Pick<typeof db, "update">;

/** Soft-deletes an active order; exactly one caller wins. Run inside the sale
 * transaction so the row lock blocks a concurrent claim until commit. */
export async function claimPendingOrderForFinalization(
  id: number,
  userId: string,
  executor: UpdateExecutor = db,
  precomputedUserIds?: string[],
): Promise<boolean> {
  const userIds = precomputedUserIds ?? (await getTenantUserIds(userId));
  const rows = await executor
    .update(pendingOrders)
    .set({ deletedAt: new Date().toISOString() } as any)
    .where(
      and(
        eq(pendingOrders.id, id),
        userIds.length === 1 ? eq(pendingOrders.userId, userIds[0]) : inArray(pendingOrders.userId, userIds),
        isNull(pendingOrders.deletedAt),
        isNull(pendingOrders.saleId),
      ),
    )
    .returning({ id: pendingOrders.id });
  return rows.length > 0;
}

/** Stamps saleId even after the claim soft-deleted the row. */
export async function stampPendingOrderSaleId(
  id: number,
  userId: string,
  saleId: number,
  executor: UpdateExecutor = db,
  precomputedUserIds?: string[],
): Promise<void> {
  const userIds = precomputedUserIds ?? (await getTenantUserIds(userId));
  await executor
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
