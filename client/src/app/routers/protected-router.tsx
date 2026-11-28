import { Suspense, useEffect, useRef, useState } from "react";
import { Redirect, useLocation } from "wouter";
import { queryClient, apiRequest, setNativeToken } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { clearSettingsPrewarm } from "@/hooks/use-settings";
import { prefetchBootstrapData, clearPrefetchCache } from "@/lib/prefetch";
import { initUserSession, clearAllCache } from "@/lib/offline-db";
import { initRevenueCat } from "@/lib/revenuecat";
import { KitchenDisplayPage } from "@/lib/lazy-pages";
import StaffPinLogin from "@/pages/staff-pin-login";
import { LoadingScreen } from "../loading-screen";
import { useAuthTracer } from "../use-auth-tracer";
import { INVITE_STORAGE_KEY, OAUTH_FLOW_KEY, pageFallback } from "../constants";
import { AppRouter } from "./app-router";
import { PinSessionApp } from "./pin-session-app";

export function ProtectedRouter() {
  const { isAuthenticated, isLoading, isFetching, isPlaceholderData, user } = useAuth();
  const [location] = useLocation();
  useAuthTracer();
  const [redeemingInvite, setRedeemingInvite] = useState(false);

  const prevUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    function handleSessionExpired() {
      // Guard: if we already have no authenticated user in the cache, there is
      // nothing to expire — skip the invalidation to avoid a spurious refetch
      // that could race with a fresh login.
      const cached = queryClient.getQueryData(["auth-me"]);
      if (!cached) return;
      queryClient.invalidateQueries({ queryKey: ["auth-me"] });
    }
    window.addEventListener("auth:session-expired", handleSessionExpired);
    return () => window.removeEventListener("auth:session-expired", handleSessionExpired);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    if (prevUserIdRef.current !== null && prevUserIdRef.current !== user.id) {
      queryClient.cancelQueries();
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== "auth-me" });
      clearPrefetchCache();
    }
    prevUserIdRef.current = user.id;

    initUserSession(user.id)
      .then(() => prefetchBootstrapData(user.id))
      .catch(() => {});
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    if (!isAuthenticated || !user?.tenantId) return;
    initRevenueCat(user.tenantId).catch((e) => console.warn("[revenuecat] init error:", e));
  }, [isAuthenticated, user?.tenantId]);

  useEffect(() => {
    // Only wipe caches once the unauthenticated state is CONFIRMED — i.e. the
    // real /api/auth/me network request has settled (isFetching is false) and
    // isn't just showing an empty placeholder while it's still in flight.
    // Without the isFetching/isPlaceholderData guard, a fresh login whose
    // post-login /api/auth/me prefetch didn't populate the localStorage
    // placeholder in time (e.g. a transient network hiccup) would render one
    // tick with isAuthenticated=false while the real check was still
    // pending — nuking the just-warmed IndexedDB/query cache and, if the
    // in-flight check happened to fail too, bouncing straight back to
    // /login right after a successful login.
    if (!isAuthenticated && !isLoading && !isFetching && !isPlaceholderData) {
      queryClient.cancelQueries({ predicate: (q) => q.queryKey[0] !== "auth-me" });
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== "auth-me" });
      clearAllCache().catch(() => {});
      clearPrefetchCache();
      clearSettingsPrewarm().catch(() => {});
      prevUserIdRef.current = null;
    }
  }, [isAuthenticated, isLoading, isFetching, isPlaceholderData]);

  useEffect(() => {
    if (!isAuthenticated || isLoading) return;

    sessionStorage.removeItem(OAUTH_FLOW_KEY);

    const pendingInvite = localStorage.getItem(INVITE_STORAGE_KEY);
    if (!pendingInvite) return;

    setRedeemingInvite(true);
    localStorage.removeItem(INVITE_STORAGE_KEY);
    apiRequest("POST", "/api/admin/invite/redeem", { token: pendingInvite })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (data.ok) {
          if (data.token) {
            setNativeToken(data.token);
          }
          await apiRequest("PUT", "/api/settings", { onboardingComplete: 1 }).catch(() => {});
          await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
          await queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
        } else {
          sessionStorage.setItem(
            "invite_error",
            data.message || "This invite link is invalid or has already been used.",
          );
        }
      })
      .catch(() => {
        sessionStorage.setItem("invite_error", "Could not connect. Please try again.");
      })
      .finally(() => setRedeemingInvite(false));
  }, [isAuthenticated, isLoading]);

  if (redeemingInvite) {
    return <LoadingScreen message="Joining your team…" />;
  }

  if (isLoading || (!isAuthenticated && isFetching)) return null;

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (location === "/kitchen-display") {
    return (
      <Suspense fallback={pageFallback}>
        <KitchenDisplayPage />
      </Suspense>
    );
  }

  if (location === "/staff-clock-in") {
    return <StaffPinLogin />;
  }

  if (user?.pinSession && user?.role !== "owner") {
    return <PinSessionApp />;
  }

  return <AppRouter />;
}
