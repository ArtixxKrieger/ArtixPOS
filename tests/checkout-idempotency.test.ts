import { describe, it, expect, vi } from "vitest";
import { db } from "../server/db";
import {
  getPendingOrderFinalizationState,
  claimPendingOrderForFinalization,
} from "../server/infrastructure/persistence/orders";
import {
  createSale,
  PendingOrderAlreadyFinalizedError,
} from "../server/infrastructure/persistence/sales";
import { isDuplicateCheckout, CHECKOUT_DUPLICATE_WINDOW_MS } from "../client/src/pages/pos/utils";

vi.mock("../server/infrastructure/persistence/base", () => ({
  getTenantUserIds: async (userId: string) => [userId],
}));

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

function selectOnce(rows: unknown[]) {
  (db.select as any).mockImplementationOnce(() => ({
    from: () => ({ where: () => Promise.resolve(rows) }),
  }));
}

describe("getPendingOrderFinalizationState", () => {
  it("reports a hard-missing order as missing", async () => {
    selectOnce([]);
    expect(await getPendingOrderFinalizationState(1, "u1")).toEqual({ status: "missing" });
  });

  it("treats a soft-deleted order as finalized", async () => {
    selectOnce([{ saleId: null, deletedAt: "2024-01-01T00:00:00.000Z" }]);
    expect(await getPendingOrderFinalizationState(1, "u1")).toEqual({
      status: "finalized",
      saleId: null,
    });
  });

  it("returns the stamped saleId so a replay can return the original sale", async () => {
    selectOnce([{ saleId: 42, deletedAt: "2024-01-01T00:00:00.000Z" }]);
    expect(await getPendingOrderFinalizationState(1, "u1")).toEqual({
      status: "finalized",
      saleId: 42,
    });
  });

  it("treats an order already carrying a saleId as finalized", async () => {
    selectOnce([{ saleId: 7, deletedAt: null }]);
    expect(await getPendingOrderFinalizationState(1, "u1")).toEqual({
      status: "finalized",
      saleId: 7,
    });
  });

  it("returns active for a live, unfinalized order", async () => {
    selectOnce([{ saleId: null, deletedAt: null }]);
    expect(await getPendingOrderFinalizationState(1, "u1")).toEqual({ status: "active" });
  });

  it("fails open when the lookup itself errors", async () => {
    (db.select as any).mockImplementationOnce(() => {
      throw new Error("db down");
    });
    expect(await getPendingOrderFinalizationState(1, "u1")).toEqual({ status: "unknown" });
  });
});

describe("claimPendingOrderForFinalization", () => {
  /**
   * The old guard was read-then-write: two concurrent Finalize taps both read
   * "active", both created a sale, and each tap carries its own idempotency key
   * so the key guard never fired. The claim must be a single conditional
   * UPDATE that only succeeds while the row is still active.
   */
  function captureClaim(returnedRows: unknown[]) {
    const where = vi.fn(() => ({ returning: () => Promise.resolve(returnedRows) }));
    const set = vi.fn(() => ({ where }));
    (db.update as any).mockImplementationOnce(() => ({ set }));
    return { set, where };
  }

  it("wins the claim when the row is still active", async () => {
    captureClaim([{ id: 9 }]);
    expect(await claimPendingOrderForFinalization(9, "u1")).toBe(true);
  });

  it("loses the claim when another tap already soft-deleted the row", async () => {
    captureClaim([]);
    expect(await claimPendingOrderForFinalization(9, "u1")).toBe(false);
  });

  it("only claims rows that are still active and not already billed", async () => {
    const { where } = captureClaim([{ id: 9 }]);
    await claimPendingOrderForFinalization(9, "u1");
    const fragments = sqlFragments(where.mock.calls[0][0]).map((f) => f.toLowerCase());
    // deleted_at IS NULL (not discarded) and sale_id IS NULL (not billed).
    expect(fragments.filter((f) => f.includes("is null")).length).toBeGreaterThanOrEqual(2);
  });
});

describe("createSale finalizing a pending order", () => {
  /**
   * The claim and the INSERT must share one transaction: the claim's row lock
   * is what stops a second finalize, so the insert may only run after a claim
   * actually won. If this ever regresses, a double-tap bills twice again.
   */
  it("never inserts a sale when the pending order was already billed", async () => {
    const insert = vi.fn(() => ({ values: vi.fn(() => ({ returning: vi.fn() })) }));
    const tx = {
      update: () => ({
        set: () => ({ where: () => ({ returning: () => Promise.resolve([]) }) }),
      }),
      insert,
    };
    (db as any).transaction = (cb: (t: unknown) => Promise<unknown>) => cb(tx);

    await expect(
      createSale("u1", { subtotal: "100", tax: "0", total: "100", items: [] } as any, 9),
    ).rejects.toBeInstanceOf(PendingOrderAlreadyFinalizedError);

    expect(insert).not.toHaveBeenCalled();
  });
});

describe("isDuplicateCheckout", () => {
  const sig = "a:1|b:2@500";

  it("ignores the first submit", () => {
    expect(isDuplicateCheckout(null, sig, 1000)).toBe(false);
  });

  it("blocks the same cart inside the double-tap window", () => {
    const last = { signature: sig, at: 1000 };
    expect(isDuplicateCheckout(last, sig, 1000 + CHECKOUT_DUPLICATE_WINDOW_MS - 1)).toBe(true);
  });

  it("allows it again once the window has passed", () => {
    const last = { signature: sig, at: 1000 };
    expect(isDuplicateCheckout(last, sig, 1000 + CHECKOUT_DUPLICATE_WINDOW_MS)).toBe(false);
  });

  it("never blocks a different cart, no matter how fast", () => {
    const last = { signature: sig, at: 1000 };
    expect(isDuplicateCheckout(last, "a:1|b:3@750", 1001)).toBe(false);
  });
});
