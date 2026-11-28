import type { CSSProperties, Dispatch, FormEvent, SetStateAction } from "react";
import type { TFunction } from "i18next";
import { BLUE, BLUE2, NEON, type AuthMode } from "../constants";
import { getPasswordStrength } from "../password-strength";
import { isNativePlatform } from "../native-auth";

interface AuthCardProps {
  t: TFunction;
  isDark: boolean;
  mode: AuthMode;
  switchMode: (next: AuthMode) => void;
  error: string | null;
  detail: string | null;
  reason: string | null;
  hasPendingInvite: boolean;
  nativeError: string | null;
  signingIn: boolean;
  retryCountdown: number | null;
  setRetryCountdown: Dispatch<SetStateAction<number | null>>;
  lastLoginMethod: "google" | "email" | null;
  formName: string;
  setFormName: Dispatch<SetStateAction<string>>;
  formEmail: string;
  setFormEmail: Dispatch<SetStateAction<string>>;
  formPassword: string;
  setFormPassword: Dispatch<SetStateAction<string>>;
  showPassword: boolean;
  setShowPassword: Dispatch<SetStateAction<boolean>>;
  rememberMe: boolean;
  setRememberMe: Dispatch<SetStateAction<boolean>>;
  formError: string | null;
  formLoading: boolean;
  showDebug: boolean;
  setShowDebug: Dispatch<SetStateAction<boolean>>;
  refreshDebug: () => void;
  handleEmailSubmit: (e: FormEvent) => void | Promise<void>;
  handleGoogleClick: () => void;
  openForgot: () => void;
  inputBase: CSSProperties;
}

