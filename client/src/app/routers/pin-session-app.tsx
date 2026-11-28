import { Suspense, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { LogOut, ShoppingCart } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useSettings } from "@/hooks/use-settings";
import { POS, TimeClockPage } from "@/lib/lazy-pages";
import { pageFallback } from "../constants";

export function PinSessionApp() {
  const { user } = useAuth();
  const { data: settings } = useSettings();
  const [location, setLocation] = useLocation();
  const [clockingOut, setClockingOut] = useState(false);
  const storeName = (settings as any)?.storeName ?? "ArtixPOS";

  const isEmployeeOnly = user?.role === "staff";

  useEffect(() => {
    const target = isEmployeeOnly ? "/timeclock" : "/pos";
    if (location !== target) setLocation(target);
  }, [location, setLocation, isEmployeeOnly]);

  async function handleClockOut() {
    setClockingOut(true);
    try {
      await apiRequest("POST", "/api/staff-pin/clockout");
    } catch {}
    await queryClient.cancelQueries();
    queryClient.removeQueries({ predicate: (q) => (q.queryKey[0] as string) !== "auth-me" });
    await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
    setLocation("/staff-clock-in");
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/50 bg-background shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shadow-sm">
            <ShoppingCart className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="text-sm font-bold text-foreground">{storeName}</span>
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[11px] font-bold shrink-0">
                {(user.name ?? "?")[0].toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground leading-tight">{user.name}</p>
                <p className="text-[10px] text-muted-foreground capitalize leading-tight">
                  {user.role === "staff" ? "Employee" : user.role}
                </p>
              </div>
            </div>
          )}
          {!isEmployeeOnly && (
            <button
              onClick={handleClockOut}
              disabled={clockingOut}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 transition-all duration-150 disabled:opacity-50"
            >
              <LogOut className="w-3 h-3" />
              {clockingOut ? "Clocking out…" : "Clock Out"}
            </button>
          )}
        </div>
      </div>
      <div
        className={
          isEmployeeOnly ? "flex-1 min-h-0 overflow-auto" : "flex-1 min-h-0 overflow-hidden"
        }
      >
        <Suspense fallback={pageFallback}>{isEmployeeOnly ? <TimeClockPage /> : <POS />}</Suspense>
      </div>
    </div>
  );
}
