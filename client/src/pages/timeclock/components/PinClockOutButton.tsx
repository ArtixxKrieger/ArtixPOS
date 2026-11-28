import { KeyRound } from "lucide-react";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function PinClockOutButton({ ctl }: { ctl: TimeClockController }) {
  const { isManagerOrAbove, isPinSession, setLocation } = ctl;

  return (
    !isPinSession &&
    isManagerOrAbove && (
      <button
        data-testid="button-launch-kiosk-banner"
        onClick={() => setLocation("/staff-clock-in")}
        className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl bg-primary/10 hover:bg-primary/15 border border-primary/25 transition-colors text-left group"
      >
        <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 group-hover:bg-primary/30 transition-colors">
          <KeyRound className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground text-sm">Launch Staff Kiosk</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Employees tap their name and enter their PIN to clock in or out
          </p>
        </div>
        <div className="text-xs font-semibold text-primary shrink-0">Open →</div>
      </button>
    )
  );
}
