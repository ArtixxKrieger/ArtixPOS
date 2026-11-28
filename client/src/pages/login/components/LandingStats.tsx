import type { RefObject } from "react";
import { NEON } from "../constants";

interface LandingStatsProps {
  statsRef: RefObject<HTMLDivElement>;
}

export function LandingStats({ statsRef }: LandingStatsProps) {
  return (
    <div
      ref={statsRef}
      style={{
        position: "relative",
        zIndex: 1,
        overflow: "hidden",
        padding: "18px 0",
        transform: "rotate(-1.5deg) scaleX(1.06)",
        background: "rgba(255,255,255,0.03)",
        borderTop: "1px solid rgba(59,130,246,0.10)",
        borderBottom: "1px solid rgba(59,130,246,0.10)",
        boxShadow: "0 8px 40px rgba(0,0,0,0.4)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div
        className="lp-marquee-track"
        style={{ display: "flex", whiteSpace: "nowrap", width: "max-content" }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} style={{ display: "flex", alignItems: "center", gap: 0 }}>
            {[
              "Full-stack POS",
              "Works 100% Offline",
              "Real-time Analytics",
              "Multi-branch Ready",
              "10+ Built-in Modules",
              "Any Device",
              "PWA + Native App",
              "Live Inventory",
              "Staff Scheduling",
              "No Monthly Lock-in",
            ].map((item, i) => (
              <span
                key={i}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 28,
                  padding: "0 28px",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase" as const,
                    color: "rgba(255,255,255,0.38)",
                  }}
                >
                  {item}
                </span>
                <span style={{ color: NEON, opacity: 0.5, fontSize: 10 }}>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
