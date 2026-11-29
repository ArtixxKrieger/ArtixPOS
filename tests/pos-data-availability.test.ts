import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Regression cover for "no products found / data took forever to load".
 *
 * Two independent bugs used to blank the POS catalogue:
 *  1. an active branch filtered out every product whose branchId is NULL, and
 *  2. a failed query returned [] which cache.getOrFetch then cached as
 *     "this tenant owns no products" for the full TTL.
 */

const selectMock = vi.fn();
const getTenantUserIdsMock = vi.fn();

vi.mock("../server/db", () => ({
  db: {
    select: (...args: unknown[]) => selectMock(...args),
    update: vi.fn(),
    insert: vi.fn(),
    delete: vi.fn(),
    execute: vi.fn(),
  },
  dbSystem: {
    select: (...args: unknown[]) => selectMock(...args),
    update: vi.fn(),
    insert: vi.fn(),
    delete: vi.fn(),
    execute: vi.fn(),
  },
  pool: { query: vi.fn(), connect: vi.fn() },
}));

vi.mock("../server/infrastructure/persistence/base", () => ({
  getTenantUserIds: (...args: unknown[]) => getTenantUserIdsMock(...args),
}));

type Chain = Record<string, any>;

function chainResolving(rows: unknown[]): Chain {
  const chain: Chain = {};
  for (const method of ["from", "where", "orderBy", "limit", "offset"]) {
    chain[method] = vi.fn(() => chain);
  }
  chain.then = (resolve: (v: unknown) => unknown) => Promise.resolve(rows).then(resolve);
  return chain;
}

/** Collects every literal SQL fragment drizzle threaded into a condition. */
function sqlFragments(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((v) => sqlFragments(v, out));
  } else if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (Array.isArray(obj.queryChunks)) sqlFragments(obj.queryChunks, out);
    if (Array.isArray(obj.value)) sqlFragments(obj.value, out);
  }
  return out;
}

beforeEach(() => {
  selectMock.mockReset();
  getTenantUserIdsMock.mockReset();
  getTenantUserIdsMock.mockResolvedValue(["user-1"]);
});

describe("getProducts branch scoping", () => {
  it("keeps tenant-global products visible when a branch is selected", async () => {
    const { getProducts } = await import("../server/infrastructure/persistence/products");
    const chain = chainResolving([{ id: 1, name: "Coffee" }]);
    selectMock.mockReturnValue(chain);

    const result = await getProducts("user-1", 7);

    expect(result).toHaveLength(1);
    // The predicate must OR in `branchId IS NULL`, otherwise products created
    // before the tenant added a branch silently disappear from the POS.
    const fragments = sqlFragments(chain.where.mock.calls[0][0]).map((f) => f.toLowerCase());
    expect(fragments.some((f) => f.includes("is null"))).toBe(true);
    expect(fragments.some((f) => f.includes(" or "))).toBe(true);
  });
});

describe("list reads do not poison the cache on failure", () => {
  it("getProducts rethrows instead of returning an empty catalogue", async () => {
    const { getProducts } = await import("../server/infrastructure/persistence/products");
    selectMock.mockImplementation(() => {
      throw new Error("connection refused");
    });

    await expect(getProducts("user-1", null)).rejects.toThrow("connection refused");
  });

  it("getPendingOrders rethrows instead of reporting no open orders", async () => {
    const { getPendingOrders } = await import("../server/infrastructure/persistence/orders");
    selectMock.mockImplementation(() => {
      throw new Error("too many clients");
    });

    await expect(getPendingOrders("user-1")).rejects.toThrow("too many clients");
  });

  it("getPendingOrders never lists billed orders (saleId set)", async () => {
    const { getPendingOrders } = await import("../server/infrastructure/persistence/orders");
    const chain = chainResolving([]);
    selectMock.mockReturnValue(chain);

    await getPendingOrders("user-1");

    const fragments = sqlFragments(chain.where.mock.calls[0][0]).map((f) => f.toLowerCase());
    expect(fragments.filter((f) => f.includes("is null")).length).toBeGreaterThanOrEqual(2);
  });
});
