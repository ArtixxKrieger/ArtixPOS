import { describe, it, expect, afterEach, vi } from "vitest";
import {
  FULLSCREEN_CHANGE_EVENTS,
  IMMERSIVE_CHANGE_EVENT,
  getFullscreenElement,
  isFullscreenSupported,
  isImmersive,
  isStandaloneDisplay,
  restoreImmersive,
  setImmersive,
  toggleFullscreen,
} from "../client/src/lib/fullscreen";

type FakeElement = Record<string, unknown>;

function installDocument(element: FakeElement = {}, overrides: Record<string, unknown> = {}) {
  const classes = new Set<string>();
  const doc = {
    fullscreenElement: null,
    webkitFullscreenElement: null,
    documentElement: {
      classList: {
        contains: (c: string) => classes.has(c),
        add: (c: string) => classes.add(c),
        toggle: (c: string, on?: boolean) => {
          if (on) classes.add(c);
          else classes.delete(c);
        },
      },
      ...element,
    },
    ...overrides,
  };
  (globalThis as { document?: unknown }).document = doc;
  return { doc, classes };
}

function installBrowser({ standalone = false } = {}) {
  const store = new Map<string, string>();
  const dispatched: string[] = [];
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  };
  (globalThis as { navigator?: unknown }).navigator = { userAgent: "test", standalone };
  (globalThis as { window?: unknown }).window = {
    matchMedia: () => ({ matches: standalone }),
    dispatchEvent: (e: Event) => {
      dispatched.push(e.type);
      return true;
    },
  };
  return { store, dispatched };
}

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
  delete (globalThis as { localStorage?: unknown }).localStorage;
  delete (globalThis as { navigator?: unknown }).navigator;
  delete (globalThis as { window?: unknown }).window;
});

describe("isFullscreenSupported", () => {
  it("is false on iPhone Safari, which exposes no fullscreen entry point", () => {
    installDocument();
    expect(isFullscreenSupported()).toBe(false);
  });

  it("is true when the standard API exists", () => {
    installDocument({ requestFullscreen: vi.fn() });
    expect(isFullscreenSupported()).toBe(true);
  });

  it("is true when only the webkit API exists", () => {
    installDocument({ webkitRequestFullscreen: vi.fn() });
    expect(isFullscreenSupported()).toBe(true);
  });
});

describe("getFullscreenElement", () => {
  it("falls back to the webkit element", () => {
    const el = {} as Element;
    installDocument({}, { webkitFullscreenElement: el });
    expect(getFullscreenElement()).toBe(el);
  });

  it("returns null when nothing is fullscreen", () => {
    installDocument();
    expect(getFullscreenElement()).toBeNull();
  });
});

describe("isStandaloneDisplay", () => {
  it("is true in an installed app (no chrome left to hide)", () => {
    installBrowser({ standalone: true });
    installDocument();
    expect(isStandaloneDisplay()).toBe(true);
  });

  it("is false in a normal browser tab", () => {
    installBrowser();
    installDocument();
    expect(isStandaloneDisplay()).toBe(false);
  });
});

describe("toggleFullscreen", () => {
  it("requests native fullscreen when the API exists", async () => {
    installBrowser();
    const requestFullscreen = vi.fn(() => Promise.resolve());
    installDocument({ requestFullscreen });
    await toggleFullscreen();
    expect(requestFullscreen).toHaveBeenCalledWith({ navigationUI: "hide" });
  });

  it("uses the webkit API when the standard one is missing", async () => {
    installBrowser();
    const webkitRequestFullscreen = vi.fn(() => Promise.resolve());
    installDocument({ webkitRequestFullscreen });
    await toggleFullscreen();
    expect(webkitRequestFullscreen).toHaveBeenCalledTimes(1);
  });

  it("exits instead of requesting when already fullscreen", async () => {
    installBrowser();
    const requestFullscreen = vi.fn(() => Promise.resolve());
    const exitFullscreen = vi.fn(() => Promise.resolve());
    installDocument({ requestFullscreen }, { fullscreenElement: {} as Element, exitFullscreen });
    await toggleFullscreen();
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
    expect(requestFullscreen).not.toHaveBeenCalled();
  });

  it("swallows a rejected request (no user gesture / sandboxed frame)", async () => {
    installBrowser();
    installDocument({ requestFullscreen: vi.fn(() => Promise.reject(new Error("denied"))) });
    await expect(toggleFullscreen()).resolves.toBeUndefined();
  });

  it("falls back to immersive mode when the API is missing", async () => {
    const { dispatched } = installBrowser();
    const { classes } = installDocument();
    await toggleFullscreen();
    expect(classes.has("immersive")).toBe(true);
    expect(dispatched).toContain(IMMERSIVE_CHANGE_EVENT);
    await toggleFullscreen();
    expect(classes.has("immersive")).toBe(false);
  });
});

describe("immersive persistence", () => {
  it("persists the preference and restores it on unsupported browsers", () => {
    const { store } = installBrowser();
    const { classes } = installDocument();
    setImmersive(true);
    expect(store.get("artixpos_immersive")).toBe("1");
    classes.delete("immersive");
    restoreImmersive();
    expect(isImmersive()).toBe(true);
  });

  it("does not persist on browsers that have native fullscreen", () => {
    installBrowser();
    localStorage.setItem("artixpos_immersive", "1");
    const { classes } = installDocument({ requestFullscreen: vi.fn() });
    restoreImmersive();
    expect(classes.has("immersive")).toBe(false);
  });
});

describe("FULLSCREEN_CHANGE_EVENTS", () => {
  it("covers both the standard and webkit event names", () => {
    expect(FULLSCREEN_CHANGE_EVENTS).toEqual(["fullscreenchange", "webkitfullscreenchange"]);
  });
});