export function AuthCard(props: AuthCardProps) {
  const {
    t,
    isDark,
    mode,
    switchMode,
    error,
    detail,
    reason,
    hasPendingInvite,
    nativeError,
    signingIn,
    retryCountdown,
    setRetryCountdown,
    lastLoginMethod,
    formName,
    setFormName,
    formEmail,
    setFormEmail,
    formPassword,
    setFormPassword,
    showPassword,
    setShowPassword,
    rememberMe,
    setRememberMe,
    formError,
    formLoading,
    showDebug,
    setShowDebug,
    refreshDebug,
    handleEmailSubmit,
    handleGoogleClick,
    openForgot,
    inputBase,
  } = props;

  return (
    <div style={{ width: "100%", maxWidth: 400 }}>
      <style>{`
        @keyframes rise        { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin        { to{transform:rotate(360deg)} }
        @keyframes slide-in-right { from{transform:translateX(100%);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes glow-pulse  { 0%,100%{box-shadow:0 6px 24px rgba(59,130,246,0.38)} 50%{box-shadow:0 6px 38px rgba(59,130,246,0.62)} }
        @keyframes float-slow  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes pulse-dot   { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.45;transform:scale(0.75)} }
        @keyframes orb-a       { 0%,100%{transform:translate(0,0)} 40%{transform:translate(30px,-22px)} 70%{transform:translate(-18px,14px)} }
        @keyframes orb-b       { 0%,100%{transform:translate(0,0)} 40%{transform:translate(-24px,18px)} 70%{transform:translate(18px,-10px)} }
        @keyframes lp-marquee  { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes lp-aurora   { 0%,100%{transform:translate(-50%,-50%) scale(1);opacity:0.55} 50%{transform:translate(-50%,-50%) scale(1.15);opacity:0.85} }
        @keyframes mock-fade   { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .lp-marquee-track      { animation:lp-marquee 36s linear infinite;will-change:transform }
        .mock-tab-content      { animation:mock-fade 0.25s cubic-bezier(0.16,1,0.3,1) both }
        .lp-aurora-orb         { animation:lp-aurora 9s ease-in-out infinite alternate }
        .lp-bg-grid {
          background-size:64px 64px;
          background-image:
            linear-gradient(to right,rgba(59,130,246,0.04) 1px,transparent 1px),
            linear-gradient(to bottom,rgba(59,130,246,0.04) 1px,transparent 1px);
          mask-image:linear-gradient(to bottom,transparent 0%,rgba(0,0,0,0.6) 20%,rgba(0,0,0,0.6) 80%,transparent 100%);
          -webkit-mask-image:linear-gradient(to bottom,transparent 0%,rgba(0,0,0,0.6) 20%,rgba(0,0,0,0.6) 80%,transparent 100%);
        }
        .lp-section-lazy { content-visibility:auto; contain-intrinsic-size:0 700px; }

        .rise { animation:rise 0.45s cubic-bezier(0.16,1,0.3,1) both }
        .d1{ animation-delay:0.03s } .d2{ animation-delay:0.10s } .d3{ animation-delay:0.17s } .d4{ animation-delay:0.24s }

        .sr {
          opacity:0;
          transform:translateY(24px);
          transition:opacity 0.65s cubic-bezier(0.16,1,0.3,1), transform 0.65s cubic-bezier(0.16,1,0.3,1);
          will-change:opacity,transform;
        }
        .sr.sr-left  { transform:translateX(-24px); }
        .sr.sr-right { transform:translateX(24px); }
        .sr.sr-scale { transform:scale(0.94); }
        .sr.sr-visible { opacity:1 !important; transform:none !important; will-change:auto; }
        .sr-d1 { transition-delay:0.05s } .sr-d2 { transition-delay:0.11s } .sr-d3 { transition-delay:0.17s }
        .sr-d4 { transition-delay:0.23s } .sr-d5 { transition-delay:0.29s } .sr-d6 { transition-delay:0.35s }

        @media (prefers-reduced-motion: reduce) {
          .sr,.sr.sr-left,.sr.sr-right,.sr.sr-scale { opacity:1!important;transform:none!important;transition:none!important; }
          .float-mockup,.lp-orb,.lp-orb-b,.lp-marquee-track,.lp-aurora-orb,.hero-primary,.mock-tab-content { animation:none!important; }
          .lp-section-lazy { content-visibility:visible; }
        }

        .btn-blue {
          width:100%;padding:12px 20px;border-radius:12px;font-size:14px;font-weight:700;
          cursor:pointer;border:none;font-family:inherit;
          background:linear-gradient(135deg,#3b82f6 0%,#2563eb 100%);
          color:#fff;box-shadow:0 4px 18px rgba(59,130,246,0.30);
          transition:transform 0.2s cubic-bezier(0.34,1.56,0.64,1),box-shadow 0.2s;
        }
        .btn-blue:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 26px rgba(59,130,246,0.46); }
        .btn-blue:active:not(:disabled){ transform:scale(0.98) }
        .btn-blue:disabled { opacity:0.55;cursor:not-allowed }
        .btn-social {
          display:flex;align-items:center;gap:12px;width:100%;padding:12px 18px;border-radius:12px;
          font-size:14px;font-weight:600;cursor:pointer;border:none;background:none;font-family:inherit;
          transition:transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
          -webkit-tap-highlight-color:transparent;
        }
        .btn-social:hover  { transform:translateY(-1px) }
        .btn-social:active { transform:scale(0.97) }
        .btn-social:disabled { opacity:0.6;cursor:not-allowed;transform:none }
        .finput:focus { border-color:rgba(59,130,246,0.55)!important; box-shadow:0 0 0 3px rgba(59,130,246,0.13)!important; }

        .nav-link {
          color:rgba(255,255,255,0.52);font-size:13.5px;font-weight:500;
          text-decoration:none;cursor:pointer;
          background:none;border:none;font-family:inherit;padding:0;position:relative;
          transition:color 0.2s ease;
        }
        .nav-link::after {
          content:'';position:absolute;bottom:-3px;left:0;right:0;height:1.5px;
          background:linear-gradient(90deg,#3b82f6,#60a5fa);
          transform:scaleX(0);transform-origin:left;
          transition:transform 0.28s cubic-bezier(0.16,1,0.3,1);
        }
        .nav-link:hover { color:#fff; }
        .nav-link:hover::after { transform:scaleX(1); }

        .hdr-login {
          padding:8px 18px;border-radius:10px;font-size:13.5px;font-weight:600;
          background:transparent;border:1px solid rgba(59,130,246,0.28);color:#60a5fa;
          cursor:pointer;font-family:inherit;
          transition:background 0.2s,border-color 0.2s,transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
        }
        .hdr-login:hover { background:rgba(59,130,246,0.10);border-color:rgba(96,165,250,0.52);transform:translateY(-1px); }
        .hdr-cta {
          padding:8px 20px;border-radius:10px;font-size:13.5px;font-weight:700;
          background:linear-gradient(135deg,#3b82f6,#2563eb);border:none;color:#fff;
          cursor:pointer;font-family:inherit;
          box-shadow:0 3px 14px rgba(59,130,246,0.30);
          transition:transform 0.2s cubic-bezier(0.34,1.56,0.64,1),box-shadow 0.2s;
        }
        .hdr-cta:hover { transform:translateY(-1px) scale(1.03); box-shadow:0 6px 22px rgba(59,130,246,0.46); }

        .hero-primary {
          padding:15px 34px;border-radius:14px;font-size:16px;font-weight:800;
          background:linear-gradient(135deg,#3b82f6,#2563eb);border:none;color:#fff;
          cursor:pointer;font-family:inherit;
          box-shadow:0 6px 24px rgba(59,130,246,0.38);
          transition:transform 0.25s cubic-bezier(0.34,1.56,0.64,1),box-shadow 0.25s;
          animation:glow-pulse 3.5s ease-in-out infinite;
        }
        .hero-primary:hover { transform:translateY(-3px) scale(1.03); box-shadow:0 14px 42px rgba(59,130,246,0.58); animation:none; }
        .hero-primary:active { transform:scale(0.97); animation:none; }

        .cta-primary {
          padding:15px 38px;border-radius:14px;font-size:16px;font-weight:800;
          background:linear-gradient(135deg,#3b82f6,#2563eb);border:none;color:#fff;
          cursor:pointer;font-family:inherit;
          box-shadow:0 6px 24px rgba(59,130,246,0.38);
          transition:transform 0.25s cubic-bezier(0.34,1.56,0.64,1),box-shadow 0.25s;
        }
        .cta-primary:hover { transform:translateY(-3px) scale(1.025); box-shadow:0 14px 42px rgba(59,130,246,0.54); }
        .cta-primary:active { transform:scale(0.97); }

        .fcard {
          transition:border-color 0.28s ease, transform 0.35s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.28s ease;
          cursor:default;
        }
        .fcard:hover { border-color:rgba(59,130,246,0.42)!important; transform:translateY(-6px) scale(1.015)!important; box-shadow:0 20px 52px rgba(0,0,0,0.45), 0 0 0 1px rgba(59,130,246,0.16)!important; }

        .dcard {
          transition:border-color 0.26s ease, transform 0.32s cubic-bezier(0.34,1.56,0.64,1);
          cursor:default;
        }
        .dcard:hover { border-color:rgba(59,130,246,0.42)!important; transform:translateY(-4px) scale(1.04)!important; }

        .lp-step { transition:transform 0.32s cubic-bezier(0.34,1.56,0.64,1); cursor:default; }
        .lp-step:hover { transform:translateY(-8px); }
        .lp-step-circle { transition:transform 0.35s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.28s ease; }
        .lp-step:hover .lp-step-circle { transform:scale(1.15) rotate(6deg); }
        .lp-step-title { transition:color 0.2s ease; color:rgba(255,255,255,0.85); }
        .lp-step:hover .lp-step-title { color:#fff!important; }

        .sec-card-pink { border-radius:22px;overflow:hidden; border:1px solid rgba(244,114,182,0.22);background:rgba(244,114,182,0.03); transition:border-color 0.28s ease, transform 0.35s cubic-bezier(0.34,1.56,0.64,1); cursor:default; }
        .sec-card-pink:hover { border-color:rgba(244,114,182,0.55)!important; transform:translateY(-6px)!important; }
        .sec-card-blue { border-radius:22px;overflow:hidden; border:1px solid rgba(59,130,246,0.22);background:rgba(59,130,246,0.03); transition:border-color 0.28s ease, transform 0.35s cubic-bezier(0.34,1.56,0.64,1); cursor:default; }
        .sec-card-blue:hover { border-color:rgba(59,130,246,0.55)!important; transform:translateY(-6px)!important; }

        .price-card {
          transition:border-color 0.28s ease, transform 0.35s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.28s ease;
          cursor:default;
        }
        .price-card:hover { transform:translateY(-6px) scale(1.012); box-shadow:0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.22); border-color:rgba(59,130,246,0.42)!important; }

        .lp-orb   { animation:orb-a 28s ease-in-out infinite; }
        .lp-orb-b { animation:orb-b 36s ease-in-out infinite; }

        .float-mockup { animation:float-slow 9s ease-in-out infinite; }
        .pdot { animation:pulse-dot 2.2s ease-in-out infinite; }
        .stat-num { background:linear-gradient(90deg,#60a5fa,#3b82f6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text; }
        .scroll-section { scroll-margin-top:72px; }
        .lp-section-lazy { content-visibility:auto; contain-intrinsic-size:0 600px; }
      `}</style>

      <div className="rise d1" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: `linear-gradient(135deg,${BLUE},${BLUE2})`,
              boxShadow: `0 4px 14px rgba(59,130,246,0.35)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span style={{ color: "#fff", fontSize: 13, fontWeight: 800 }}>A</span>
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.10em",
              textTransform: "uppercase",
              color: isDark ? "rgba(96,165,250,0.8)" : "rgba(2,132,199,0.8)",
            }}
          >
            ArtixPOS
          </span>
        </div>
        <h2
          style={{
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "-0.025em",
            color: isDark ? "#fff" : "#0c1a26",
            margin: "0 0 6px",
          }}
        >
          {mode === "register" ? t("login.createAccount") : t("login.welcomeBack")}
        </h2>
        <p
          style={{
            fontSize: 13.5,
            color: isDark ? "rgba(255,255,255,0.48)" : "rgba(12,26,38,0.52)",
            margin: 0,
          }}
        >
          {mode === "register" ? t("login.createSubtitle") : t("login.signInSubtitle")}
        </p>
      </div>

      <div
        className="rise d1"
        style={{
          display: "flex",
          gap: 3,
          padding: 3,
          borderRadius: 11,
          marginBottom: 20,
          background: isDark ? "rgba(59,130,246,0.07)" : "rgba(0,0,0,0.05)",
        }}
      >
        {(["signin", "register"] as AuthMode[]).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            data-testid={`tab-${m}`}
            style={{
              flex: 1,
              padding: "8px 0",
              borderRadius: 9,
              fontSize: 13,
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "background 0.2s,color 0.2s,box-shadow 0.2s",
              background: mode === m ? (isDark ? "rgba(59,130,246,0.2)" : "#fff") : "transparent",
              color:
                mode === m
                  ? isDark
                    ? NEON
                    : BLUE2
                  : isDark
                    ? "rgba(255,255,255,0.42)"
                    : "rgba(0,0,0,0.42)",
              boxShadow:
                mode === m
                  ? isDark
                    ? "0 1px 4px rgba(0,0,0,0.4)"
                    : "0 1px 4px rgba(0,0,0,0.08)"
                  : "none",
            }}
          >
            {m === "signin" ? t("login.signIn") : t("login.createAccount")}
          </button>
        ))}
      </div>

      {reason === "banned" && (
        <div
          className="rise d1"
          style={{
            padding: "11px 14px",
            borderRadius: 10,
            fontSize: 13,
            marginBottom: 14,
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.25)",
          }}
        >
          <div style={{ fontWeight: 700, color: "#f87171", marginBottom: 3 }}>
            Account Suspended
          </div>
          <div style={{ color: "rgba(248,113,113,0.85)", lineHeight: 1.55 }}>
            Your account has been suspended for violating our Terms of Service.
          </div>
        </div>
      )}
      {hasPendingInvite && !error && !reason && (
        <div
          className="rise d1"
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            fontSize: 13,
            textAlign: "center",
            marginBottom: 14,
            background: "rgba(59,130,246,0.10)",
            border: `1px solid rgba(96,165,250,0.25)`,
            color: NEON,
          }}
        >
          You've been invited to join a team. Sign in to accept.
        </div>
      )}
      {error && (
        <div
          className="rise d1"
          style={{
            padding: "11px 14px",
            borderRadius: 10,
            fontSize: 13,
            marginBottom: 14,
            background: "rgba(239,68,68,0.10)",
            border: "1px solid rgba(239,68,68,0.35)",
            color: "#f87171",
            wordBreak: "break-word",
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 3 }}>
            {error === "state_mismatch"
              ? "Sign-in expired — please try again."
              : error === "google_not_configured"
                ? "Google sign-in is not configured."
                : error === "server_misconfigured"
                  ? "Server configuration error."
                  : error === "server_unavailable"
                    ? "Server temporarily unavailable."
                    : "Sign-in failed"}
          </div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>
            {error === "state_mismatch" ? (
              "Click 'Continue with Google' again."
            ) : error === "server_misconfigured" ? (
              "Required environment variables (DATABASE_URL or SESSION_SECRET) are missing from the server. Check your Vercel environment settings."
            ) : error === "server_unavailable" ? (
              <>
                {detail ?? "The server is starting up. Retrying automatically\u2026"}
                {retryCountdown !== null && (
                  <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ opacity: 0.7 }}>Retrying in {retryCountdown}s</span>
                    <button
                      type="button"
                      onClick={() => {
                        setRetryCountdown(null);
                        handleGoogleClick();
                      }}
                      style={{
                        background: "rgba(248,113,113,0.2)",
                        border: "1px solid rgba(248,113,113,0.4)",
                        borderRadius: 6,
                        padding: "2px 10px",
                        color: "#f87171",
                        cursor: "pointer",
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      Retry now
                    </button>
                  </div>
                )}
              </>
            ) : (
              (detail ?? `Error code: ${error}`)
            )}
          </div>
        </div>
      )}
      {nativeError && (
        <div
          className="rise d1"
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            fontSize: 13,
            textAlign: "center",
            marginBottom: 14,
            background: "rgba(239,68,68,0.10)",
            border: "1px solid rgba(239,68,68,0.25)",
            color: "#f87171",
          }}
        >
          {nativeError}
        </div>
      )}

      <div className="rise d2">
        <button
          type="button"
          className="btn-social"
          data-testid="button-google-signin"
          onClick={handleGoogleClick}
          disabled={signingIn}
          style={
            isDark
              ? {
                  background: "rgba(255,255,255,0.06)",
                  border: "1.5px solid rgba(59,130,246,0.15)",
                  color: "rgba(255,255,255,0.88)",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
                }
              : {
                  background: "#fff",
                  border: "1.5px solid rgba(0,0,0,0.09)",
                  color: "#1a1a1a",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                }
          }
        >
          {signingIn ? (
            <div
              style={{
                width: 20,
                height: 20,
                border: "2px solid currentColor",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 0.7s linear infinite",
                flexShrink: 0,
              }}
            />
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          )}
          <span style={{ flex: 1, textAlign: "center" }}>
            {signingIn ? t("login.signingInGoogle") : t("login.continueWithGoogle")}
          </span>
          {mode === "signin" && lastLoginMethod === "google" && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                padding: "2px 7px",
                borderRadius: 20,
                background: "rgba(34,197,94,0.15)",
                color: "#4ade80",
                border: "1px solid rgba(34,197,94,0.25)",
                whiteSpace: "nowrap",
                letterSpacing: 0.2,
              }}
            >
              Last used
            </span>
          )}
        </button>
      </div>

      <div
        className="rise d2"
        style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 0" }}
      >
        <div
          style={{
            flex: 1,
            height: 1,
            background: isDark ? "rgba(59,130,246,0.10)" : "rgba(0,0,0,0.08)",
          }}
        />
        <span
          style={{
            fontSize: 12,
            fontWeight: 500,
            color: isDark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.30)",
            whiteSpace: "nowrap",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          {mode === "register" ? t("login.orCreateEmail") : t("login.orSignInEmail")}
          {mode === "signin" && lastLoginMethod === "email" && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                padding: "2px 7px",
                borderRadius: 20,
                background: "rgba(34,197,94,0.15)",
                color: "#4ade80",
                border: "1px solid rgba(34,197,94,0.25)",
                letterSpacing: 0.2,
              }}
            >
              Last used
            </span>
          )}
        </span>
        <div
          style={{
            flex: 1,
            height: 1,
            background: isDark ? "rgba(59,130,246,0.10)" : "rgba(0,0,0,0.08)",
          }}
        />
      </div>

      <form
        onSubmit={handleEmailSubmit}
        className="rise d3"
        style={{ display: "flex", flexDirection: "column", gap: 11 }}
      >
        {mode === "register" && (
          <div>
            <label
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.46)",
                display: "block",
                marginBottom: 5,
              }}
            >
              {t("login.fullName")}
            </label>
            <input
              type="text"
              placeholder="Jane Smith"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
              data-testid="input-name"
              className="finput"
              style={inputBase}
              autoComplete="name"
            />
          </div>
        )}
        <div>
          <label
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.46)",
              display: "block",
              marginBottom: 5,
            }}
          >
            {t("login.emailAddress")}
          </label>
          <input
            type="email"
            placeholder="Email"
            value={formEmail}
            onChange={(e) => setFormEmail(e.target.value)}
            required
            data-testid="input-email"
            className="finput"
            style={inputBase}
            autoComplete="email"
          />
        </div>
        <div>
          <label
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.46)",
              display: "block",
              marginBottom: 5,
            }}
          >
            Password
          </label>
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder={mode === "register" ? "Create a password" : "Password"}
              value={formPassword}
              onChange={(e) => setFormPassword(e.target.value)}
              required
              minLength={mode === "register" ? 8 : undefined}
              data-testid="input-password"
              className="finput"
              style={{ ...inputBase, paddingRight: 44 }}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              data-testid="button-toggle-password"
              style={{
                position: "absolute",
                right: 12,
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 2,
                color: isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.30)",
                display: "flex",
                alignItems: "center",
                transition: "color 0.15s",
              }}
            >
              {showPassword ? (
                <svg
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {mode === "register" &&
            formPassword.length > 0 &&
            (() => {
              const s = getPasswordStrength(formPassword);
              return (
                <div style={{ marginTop: 7 }}>
                  <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: 3,
                          borderRadius: 99,
                          transition: "background 0.3s",
                          background:
                            i <= s.score
                              ? s.color
                              : isDark
                                ? "rgba(255,255,255,0.10)"
                                : "rgba(0,0,0,0.10)",
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: s.color }}>{s.label}</span>
                  {s.score < 2 && (
                    <span
                      style={{
                        fontSize: 11,
                        color: isDark ? "rgba(255,255,255,0.38)" : "rgba(0,0,0,0.38)",
                        marginLeft: 6,
                      }}
                    >
                      — add uppercase, numbers, or symbols
                    </span>
                  )}
                </div>
              );
            })()}
        </div>
        {mode === "signin" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: -3,
            }}
          >
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                cursor: "pointer",
                userSelect: "none",
              }}
            >
              <div
                onClick={() => setRememberMe((v) => !v)}
                data-testid="checkbox-remember-me"
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: 4,
                  flexShrink: 0,
                  cursor: "pointer",
                  border: `1.5px solid ${rememberMe ? BLUE : isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)"}`,
                  background: rememberMe ? BLUE : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.2s,border-color 0.2s",
                }}
              >
                {rememberMe && (
                  <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M1.5 5l2.5 2.5 4.5-4.5"
                      stroke="#fff"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: isDark ? "rgba(255,255,255,0.50)" : "rgba(0,0,0,0.46)",
                }}
              >
                {t("login.rememberDevice")}
              </span>
            </label>
            <button
              type="button"
              onClick={openForgot}
              data-testid="button-forgot-password"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "inherit",
                color: isDark ? "rgba(96,165,250,0.8)" : BLUE2,
                padding: 0,
                transition: "color 0.15s",
              }}
            >
              {t("login.forgotPassword")}
            </button>
          </div>
        )}
        {formError && (
          <div
            style={{
              padding: "10px 13px",
              borderRadius: 10,
              fontSize: 12.5,
              background: "rgba(239,68,68,0.10)",
              border: "1px solid rgba(239,68,68,0.25)",
              color: "#f87171",
            }}
            data-testid="text-form-error"
          >
            {formError}
          </div>
        )}
        <button
          type="submit"
          disabled={formLoading}
          data-testid="button-submit"
          className="btn-blue"
          style={{ marginTop: 3 }}
        >
          {formLoading
            ? mode === "register"
              ? t("login.creatingAccount")
              : t("login.signingIn")
            : mode === "register"
              ? t("login.createAccount")
              : t("login.signIn")}
        </button>
      </form>

      <p
        className="rise d4"
        style={{
          marginTop: 18,
          fontSize: 11.5,
          textAlign: "center",
          color: isDark ? "rgba(255,255,255,0.32)" : "rgba(0,0,0,0.35)",
          lineHeight: 1.5,
        }}
      >
        {t("login.noCC")}
      </p>

      <p
        className="rise d4"
        style={{
          marginTop: 10,
          fontSize: 11,
          textAlign: "center",
          lineHeight: 1.6,
          color: isDark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.28)",
        }}
      >
        {mode === "register" && "By creating an account, you agree to our "}
        <a
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: isDark ? "rgba(96,165,250,0.65)" : BLUE2,
            textDecoration: "none",
            borderBottom: `1px solid currentColor`,
            opacity: 0.9,
          }}
        >
          Terms
        </a>
        <span style={{ opacity: 0.5 }}>{mode === "register" ? " and " : " · "}</span>
        <a
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: isDark ? "rgba(96,165,250,0.65)" : BLUE2,
            textDecoration: "none",
            borderBottom: `1px solid currentColor`,
            opacity: 0.9,
          }}
        >
          Privacy Policy
        </a>
        {mode === "register" && "."}
      </p>

      {isNativePlatform() && (
        <div style={{ marginTop: 14, textAlign: "center" }}>
          <button
            onClick={() => {
              refreshDebug();
              setShowDebug((v) => !v);
            }}
            style={{
              fontSize: 11,
              padding: "4px 12px",
              borderRadius: 7,
              border: `1px solid ${isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)"}`,
              background: "transparent",
              color: isDark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.28)",
              cursor: "pointer",
            }}
          >
            {showDebug ? "Hide debug" : "Show debug"}
          </button>
        </div>
      )}
    </div>
  );
}
