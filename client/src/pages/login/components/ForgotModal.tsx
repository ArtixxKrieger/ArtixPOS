import type { CSSProperties, Dispatch, FormEvent, SetStateAction } from "react";
import { BLUE, BLUE2, DARK2, NEON } from "../constants";

interface ForgotModalProps {
  showForgot: boolean;
  closeForgot: () => void;
  handleForgotSubmit: (e: FormEvent) => void | Promise<void>;
  inputBase: CSSProperties;
  forgotEmail: string;
  setForgotEmail: Dispatch<SetStateAction<string>>;
  forgotError: string | null;
  forgotLoading: boolean;
  forgotSuccess: boolean;
}

export function ForgotModal({
  showForgot,
  closeForgot,
  handleForgotSubmit,
  inputBase,
  forgotEmail,
  setForgotEmail,
  forgotError,
  forgotLoading,
  forgotSuccess,
}: ForgotModalProps) {
  if (!showForgot) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 500,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.78)",
        backdropFilter: "blur(5px)",
        padding: "0 20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          borderRadius: 22,
          padding: "34px 30px",
          background: DARK2,
          border: "1px solid rgba(59,130,246,0.15)",
          boxShadow: "0 40px 120px rgba(0,0,0,0.9)",
        }}
      >
        {forgotSuccess ? (
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                margin: "0 auto 16px",
                background: "rgba(59,130,246,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="24"
                height="24"
                fill="none"
                stroke={NEON}
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.41 2 2 0 0 1 3.6 1.24h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.81a16 16 0 0 0 5.29 5.29l1-.79a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 15.5" />
              </svg>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 8px", color: "#fff" }}>
              Check your email
            </h2>
            <p
              style={{
                fontSize: 13,
                lineHeight: 1.6,
                color: "rgba(255,255,255,0.52)",
                margin: "0 0 24px",
              }}
            >
              If an account exists for <strong>{forgotEmail}</strong>, a reset link has been sent.
            </p>
            <button
              onClick={closeForgot}
              data-testid="button-back-to-signin"
              style={{
                width: "100%",
                padding: "12px 0",
                borderRadius: 11,
                fontSize: 14,
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                fontFamily: "inherit",
                background: `linear-gradient(135deg,${BLUE},${BLUE2})`,
                color: "#fff",
              }}
            >
              Back to sign in
            </button>
          </div>
        ) : (
          <>
            <button
              onClick={closeForgot}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                color: "rgba(255,255,255,0.38)",
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                fontFamily: "inherit",
                marginBottom: 20,
              }}
            >
              <svg
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Back
            </button>
            <h2 style={{ fontSize: 21, fontWeight: 800, margin: "0 0 7px", color: "#fff" }}>
              Reset password
            </h2>
            <p
              style={{
                fontSize: 13,
                lineHeight: 1.6,
                color: "rgba(255,255,255,0.48)",
                margin: "0 0 22px",
              }}
            >
              Enter your email and we'll send a reset link.
            </p>
            <form
              onSubmit={handleForgotSubmit}
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <div>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    display: "block",
                    marginBottom: 5,
                    color: "rgba(255,255,255,0.48)",
                  }}
                >
                  Email address
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                  data-testid="input-forgot-email"
                  className="finput"
                  style={inputBase}
                  autoComplete="email"
                />
              </div>
              {forgotError && (
                <div
                  style={{
                    padding: "10px 13px",
                    borderRadius: 10,
                    fontSize: 13,
                    background: "rgba(239,68,68,0.10)",
                    border: "1px solid rgba(239,68,68,0.25)",
                    color: "#f87171",
                  }}
                >
                  {forgotError}
                </div>
              )}
              <button
                type="submit"
                disabled={forgotLoading}
                data-testid="button-send-reset"
                style={{
                  padding: "12px 0",
                  borderRadius: 11,
                  fontSize: 14,
                  fontWeight: 700,
                  border: "none",
                  cursor: forgotLoading ? "not-allowed" : "pointer",
                  fontFamily: "inherit",
                  opacity: forgotLoading ? 0.7 : 1,
                  background: `linear-gradient(135deg,${BLUE},${BLUE2})`,
                  color: "#fff",
                  boxShadow: "0 4px 18px rgba(59,130,246,0.30)",
                }}
              >
                {forgotLoading ? "Sending…" : "Send reset link"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
