type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: (options?: { navigationUI?: string }) => Promise<void> | void;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

export const FULLSCREEN_CHANGE_EVENTS = ["fullscreenchange", "webkitfullscreenchange"] as const;

export function getFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

// iOS Safari on iPhone exposes neither the standard call nor the webkit one, so
// callers must ask before rendering a control that can only fail.
export function isFullscreenSupported(): boolean {
  const el = document.documentElement as FullscreenElement;
  return (
    typeof el.requestFullscreen === "function" || typeof el.webkitRequestFullscreen === "function"
  );
}

async function requestFullscreen(target: FullscreenElement): Promise<void> {
  const standard = target.requestFullscreen;
  const webkit = target.webkitRequestFullscreen;
  try {
    if (typeof standard === "function") await standard.call(target, { navigationUI: "hide" });
    else if (typeof webkit === "function") await webkit.call(target, { navigationUI: "hide" });
  } catch {
    // Rejected without a user gesture, or blocked by an enclosing sandbox.
  }
}

async function exitFullscreen(): Promise<void> {
  const doc = document as FullscreenDocument;
  try {
    if (typeof doc.exitFullscreen === "function") await doc.exitFullscreen();
    else if (typeof doc.webkitExitFullscreen === "function") await doc.webkitExitFullscreen();
  } catch {
    // Already exited, or the element was removed while active.
  }
}

export async function toggleFullscreen(
  target: FullscreenElement = document.documentElement as FullscreenElement,
) {
  if (getFullscreenElement()) await exitFullscreen();
  else await requestFullscreen(target);
}
