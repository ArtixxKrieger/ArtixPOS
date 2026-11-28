import { cn } from "@/lib/utils";
import { Users } from "lucide-react";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function TabSwitcher({ ctl }: { ctl: TimeClockController }) {
  const { tab, setTab, canSeeTeam, teamOtCount } = ctl;

  return (
    canSeeTeam && (
      <div className="flex gap-1 p-1 bg-secondary/40 rounded-2xl border border-border/30">
        {(["me", "team"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 text-sm font-semibold py-2 rounded-xl transition-all",
              tab === t
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t === "team" && <Users className="h-3.5 w-3.5" />}
            {t === "me" ? "My Hours" : "Team"}
            {t === "team" && teamOtCount > 0 && (
              <span className="ml-0.5 inline-flex items-center justify-center h-4 min-w-[1rem] px-1 rounded-full bg-orange-500 text-white text-[10px] font-bold leading-none">
                {teamOtCount}
              </span>
            )}
          </button>
        ))}
      </div>
    )
  );
}
