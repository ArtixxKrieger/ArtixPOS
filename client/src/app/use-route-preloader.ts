import { useEffect } from "react";
import { PRIORITY_LAZY_ROUTES, DEFERRED_LAZY_ROUTES } from "@/lib/lazy-pages";

type NetworkInformation = {
  saveData?: boolean;
  effectiveType?: string;
  type?: string;
};

function getConnection(): NetworkInformation | undefined {
  return (navigator as Navigator & { connection?: NetworkInformation }).connection;
}

/** Data Saver or a 2G/3G radio: the connection is needed for real requests. */
function isConstrainedNetwork(): boolean {
  const conn = getConnection();
  if (!conn) return false;
  if (conn.saveData) return true;
  return typeof conn.effectiveType === "string" && /(^|-)2g$|(^|-)3g$/.test(conn.effectiveType);
}

export function useRoutePreloader() {
  useEffect(() => {
    if (!navigator.onLine) return;

    const ric = window.requestIdleCallback;
    const timers: number[] = [];

    const scheduleIdle = (cb: () => void, timeout: number) =>
      ric ? ric(cb, { timeout }) : window.setTimeout(cb, 0);

    // Warm the pages a signed-in user reaches from the nav. Cheap, and these
    // are the routes most likely to be opened next.
    const priorityHandle = scheduleIdle(() => {
      PRIORITY_LAZY_ROUTES.forEach((load) => load().catch(() => {}));
    }, 3000);

    // Warming the remaining ~33 routes downloads several hundred KB gzipped of
    // JavaScript. On a phone that competes with the first dashboard/API requests
    // and makes the app feel slow, so only do it on a fast connection.
    const phones = window.matchMedia("(max-width: 767px)").matches;
    if (phones || isConstrainedNetwork()) {
      return () => {
        window.cancelIdleCallback(priorityHandle as number);
        timers.forEach((t) => window.clearTimeout(t));
      };
    }

    timers.push(
      window.setTimeout(() => {
        if (isConstrainedNetwork()) return;
        const chunkSize = 5;
        DEFERRED_LAZY_ROUTES.forEach((load, i) => {
          timers.push(
            window.setTimeout(
              () => scheduleIdle(() => load().catch(() => {}), 10_000),
              Math.floor(i / chunkSize) * 800,
            ),
          );
        });
      }, 4000),
    );

    return () => {
      window.cancelIdleCallback(priorityHandle as number);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);
}
