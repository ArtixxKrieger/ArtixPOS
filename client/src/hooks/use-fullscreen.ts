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

type FullscreenState = {
  native: boolean;
  immersive: boolean;
};

function readState(): FullscreenState {
  return { native: !!getFullscreenElement(), immersive: isImmersive() };
}

export function useFullscreen() {
  const [state, setState] = useState<FullscreenState>(readState);

  useEffect(() => {
    const sync = () => setState(readState());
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
    isFullscreen: state.native || state.immersive,
    isImmersiveMode: state.immersive,
    toggleFullscreen,
    canToggle: !isStandaloneDisplay(),
    isNative: isFullscreenSupported(),
  };
}
