import { BLUE, BLUE2, type AuthMode } from "../constants";

interface LandingCtaProps {
  openPanel: (m?: AuthMode) => void;
}

export function LandingCta({ openPanel }: LandingCtaProps) {
  return (
    <section
      style={{
        position: "relative",
        zIndex: 1,
        textAlign: "center",
        padding: "108px 32px 96px",
        borderTop: "1px solid rgba(59,130,246,0.07)",
        overflow: "hidden",
      }}
    >
      <div
        className="lp-aurora-orb"
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: "70vw",
          height: "60vh",
          borderRadius: "50%",
          background: `radial-gradient(circle at 50% 50%, rgba(59,130,246,0.12) 0%, rgba(96,165,250,0.06) 45%, transparent 70%)`,
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "-4vh",
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: "clamp(80px, 18vw, 22vw)",
          fontWeight: 900,
          letterSpacing: "-0.06em",
          lineHeight: 0.82,
          color: "transparent",
          WebkitTextStroke: `1px rgba(59,130,246,0.08)`,
          background: `linear-gradient(180deg, rgba(59,130,246,0.10) 0%, transparent 70%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          whiteSpace: "nowrap",
          pointerEvents: "none",
          userSelect: "none",
          zIndex: 0,
        }}
      >
        ARTIXPOS
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        <h2
          className="sr"
          style={{
            fontSize: 52,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            margin: "0 0 14px",
            lineHeight: 1.05,
          }}
        >
          Ready to start?
        </h2>
        <p
          className="sr sr-d1"
          style={{ fontSize: 16, color: "rgba(255,255,255,0.40)", marginBottom: 40 }}
        >
          Takes less than 2 minutes. Your first sale is free.
        </p>
        <button onClick={() => openPanel("register")} className="cta-primary sr sr-scale sr-d2">
          Create your free account →
        </button>
        <div
          className="sr sr-d3"
          style={{
            marginTop: 56,
            paddingTop: 32,
            borderTop: "1px solid rgba(255,255,255,0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: 8,
              background: `linear-gradient(135deg,${BLUE},${BLUE2})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ color: "#fff", fontSize: 11, fontWeight: 800 }}>A</span>
          </div>
          <span style={{ fontSize: 12.5, color: "rgba(255,255,255,0.25)", fontWeight: 500 }}>
            © 2026 ArtixPOS
            <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "rgba(255,255,255,0.28)",
                textDecoration: "none",
                borderBottom: "1px solid rgba(255,255,255,0.12)",
                transition: "color 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.55)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.28)")}
            >
              Terms
            </a>
            <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "rgba(255,255,255,0.28)",
                textDecoration: "none",
                borderBottom: "1px solid rgba(255,255,255,0.12)",
                transition: "color 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.55)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.28)")}
            >
              Privacy
            </a>
          </span>
        </div>
      </div>
    </section>
  );
}
