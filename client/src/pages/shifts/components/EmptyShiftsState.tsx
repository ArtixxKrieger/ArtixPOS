import { AlertCircle } from "lucide-react";
import type { ShiftsController } from "../hooks/use-shifts-controller";

export function EmptyShiftsState({ ctl }: { ctl: ShiftsController }) {
  const { shifts, openShift } = ctl;

  return (
    shifts.length === 0 &&
    !openShift && (
      <div className="glass-card rounded-2xl py-12 text-center flex flex-col items-center gap-3 text-muted-foreground/50">
        <AlertCircle className="h-10 w-10" strokeWidth={1.2} />
        <p className="text-sm font-medium">No shift history yet</p>
      </div>
    )
  );
}
