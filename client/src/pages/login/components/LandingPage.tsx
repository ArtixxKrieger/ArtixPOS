import { lazy, Suspense } from "react";
import type { Dispatch, MutableRefObject, ReactNode, RefObject, SetStateAction } from "react";
import type { TFunction } from "i18next";
import { DARK, type AuthMode } from "../constants";
import { LandingBackground } from "./LandingBackground";
import { LandingCta } from "./LandingCta";
import { LandingDevices } from "./LandingDevices";
import { LandingFeatures } from "./LandingFeatures";
import { LandingHeader } from "./LandingHeader";
import { LandingHero } from "./LandingHero";
import { LandingHowItWorks } from "./LandingHowItWorks";
import { LandingPricing } from "./LandingPricing";
import { LandingSecurity } from "./LandingSecurity";
// Below-the-fold showcase; it is the only consumer of framer-motion, so loading
// it on demand keeps ~130 KB of animation code off the initial login paint.
const LandingShowcase = lazy(() =>
  import("./LandingShowcase").then((m) => ({ default: m.LandingShowcase })),
);
import { LandingStats } from "./LandingStats";
import { LoginPanel } from "./LoginPanel";

interface LandingPageProps {
  t: TFunction;
  loginForm: ReactNode;
  dashMockup: ReactNode;
  canInstall: boolean;
  install: () => void;
  openPanel: (m?: AuthMode) => void;
  lpScrollRef: RefObject<HTMLDivElement>;
  dashWrapRef: RefObject<HTMLDivElement>;
  statsRef: RefObject<HTMLDivElement>;
  mockSectionRef: RefObject<HTMLDivElement>;
  featTrackRef: RefObject<HTMLDivElement>;
  featHoveredRef: MutableRefObject<boolean>;
  featDraggingRef: MutableRefObject<boolean>;
  featLastXRef: MutableRefObject<number>;
  featPosRef: MutableRefObject<number>;
  featVelRef: MutableRefObject<number>;
  mockVisible: boolean;
  activeMockTab: string;
  setActiveMockTab: Dispatch<SetStateAction<string>>;
  showLoginPanel: boolean;
  setShowLoginPanel: Dispatch<SetStateAction<boolean>>;
  posCart: Array<{ e: string; name: string; price: number; qty: number }>;
  posHighlight: number;
  posCharging: boolean;
}

export function LandingPage(props: LandingPageProps) {
  const { lpScrollRef } = props;

  return (
    <div
      ref={lpScrollRef}
      style={{
        position: "fixed",
        inset: 0,
        overflowY: "auto",
        WebkitOverflowScrolling: "touch" as const,
        background: DARK,
        color: "#fff",
        fontFamily: "var(--font-sans, system-ui, sans-serif)",
      }}
    >
      <LandingBackground />
      <LandingHeader {...props} />
      <LandingHero {...props} />
      <LandingStats {...props} />

      <div
        style={{
          height: 20,
          background: `linear-gradient(to bottom, rgba(255,255,255,0.015), ${DARK})`,
          position: "relative",
          zIndex: 1,
          marginTop: -1,
        }}
      />

      <Suspense fallback={<div style={{ height: "56rem", background: DARK }} />}>
        <LandingShowcase {...props} />
      </Suspense>

      <div
        style={{
          height: 80,
          background: `linear-gradient(to bottom, ${DARK}, rgba(255,255,255,0.015))`,
          position: "relative",
          zIndex: 1,
          marginBottom: -1,
        }}
      />

      <LandingFeatures {...props} />
      <LandingDevices />
      <LandingHowItWorks {...props} />
      <LandingSecurity />
      <LandingPricing {...props} />
      <LandingCta {...props} />
      <LoginPanel {...props} />
    </div>
  );
}
