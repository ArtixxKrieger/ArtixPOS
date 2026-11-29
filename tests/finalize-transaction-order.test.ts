import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * The Vercel pool is only 2-3 connections per instance. getTenantUserIds()
 * queries dbSystem, so calling it INSIDE the sale transaction needs a second
 * pooled connection while the first is held — under the POS page's parallel
 * fetches the pool starves, finalize stalls past the client timeout, and the
 * sale is queued as an offline mutation ("Syncing 1 sale...").
 *
 * These tests pin the fix: the tenant lookup must be resolved before the
 * transaction opens.
 */

const trace = vi.hoisted(() => [] as string[]);

vi.mock("../server/db", () => ({
  db: {
    transaction: (cb: (tx: unknown) => Promise<unknown>) => {
      trace.push("tx:open");
      const tx = {
        update: () => ({
          set: () => ({ where: () => ({ returning: () => Promise.resolve([{ id: 1 }]) }) }),
        }),
        select: () => ({
          from: () => ({ where: () => Promise.resolve([{ tenantId: "t1" }]) }),
        }),
        insert: () => ({ values: () => ({ returning: () => Promise.resolve([{ id: 7 }]) }) }),
        execute: () => Promise.resolve({ rows: [{ next_val: 1 }] }),
      };
      return cb(tx);
    },
    select: () => ({ from: () => ({ where: () => Promise.resolve([]) }) }),
    update: vi.fn(),
    insert: vi.fn(),
    delete: vi.fn(),
    execute: vi.fn(),
  },
  dbSystem: {},
  pool: {},
}));

vi.mock("../server/infrastructure/persistence/base", () => ({
  getTenantUserIds: async () => {
    trace.push("tenant-lookup");
    return ["u1"];
  },
}));

vi.mock("../server/infrastructure/persistence/customers", () => ({
  updateCustomerStats: async () => {},
}));

vi.mock("../server/infrastructure/persistence/inventory", () => ({
  deductIngredientsForSale: async () => {},
}));

beforeEach(() => {
  trace.length = 0;
});

describe("finalizePendingOrderId transaction ordering", () => {
  it("resolves the tenant user ids before the sale transaction opens", async () => {
    const { createSale } = await import("../server/infrastructure/persistence/sales");

    await createSale("u1", { subtotal: "100", tax: "0", total: "100", items: [] } as never, 9);

    const lookup = trace.indexOf("tenant-lookup");
    const open = trace.indexOf("tx:open");
    expect(lookup).toBeGreaterThanOrEqual(0);
    expect(open).toBeGreaterThanOrEqual(0);
    expect(lookup).toBeLessThan(open);
  });

  it("skips the extra lookup entirely for a plain sale", async () => {
    const { createSale } = await import("../server/infrastructure/persistence/sales");

    await createSale("u1", { subtotal: "100", tax: "0", total: "100", items: [] } as never);

    expect(trace).not.toContain("tenant-lookup");
  });
});
