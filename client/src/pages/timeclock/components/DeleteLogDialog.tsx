import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertTriangle } from "lucide-react";
import { fmtDate, fmtTime } from "../utils";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function DeleteLogDialog({ ctl }: { ctl: TimeClockController }) {
  const { deletingLog, setDeletingLog, deleteLogMutation } = ctl;

  return (
    <Dialog
      open={!!deletingLog}
      onOpenChange={(open) => {
        if (!open) setDeletingLog(null);
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-4 w-4" /> Delete Time Entry?
          </DialogTitle>
        </DialogHeader>
        {deletingLog && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This will permanently remove the entry for{" "}
              <span className="font-semibold text-foreground">
                {fmtDate(deletingLog.clockIn)} {fmtTime(deletingLog.clockIn)}
                {deletingLog.clockOut ? ` → ${fmtTime(deletingLog.clockOut)}` : " (active)"}
              </span>
              .
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 rounded-xl"
                onClick={() => setDeletingLog(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                className="flex-1 rounded-xl"
                onClick={() => deleteLogMutation.mutate(deletingLog.id)}
                disabled={deleteLogMutation.isPending}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
