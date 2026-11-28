import { describe, it, expect, afterEach, vi } from "vitest";
import {
  FULLSCREEN_CHANGE_EVENTS,
  getFullscreenElement,
  isFullscreenSupported,
  toggleFullscreen,
} from "../client/src/lib/fullscreen";

type FakeElement = Record<string, unknown>;

function installDocument(element: FakeElement = {}, overrides: Record<string, unknown> = {}) {
  const doc = {
    fullscreenElement: null,
    webkitFullscreenElement: null,
    documentElement: element,
    ...overrides,
  };
  (globalThis as { document?: unknown }).document = doc;
  return doc;
}

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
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

describe("toggleFullscreen", () => {
  it("does not throw on a browser without fullscreen support", async () => {
    installDocument();
    await expect(toggleFullscreen()).resolves.toBeUndefined();
  });

  it("requests fullscreen on the document element", async () => {
    const requestFullscreen = vi.fn(() => Promise.resolve());
    installDocument({ requestFullscreen });
    await toggleFullscreen();
    expect(requestFullscreen).toHaveBeenCalledWith({ navigationUI: "hide" });
  });

  it("uses the webkit API when the standard one is missing", async () => {
    const webkitRequestFullscreen = vi.fn(() => Promise.resolve());
    installDocument({ webkitRequestFullscreen });
    await toggleFullscreen();
    expect(webkitRequestFullscreen).toHaveBeenCalledTimes(1);
  });

  it("exits instead of requesting when already fullscreen", async () => {
    const requestFullscreen = vi.fn(() => Promise.resolve());
    const exitFullscreen = vi.fn(() => Promise.resolve());
    installDocument({ requestFullscreen }, { fullscreenElement: {} as Element, exitFullscreen });
    await toggleFullscreen();
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
    expect(requestFullscreen).not.toHaveBeenCalled();
  });

  it("swallows a rejected request (no user gesture / sandboxed frame)", async () => {
    installDocument({ requestFullscreen: vi.fn(() => Promise.reject(new Error("denied"))) });
    await expect(toggleFullscreen()).resolves.toBeUndefined();
  });
});

describe("FULLSCREEN_CHANGE_EVENTS", () => {
  it("covers both the standard and webkit event names", () => {
    expect(FULLSCREEN_CHANGE_EVENTS).toEqual(["fullscreenchange", "webkitfullscreenchange"]);
  });
});
