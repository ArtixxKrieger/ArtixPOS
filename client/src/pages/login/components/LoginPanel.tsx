import type { Dispatch, ReactNode, SetStateAction } from "react";
import { DARK2 } from "../constants";

interface LoginPanelProps {
  loginForm: ReactNode;
  setShowLoginPanel: Dispatch<SetStateAction<boolean>>;
  showLoginPanel: boolean;
}

export function LoginPanel({ loginForm, setShowLoginPanel, showLoginPanel }: LoginPanelProps) {
  return (
    <>
      {showLoginPanel && (
        <>
          <div
            onClick={() => setShowLoginPanel(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 200,
              background: "rgba(0,0,0,0.70)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              cursor: "pointer",
            }}
          />
          <div
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              zIndex: 201,
              width: "100%",
              maxWidth: 460,
              overflowY: "auto",
              background: DARK2,
              borderLeft: "1px solid rgba(59,130,246,0.15)",
              boxShadow: "-32px 0 100px rgba(0,0,0,0.75)",
              animation: "slide-in-right 0.35s cubic-bezier(0.16,1,0.3,1) both",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <button
              onClick={() => setShowLoginPanel(false)}
              style={{
                position: "absolute",
                top: 18,
                right: 18,
                width: 34,
                height: 34,
                borderRadius: 9,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.55)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1,
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.12)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)";
              }}
            >
              <svg
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "52px 44px",
              }}
            >
              {loginForm}
            </div>
          </div>
        </>
      )}
    </>
  );
}
