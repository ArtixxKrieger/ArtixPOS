import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { LogOut } from "lucide-react";
import { OT_THRESHOLD_MINS } from "../constants";
import { fmtMs } from "../utils";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function ClockOutDialog({ ctl }: { ctl: TimeClockController }) {
  const {
    showClockOut,
    setShowClockOut,
    clockOutNotes,
    setClockOutNotes,
    activeLog,
    clockOutMutation,
    netElapsedMs,
  } = ctl;

  return (
    <Dialog open={showClockOut} onOpenChange={setShowClockOut}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LogOut className="h-5 w-5 text-destructive" /> Clock Out
          </DialogTitle>
        </DialogHeader>
        {activeLog && (
          <div className="bg-secondary/40 rounded-xl p-3 text-sm space-y-1 mb-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Net time</span>
              <span className="font-bold">{fmtMs(netElapsedMs)}</span>
            </div>
            {(activeLog.breakMinutes ?? 0) > 0 && (
              <div className="flex justify-between text-amber-600 dark:text-amber-400">
                <span>Break taken</span>
                <span className="font-semibold">{activeLog.breakMinutes}m</span>
              </div>
            )}
            {netElapsedMs > OT_THRESHOLD_MINS * 60000 && (
              <div className="flex justify-between text-orange-500 font-bold">
                <span>Overtime</span>
                <span>+{fmtMs(netElapsedMs - OT_THRESHOLD_MINS * 60000)}</span>
              </div>
            )}
          </div>
        )}
        <div className="space-y-3">
          <Textarea
            placeholder="End-of-shift notes (optional)..."
            value={clockOutNotes}
            onChange={(e) => setClockOutNotes(e.target.value)}
            className="resize-none rounded-xl text-sm"
            rows={3}
          />
          <Button
            variant="destructive"
            className="w-full rounded-xl"
            onClick={() => clockOutMutation.mutate(clockOutNotes)}
            disabled={clockOutMutation.isPending}
          >
            <LogOut className="h-4 w-4 mr-2" /> Confirm Clock Out
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
