import { Clock, Lock, Download } from "lucide-react";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function TimeClockHeader({ ctl }: { ctl: TimeClockController }) {
  const { isPinSession, lockScreenMutation, exportCSV } = ctl;

  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Clock className="h-6 w-6 text-primary" /> Time Clock
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Track shifts, breaks &amp; team hours
        </p>
      </div>
      <div className="flex items-center gap-2">
        {isPinSession ? (
          <button
            data-testid="button-lock-screen"
            onClick={() => lockScreenMutation.mutate()}
            disabled={lockScreenMutation.isPending}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-muted/60 hover:bg-muted text-muted-foreground border border-border/40 transition-colors disabled:opacity-50"
          >
            <Lock className="h-3.5 w-3.5" /> Lock Screen
          </button>
        ) : (
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-secondary/60 hover:bg-secondary border border-border/40 transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        )}
      </div>
    </div>
  );
}
