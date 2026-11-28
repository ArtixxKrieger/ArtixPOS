import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export function _ts() {
  return new Date().toISOString().slice(11, 23);
}

export function useAuthTracer() {
  const { isAuthenticated, isLoading, isFetching, isPlaceholderData } = useAuth() as any;
  const [location] = useLocation();
  const prev = useRef({ isAuthenticated, isLoading, isFetching, isPlaceholderData, location });
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      console.log(
        `[tracer ${_ts()}] MOUNT auth=${isAuthenticated} loading=${isLoading} fetching=${isFetching} placeholder=${isPlaceholderData} route=${location}`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const p = prev.current;
    const parts: string[] = [];
    if (p.isAuthenticated !== isAuthenticated)
      parts.push(`auth ${p.isAuthenticated}→${isAuthenticated}`);
    if (p.isLoading !== isLoading) parts.push(`loading ${p.isLoading}→${isLoading}`);
    if (p.isFetching !== isFetching) parts.push(`fetching ${p.isFetching}→${isFetching}`);
    if (p.isPlaceholderData !== isPlaceholderData)
      parts.push(`placeholder ${p.isPlaceholderData}→${isPlaceholderData}`);
    if (p.location !== location) parts.push(`route "${p.location}"→"${location}"`);
    if (parts.length) console.log(`[tracer ${_ts()}] ${parts.join(" | ")}`);
    prev.current = { isAuthenticated, isLoading, isFetching, isPlaceholderData, location };
  });
}
