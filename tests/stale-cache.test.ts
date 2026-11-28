import { describe, it, expect, afterEach } from "vitest";
import { clearShellCaches } from "../client/src/lib/stale-cache";

type CacheStub = { keys: string[] };

function installCaches(names: string[]) {
  const store = new Map<string, CacheStub>(names.map((n) => [n, { keys: [] }]));
  (globalThis as { caches?: unknown }).caches = {
    keys: () => Promise.resolve([...store.keys()]),
    delete: (key: string) => {
      store.delete(key);
      return Promise.resolve(true);
    },
  };
  (globalThis as { window?: unknown }).window = {
    get caches() {
      return (globalThis as { caches?: unknown }).caches;
    },
  };
  return store;
}

afterEach(() => {
  delete (globalThis as { caches?: unknown }).caches;
  delete (globalThis as { window?: unknown }).window;
});

describe("clearShellCaches", () => {
  it("deletes shell caches but keeps immutable assets", async () => {
    const store = installCaches([
      "artix-shell-v15",
      "artix-assets-v15",
      "artix-fonts-v15",
      "artix-images-v15",
    ]);

    await clearShellCaches();

    expect([...store.keys()]).toEqual(["artix-assets-v15", "artix-fonts-v15", "artix-images-v15"]);
  });

  it("keeps the cached vendor bundle (the expensive part of a reload)", async () => {
    const store = installCaches(["artix-shell-v15", "artix-assets-v15"]);

    await clearShellCaches();

    expect(store.has("artix-assets-v15")).toBe(true);
  });

  it("is a no-op when the Cache API is unavailable", async () => {
    (globalThis as { window?: unknown }).window = {};
    await expect(clearShellCaches()).resolves.toBeUndefined();
  });

  it("does not throw when deleting a cache fails", async () => {
    (globalThis as { window?: unknown }).window = {};
    (globalThis as { caches?: unknown }).caches = {
      keys: () => Promise.resolve(["artix-shell-v15"]),
      delete: () => Promise.reject(new Error("closed")),
    };
    await expect(clearShellCaches()).resolves.toBeUndefined();
  });
});
