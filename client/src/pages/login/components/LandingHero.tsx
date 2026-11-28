import type { ReactNode, RefObject } from "react";
import { BLUE, NEON, type AuthMode } from "../constants";

interface LandingHeroProps {
  dashMockup: ReactNode;
  dashWrapRef: RefObject<HTMLDivElement>;
  openPanel: (m?: AuthMode) => void;
}

export function LandingHero({ dashMockup, dashWrapRef, openPanel }: LandingHeroProps) {
  return (
    <section
      style={{
        position: "relative",
        zIndex: 1,
        maxWidth: 1200,
        margin: "0 auto",
        padding: "100px 32px 88px",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 72,
        alignItems: "center",
      }}
    >
      <div>
        <h1
          className="gsap-h-title"
          style={{
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: "-0.045em",
            margin: "0 0 22px",
          }}
        >
          <div
            className="gsap-h-line"
            style={{ display: "block", overflow: "hidden", lineHeight: 1.1 }}
          >
            <span style={{ display: "inline-block" }}>Your industry.</span>
          </div>
          <div
            className="gsap-h-line"
            style={{ display: "block", overflow: "hidden", lineHeight: 1.1 }}
          >
            <span style={{ display: "inline-block" }}>Your </span>{" "}
            <span
              style={{
                display: "inline-block",
                background: `linear-gradient(90deg,${NEON} 0%,${BLUE} 35%,#38bdf8 70%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              POS.
            </span>
          </div>
          <div
            className="gsap-h-line"
            style={{ display: "block", overflow: "hidden", lineHeight: 1.1 }}
          >
            <span style={{ display: "inline-block" }}>No demo needed.</span>
          </div>
        </h1>
        <p
          className="gsap-h-sub"
          style={{
            fontSize: 16.5,
            lineHeight: 1.75,
            color: "rgba(255,255,255,0.48)",
            marginBottom: 38,
            maxWidth: 440,
          }}
        >
          ArtixPOS adapts to your business type — cafe, salon, pharmacy, hotel, and more. Each
          industry gets its own terminology, dedicated features, and tailored workflows. Set up in
          minutes, free to start. No demo call required.
        </p>
        <div className="gsap-h-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          <button onClick={() => openPanel("register")} className="hero-primary">
            Start for free →
          </button>
        </div>
        <div
          className="gsap-h-trust"
          style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 30 }}
        >
          {["No credit card required", "Free to start", "Works offline"].map((txt, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ flexShrink: 0 }}>
                <path
                  d="M2 6.5l3 3 6-6"
                  stroke="#34d399"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", fontWeight: 500 }}>
                {txt}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div
        ref={dashWrapRef}
        className="gsap-h-dash float-mockup"
        style={{ position: "relative", perspective: 900 }}
      >
        <div
          style={{
            position: "absolute",
            inset: -60,
            background:
              "radial-gradient(ellipse at center, rgba(59,130,246,0.12) 0%, transparent 65%)",
            pointerEvents: "none",
          }}
        />
        {dashMockup}
      </div>
    </section>
  );
}
