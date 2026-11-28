import { useCallback, useEffect, useState } from "react";
import {
  FULLSCREEN_CHANGE_EVENTS,
  IMMERSIVE_CHANGE_EVENT,
  getFullscreenElement,
  isFullscreenSupported,
  isImmersive,
  isStandaloneDisplay,
  toggleFullscreen as toggle,
} from "@/lib/fullscreen";

/**
 * Unified fullscreen state: native Fullscreen API where available, immersive
 * (chrome-hiding) mode as the fallback so the control is never missing.
 */
export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(() => !!getFullscreenElement() || isImmersive());

  useEffect(() => {
    const sync = () => setIsFullscreen(!!getFullscreenElement() || isImmersive());
    FULLSCREEN_CHANGE_EVENTS.forEach((event) => document.addEventListener(event, sync));
    window.addEventListener(IMMERSIVE_CHANGE_EVENT, sync);
    return () => {
      FULLSCREEN_CHANGE_EVENTS.forEach((event) => document.removeEventListener(event, sync));
      window.removeEventListener(IMMERSIVE_CHANGE_EVENT, sync);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    void toggle();
  }, []);

  return {
    isFullscreen,
    toggleFullscreen,
    // Installed app → no browser chrome left to hide.
    canToggle: !isStandaloneDisplay(),
    isNative: isFullscreenSupported(),
  };
}
