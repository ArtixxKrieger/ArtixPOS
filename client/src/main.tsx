import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./i18n";
import { initErrorCapture } from "@/lib/error-capture";
import { restoreImmersive } from "@/lib/fullscreen";
import { clearShellCaches } from "@/lib/stale-cache";

// Start capturing errors before React renders so nothing is missed
initErrorCapture();
// Re-apply the saved immersive preference before the first paint.
restoreImmersive();

function dismissSplash() {
  const splash = document.getElementById("app-splash");
  if (!splash) return;
  splash.classList.add("sp-hiding");
  splash.addEventListener(
    "animationend",
    () => {
      try {
        splash.remove();
      } catch (_) {}
    },
    { once: true },
  );

  setTimeout(() => {
    try {
      splash.remove();
    } catch (_) {}
  }, 3000);
}

function forceDismissSplash() {
  const splash = document.getElementById("app-splash");
  if (splash) {
    try {
      splash.remove();
    } catch (_) {}
  }
}

window.addEventListener("pageshow", (event) => {
  if ((event as PageTransitionEvent).persisted) {
    forceDismissSplash();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    const root = document.getElementById("root");
    if (root && root.childElementCount > 0) {
      forceDismissSplash();
    }
  }
});

const _swHost = window.location.hostname;
const _isLocalhost = _swHost === "localhost" || _swHost === "127.0.0.1" || _swHost === "0.0.0.0";
// Disable SW in Vite dev mode: it can serve stale cached HTML referencing old
// hashed production assets (which 404 in dev), triggering SW_ASSET_404 reload
// loops.  The SW is only useful in production builds.
const _shouldRegisterSW = "serviceWorker" in navigator && !_isLocalhost && !import.meta.env.DEV;

if ("serviceWorker" in navigator) {
  if (_shouldRegisterSW) {
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data?.type === "SW_ASSET_404") {
        // A hashed chunk returned 404 — the SW already deleted SHELL_CACHE.
        // Drop the remaining shell caches so the next load gets fresh HTML, but
        // KEEP the immutable asset cache: it still holds the vendor bundle, and
        // discarding it makes every user re-download ~1.1 MB after a deploy.
        // DO NOT trigger a reload: lazyWithRetry (lazy-pages.ts) is the sole
        // reload mechanism for chunk errors. If both fired independently they
        // would double-reload on every new deployment, giving users 4-6 total
        // page loads instead of 1.
        void clearShellCaches();
      }
    });

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting) reg.waiting.postMessage("SKIP_WAITING");
          reg.addEventListener("updatefound", () => {
            const installing = reg.installing;
            if (installing) {
              installing.addEventListener("statechange", () => {
                if (installing.state === "installed" && navigator.serviceWorker.controller) {
                  installing.postMessage("SKIP_WAITING");
                }
              });
            }
          });
        })
        .catch(() => {});
    });
  } else {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => regs.forEach((r) => r.unregister().catch(() => {})))
      .catch(() => {});
    if (window.caches) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        .catch(() => {});
    }
  }
}

if (import.meta.env.DEV) {
  let blockPing = false;
  let unblockTimer: ReturnType<typeof setTimeout> | null = null;

  const originalFetch = window.fetch.bind(window);
  window.fetch = function (input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const isVitePing = blockPing && init != null && (init as RequestInit).mode === "no-cors";
    if (isVitePing) return new Promise<Response>(() => {});
    return originalFetch(input, init);
  };

  window.addEventListener("offline", () => {
    blockPing = true;
    if (unblockTimer) clearTimeout(unblockTimer);
    unblockTimer = setTimeout(() => {
      blockPing = false;
    }, 120_000);
  });

  window.addEventListener("online", () => {
    if (unblockTimer) clearTimeout(unblockTimer);
    unblockTimer = setTimeout(() => {
      blockPing = false;
    }, 12_000);
  });
}

const root = createRoot(document.getElementById("root")!);
root.render(<App />);

const SPLASH_MIN_MS = 2000;
const splashStart = (window as any).__splashStart ?? Date.now();
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    const elapsed = Date.now() - splashStart;
    const remaining = Math.max(0, SPLASH_MIN_MS - elapsed);
    if (remaining > 0) {
      setTimeout(dismissSplash, remaining);
    } else {
      dismissSplash();
    }
  });
});
