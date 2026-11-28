import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/use-auth";
import { getDebugLogs, type DebugEntry } from "@/lib/debug-log";
import { setNativeToken, queryClient, nativeFetch } from "@/lib/queryClient";
import { prefetchCriticalData } from "@/lib/prefetch";
import { cacheSettingsForBoot, signalPostLoginNav } from "@/hooks/use-settings";
import { API_BASE, isNativePlatform, nativeGoogleSignIn } from "../native-auth";
import { INVITE_STORAGE_KEY, OAUTH_FLOW_KEY, POS_DEMO, type AuthMode } from "../constants";
import { useScrollReveal } from "./use-scroll-reveal";
import { useCardTilt } from "./use-card-tilt";
import { useLandingAnimations } from "./use-landing-animations";

export function useLoginController() {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading, isPlaceholderData } = useAuth();
  const [, setLocation] = useLocation();
  const { canInstall, install } = usePwaInstall();
  const [nativeError, setNativeError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [debugEntries, setDebugEntries] = useState<DebugEntry[]>(() => getDebugLogs());
  const refreshDebug = () => setDebugEntries(getDebugLogs());
  const [googleClientId, setGoogleClientId] = useState<string | null>(
    (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) || null,
  );

  const [showLoginPanel, setShowLoginPanel] = useState(false);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [retryCountdown, setRetryCountdown] = useState<number | null>(null);

  const REMEMBER_ME_KEY = "artixpos_saved_credentials";
  useEffect(() => {
    try {
      const raw = localStorage.getItem(REMEMBER_ME_KEY);
      if (!raw) return;
      const parsed = JSON.parse(decodeURIComponent(atob(raw)));
      const email = typeof parsed?.email === "string" ? parsed.email.slice(0, 320) : "";
      const password = typeof parsed?.password === "string" ? parsed.password.slice(0, 1024) : "";
      if (email) setFormEmail(email);
      if (password) setFormPassword(password);
      setRememberMe(true);
    } catch {
      try {
        localStorage.removeItem(REMEMBER_ME_KEY);
      } catch {}
    }
  }, []);

  const LAST_LOGIN_METHOD_KEY = "artixpos_last_login_method";
  const [lastLoginMethod, setLastLoginMethod] = useState<"google" | "email" | null>(null);
  useEffect(() => {
    const saved = localStorage.getItem(LAST_LOGIN_METHOD_KEY) as "google" | "email" | null;
    if (saved === "google" || saved === "email") setLastLoginMethod(saved);
  }, []);

  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);

  const featTrackRef = useRef<HTMLDivElement>(null);
  const featHoveredRef = useRef(false);
  const featDraggingRef = useRef(false);
  const featPosRef = useRef(0);
  const featVelRef = useRef(0.55);
  const featLastXRef = useRef(0);

  useEffect(() => {
    const el = featTrackRef.current;
    if (!el) return;
    const BASE = 0.55;
    const FRICTION = 0.88;
    const EASE = 0.055;
    let raf: number;

    const tick = () => {
      if (!featDraggingRef.current) {
        const target = featHoveredRef.current ? 0 : BASE;
        const diff = target - featVelRef.current;
        if (Math.abs(featVelRef.current) > Math.abs(target) + 0.1) {
          featVelRef.current *= FRICTION;
          if (target > 0 && featVelRef.current < 0) featVelRef.current = 0;
        } else {
          featVelRef.current += diff * EASE;
        }
        const halfW = el.scrollWidth / 2;
        if (halfW > 0) {
          featPosRef.current =
            (((featPosRef.current + featVelRef.current) % halfW) + halfW) % halfW;
          el.style.transform = `translateX(${-featPosRef.current}px)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const statsRef = useRef<HTMLDivElement>(null);
  const [, setStatsVisible] = useState(false);
  const lpScrollRef = useRef<HTMLDivElement>(null);
  const mockSectionRef = useRef<HTMLDivElement>(null);
  const [mockVisible, setMockVisible] = useState(false);
  const [activeMockTab, setActiveMockTab] = useState("Dashboard");
  const [posCart, setPosCart] = useState<
    Array<{ e: string; name: string; price: number; qty: number }>
  >([]);
  const [posHighlight, setPosHighlight] = useState(-1);
  const [posCharging, setPosCharging] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = {
      htmlOverflow: html.style.overflow,
      htmlHeight: html.style.height,
      bodyOverflow: body.style.overflow,
      bodyHeight: body.style.height,
    };
    const unlock = () => {
      html.style.setProperty("overflow", "auto", "important");
      html.style.setProperty("height", "auto", "important");
      body.style.setProperty("overflow", "auto", "important");
      body.style.setProperty("height", "auto", "important");
    };
    unlock();
    const raf = requestAnimationFrame(unlock);
    return () => {
      cancelAnimationFrame(raf);
      html.style.overflow = prev.htmlOverflow;
      html.style.height = prev.htmlHeight;
      body.style.overflow = prev.bodyOverflow;
      body.style.height = prev.bodyHeight;
    };
  }, []);

  useEffect(() => {
    const body = document.body;
    if (showLoginPanel) {
      body.style.setProperty("overflow", "hidden", "important");
    } else {
      body.style.setProperty("overflow", "auto", "important");
    }
  }, [showLoginPanel]);

  const dashWrapRef = useRef<HTMLDivElement>(null);

  useScrollReveal();
  useCardTilt();
  useLandingAnimations(lpScrollRef, dashWrapRef);

  useEffect(() => {
    if (!statsRef.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setStatsVisible(true);
      },
      { threshold: 0.4 },
    );
    io.observe(statsRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!mockSectionRef.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setMockVisible(true);
      },
      { threshold: 0.1 },
    );
    io.observe(mockSectionRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (activeMockTab !== "POS") {
      setPosCart([]);
      setPosCharging(false);
      setPosHighlight(-1);
      return;
    }
    let step = 0;
    setPosCart([]);
    setPosCharging(false);
    const run = () => {
      if (step < POS_DEMO.length) {
        const p = POS_DEMO[step];
        setPosHighlight((step % 3) + (step >= 3 ? 0 : 0));
        const prodIdx = [0, 1, 0, 3, 2][step] ?? step;
        setPosHighlight(prodIdx);
        setPosCart((prev) => {
          const idx = prev.findIndex((i) => i.name === p.name);
          if (idx >= 0) return prev.map((i, ei) => (ei === idx ? { ...i, qty: i.qty + 1 } : i));
          return [...prev, { ...p, qty: 1 }];
        });
        setTimeout(() => setPosHighlight(-1), 380);
        step++;
      } else {
        setPosCharging(true);
        setTimeout(() => {
          setPosCart([]);
          setPosCharging(false);
          step = 0;
        }, 2200);
      }
    };
    const t = setInterval(run, 1700);
    return () => clearInterval(t);
  }, [activeMockTab]);

  const oauthPollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(
    () => () => {
      if (oauthPollTimerRef.current !== null) clearInterval(oauthPollTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (isLoading) return;
    const params = new URLSearchParams(window.location.search);
    const inviteToken = params.get("invite");
    if (!inviteToken) return;
    localStorage.setItem(INVITE_STORAGE_KEY, inviteToken);
    if (isAuthenticated) {
      (async () => {
        try {
          const { performLogout } = await import("@/lib/queryClient");
          await performLogout();
        } catch {}
        const { clearNativeToken } = await import("@/lib/queryClient");
        clearNativeToken();
        queryClient.setQueryData(["auth-me"], null);
        queryClient.clear();
        window.history.replaceState({}, "", "/login");
      })();
    }
  }, [isLoading, isAuthenticated]);

  useEffect(() => {
    if (isLoading || isPlaceholderData) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get("logout") === "1") return;

    if (isAuthenticated) {
      setLocation("/");
    }
  }, [isAuthenticated, isLoading, isPlaceholderData, setLocation]);

  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "light") return false;
    if (stored === "dark") return true;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      const stored = localStorage.getItem("theme");
      if (stored === "light") setIsDark(false);
      else if (stored === "dark") setIsDark(true);
      else setIsDark(mq.matches);
    };
    window.addEventListener("storage", handler);
    mq.addEventListener("change", handler);
    return () => {
      window.removeEventListener("storage", handler);
      mq.removeEventListener("change", handler);
    };
  }, []);
  useEffect(() => {
    const handler = () => setDebugEntries(getDebugLogs());
    window.addEventListener("artixpos-debug-update", handler);
    return () => window.removeEventListener("artixpos-debug-update", handler);
  }, []);
  useEffect(() => {
    if (googleClientId) return;
    nativeFetch("/api/auth/config")
      .then((r) => r.json())
      .then((cfg: { googleClientId?: string | null }) => {
        if (cfg.googleClientId) setGoogleClientId(cfg.googleClientId);
      })
      .catch(() => {});
  }, [googleClientId]);

  const urlParams = new URLSearchParams(window.location.search);
  const error = urlParams.get("error");
  const detail = urlParams.get("detail");
  const reason = urlParams.get("reason");
  const hasPendingInvite = !!localStorage.getItem(INVITE_STORAGE_KEY) || !!urlParams.get("invite");

  function decodeTokenUser(token: string) {
    try {
      const part = token.split(".")[1];
      if (!part) return null;
      const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
      if (!payload?.id) return null;
      if (payload.exp && payload.exp * 1000 < Date.now()) return null;
      return {
        id: payload.id,
        name: payload.name ?? null,
        email: payload.email ?? null,
        avatar: payload.avatar ?? null,
        provider: payload.provider ?? "google",
        tenantId: payload.tenantId ?? null,
        role: payload.role ?? "owner",
        activeBranchId: payload.activeBranchId ?? null,
        activeBranch: null,
      };
    } catch {
      return null;
    }
  }

  async function handleNativeGoogleSignIn() {
    setNativeError(null);
    setSigningIn(true);
    sessionStorage.setItem(OAUTH_FLOW_KEY, "1");
    try {
      const token = await nativeGoogleSignIn();
      await queryClient.cancelQueries();
      setNativeToken(token);
      localStorage.setItem(LAST_LOGIN_METHOD_KEY, "google");
      const userFromToken = decodeTokenUser(token);
      if (userFromToken) queryClient.setQueryData(["auth-me"], userFromToken);
      else await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== "auth-me" });
    } catch (err: unknown) {
      const msg: string = (err as Error)?.message ?? String(err);
      const isUserCancel =
        msg.toLowerCase().includes("cancel") ||
        msg.toLowerCase().includes("dismissed") ||
        msg.toLowerCase().includes("12501");
      sessionStorage.removeItem(OAUTH_FLOW_KEY);
      if (!isUserCancel)
        setNativeError(msg.length < 120 ? msg : "Sign-in failed — tap 'Show debug' for details.");
    } finally {
      setSigningIn(false);
    }
  }

  useEffect(() => {
    function handleOAuthMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "google-auth-ok") {
        localStorage.setItem(LAST_LOGIN_METHOD_KEY, "google");
        queryClient.invalidateQueries({ queryKey: ["auth-me"] });
        setSigningIn(false);
      } else if (data.type === "google-auth-error") {
        setSigningIn(false);
        sessionStorage.removeItem(OAUTH_FLOW_KEY);
        setNativeError(
          data.error === "google_not_configured"
            ? "Google sign-in is not configured."
            : data.error
              ? `Sign-in failed: ${data.error}`
              : "Google sign-in failed. Please try again.",
        );
      }
    }
    window.addEventListener("message", handleOAuthMessage);
    return () => window.removeEventListener("message", handleOAuthMessage);
  }, []);

  function handleGoogleClick() {
    if (isNativePlatform()) {
      handleNativeGoogleSignIn();
      return;
    }
    localStorage.setItem(LAST_LOGIN_METHOD_KEY, "google");
    sessionStorage.setItem(OAUTH_FLOW_KEY, "1");
    window.location.href = `${API_BASE}/auth/google`;
  }

  useEffect(() => {
    const urlError = new URLSearchParams(window.location.search).get("error");
    if (urlError !== "server_unavailable") return;
    setRetryCountdown(5);
    let count = 5;
    const id = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        clearInterval(id);
        setRetryCountdown(null);
        handleGoogleClick();
      } else {
        setRetryCountdown(count);
      }
    }, 1000);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormLoading(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body: Record<string, string | boolean> = { email: formEmail, password: formPassword };
      if (mode === "register") body.name = formName;
      if (mode === "signin") body.rememberMe = rememberMe;
      const res = await nativeFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      let data: any;
      try {
        data = await res.json();
      } catch {
        setFormError(
          res.status >= 500
            ? "Server error. Please try again in a moment."
            : "Network error. Please try again.",
        );
        return;
      }
      if (!res.ok) {
        setFormError(data.message ?? "Something went wrong.");
        return;
      }
      const authUser = data.user ?? null;
      if (authUser) {
        if (mode === "signin") {
          if (rememberMe) {
            try {
              localStorage.setItem(
                REMEMBER_ME_KEY,
                btoa(
                  encodeURIComponent(JSON.stringify({ email: formEmail, password: formPassword })),
                ),
              );
            } catch {}
          } else {
            try {
              localStorage.removeItem(REMEMBER_ME_KEY);
            } catch {}
          }
          localStorage.setItem(LAST_LOGIN_METHOD_KEY, "email");
        }

        if (data.token) setNativeToken(data.token);

        localStorage.setItem("artixpos_auth_me_v1", JSON.stringify(authUser));
        try {
          await Promise.allSettled([
            nativeFetch("/api/auth/me")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                const fullUser = d?.user ?? null;
                if (fullUser) localStorage.setItem("artixpos_auth_me_v1", JSON.stringify(fullUser));
              })
              .catch(() => {}),
            prefetchCriticalData(),
          ]);
        } catch {}

        const settingsSnapshot = queryClient.getQueryData<unknown>(["/api/settings"]);
        if (settingsSnapshot) cacheSettingsForBoot(settingsSnapshot);

        const alreadyOnboarded = localStorage.getItem(`artix-onboarded-${authUser.id}`) === "1";
        const needsOnboarding = !alreadyOnboarded && !authUser.tenantId;
        signalPostLoginNav();
        window.location.replace(needsOnboarding ? "/onboarding" : "/");
      }
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setFormLoading(false);
    }
  }

  function switchMode(next: AuthMode) {
    setMode(next);
    setFormError(null);
    setFormName("");
    setFormEmail("");
    setFormPassword("");
  }

  async function handleForgotSubmit(e: FormEvent) {
    e.preventDefault();
    setForgotError(null);
    setForgotLoading(true);
    try {
      const res = await nativeFetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 503 || data.code === "DB_UNAVAILABLE") {
          setForgotError("The server is temporarily busy. Please wait a moment and try again.");
        } else {
          setForgotError(data.message ?? "Something went wrong.");
        }
        return;
      }
      setForgotSuccess(true);
    } catch {
      setForgotError("Network error. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  }

  function openForgot() {
    setShowForgot(true);
    setForgotEmail(formEmail);
    setForgotSuccess(false);
    setForgotError(null);
  }
  function closeForgot() {
    setShowForgot(false);
    setForgotSuccess(false);
    setForgotError(null);
    setForgotEmail("");
  }
  function openPanel(m: AuthMode = "signin") {
    setMode(m);
    setFormError(null);
    setShowLoginPanel(true);
  }

  const inputBase: React.CSSProperties = {
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    fontSize: 14,
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    background: isDark ? "rgba(255,255,255,0.05)" : "#ffffff",
    border: `1.5px solid ${isDark ? "rgba(59,130,246,0.15)" : "rgba(0,0,0,0.10)"}`,
    color: isDark ? "rgba(255,255,255,0.92)" : "#1a1a1a",
    boxSizing: "border-box",
    fontFamily: "inherit",
  };

  return {
    isLoading,
    signingIn,
    isDark,
    authCard: {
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
    },
    landing: {
      t,
      canInstall,
      install,
      openPanel,
      lpScrollRef,
      dashWrapRef,
      statsRef,
      mockSectionRef,
      featTrackRef,
      featHoveredRef,
      featDraggingRef,
      featLastXRef,
      featPosRef,
      featVelRef,
      mockVisible,
      activeMockTab,
      setActiveMockTab,
      showLoginPanel,
      setShowLoginPanel,
      posCart,
      posHighlight,
      posCharging,
    },
    forgot: {
      showForgot,
      closeForgot,
      handleForgotSubmit,
      inputBase,
      forgotEmail,
      setForgotEmail,
      forgotError,
      forgotLoading,
      forgotSuccess,
    },
    debug: {
      showDebug,
      debugEntries,
      refreshDebug,
      setDebugEntries,
    },
  };
}
