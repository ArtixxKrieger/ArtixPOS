import { describe, it, expect, vi } from "vitest";
import { db } from "../server/db";
import { getPendingOrderFinalizationState } from "../server/infrastructure/persistence/orders";
import { isDuplicateCheckout, CHECKOUT_DUPLICATE_WINDOW_MS } from "../client/src/pages/pos/utils";

vi.mock("../server/infrastructure/persistence/base", () => ({
  getTenantUserIds: async (userId: string) => [userId],
}));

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
