type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: (options?: { navigationUI?: string }) => Promise<void> | void;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

export const FULLSCREEN_CHANGE_EVENTS = ["fullscreenchange", "webkitfullscreenchange"] as const;

export const IMMERSIVE_CHANGE_EVENT = "artix:immersivechange";

const IMMERSIVE_STORAGE_KEY = "artixpos_immersive";

export function getFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export function isFullscreenSupported(): boolean {
  const el = document.documentElement as FullscreenElement;
  return (
    typeof el.requestFullscreen === "function" || typeof el.webkitRequestFullscreen === "function"
  );
}

export function isStandaloneDisplay(): boolean {
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  return (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function isImmersive(): boolean {
  return document.documentElement.classList.contains("immersive");
}

export function setImmersive(on: boolean): void {
  document.documentElement.classList.toggle("immersive", on);
  try {
    localStorage.setItem(IMMERSIVE_STORAGE_KEY, on ? "1" : "0");
  } catch {
  }
  window.dispatchEvent(new Event(IMMERSIVE_CHANGE_EVENT));
}

export function restoreImmersive(): void {
  try {
    if (localStorage.getItem(IMMERSIVE_STORAGE_KEY) === "1" && !isFullscreenSupported()) {
      document.documentElement.classList.add("immersive");
    }
  } catch {
  }
}

async function requestFullscreen(target: FullscreenElement): Promise<void> {
  const standard = target.requestFullscreen;
  const webkit = target.webkitRequestFullscreen;
  try {
    if (typeof standard === "function") await standard.call(target, { navigationUI: "hide" });
    else if (typeof webkit === "function") await webkit.call(target, { navigationUI: "hide" });
  } catch {
  }
}

async function exitFullscreen(): Promise<void> {
  const doc = document as FullscreenDocument;
  try {
    if (typeof doc.exitFullscreen === "function") await doc.exitFullscreen();
    else if (typeof doc.webkitExitFullscreen === "function") await doc.webkitExitFullscreen();
  } catch {
  }
}

export async function toggleFullscreen(
  target: FullscreenElement = document.documentElement as FullscreenElement,
): Promise<void> {
  if (!isFullscreenSupported()) {
    setImmersive(!isImmersive());
    return;
  }
  if (getFullscreenElement()) await exitFullscreen();
  else await requestFullscreen(target);
}
