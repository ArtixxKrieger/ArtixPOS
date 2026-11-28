import { useEffect } from "react";

export function useGlobalDarkMode() {
  useEffect(() => {
    let unsub: (() => void) | undefined;
    import("@/lib/theme").then(({ syncTheme, watchSystemTheme }) => {
      syncTheme();
      unsub = watchSystemTheme();
    });
    return () => unsub?.();
  }, []);
}
