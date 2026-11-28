import type { RefObject } from "react";
import { BLUE, BLUE2, type AuthMode } from "../constants";

interface LandingHeaderProps {
  canInstall: boolean;
  install: () => void;
  lpScrollRef: RefObject<HTMLDivElement>;
  openPanel: (m?: AuthMode) => void;
}

export function LandingHeader({ canInstall, install, lpScrollRef, openPanel }: LandingHeaderProps) {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        borderBottom: "1px solid rgba(39,39,42,0.80)",
        backdropFilter: "blur(24px)",
        background: "rgba(9,9,11,0.82)",
        WebkitBackdropFilter: "blur(24px)",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 32px",
          height: 64,
          display: "flex",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: 48 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: `linear-gradient(135deg,${BLUE},${BLUE2})`,
              boxShadow: `0 0 20px rgba(59,130,246,0.45)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span style={{ color: "#fff", fontSize: 14, fontWeight: 900 }}>A</span>
          </div>
          <span style={{ color: "#fff", fontSize: 16, fontWeight: 800, letterSpacing: "-0.01em" }}>
            ArtixPOS
          </span>
        </div>
        <nav style={{ display: "flex", alignItems: "center", gap: 32, flex: 1 }}>
          {[
            { label: "Features", id: "features" },
            { label: "Devices", id: "devices" },
            { label: "Security", id: "security" },
            { label: "Pricing", id: "pricing" },
          ].map(({ label, id }) => (
            <button
              key={id}
              className="nav-link"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                font: "inherit",
              }}
              onClick={() => {
                const el = document.getElementById(id);
                const container = lpScrollRef.current;
                if (!el || !container) return;
                const offset =
                  el.getBoundingClientRect().top -
                  container.getBoundingClientRect().top +
                  container.scrollTop -
                  80;
                container.scrollTo({ top: offset, behavior: "smooth" });
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        {canInstall && (
          <button
            onClick={install}
            data-testid="button-header-install"
            style={{
              marginLeft: "auto",
              marginRight: 10,
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "rgba(99,102,241,0.15)",
              border: "1px solid rgba(99,102,241,0.35)",
              color: "#a5b4fc",
              borderRadius: 8,
              padding: "7px 14px",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              backdropFilter: "blur(8px)",
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(99,102,241,0.28)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(99,102,241,0.15)")}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 16l-4-4h2.5V4h3v8H16l-4 4z" />
              <path d="M20 18H4v2h16v-2z" />
            </svg>
            Install App
          </button>
        )}
        <button
          onClick={() => openPanel("signin")}
          className="hdr-cta"
          data-testid="button-header-login"
          style={{ marginLeft: canInstall ? 0 : "auto" }}
        >
          Log in
        </button>
      </div>
    </header>
  );
}
