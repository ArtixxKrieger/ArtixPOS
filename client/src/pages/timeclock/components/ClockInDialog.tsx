import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { LogIn } from "lucide-react";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function ClockInDialog({ ctl }: { ctl: TimeClockController }) {
  const { showClockIn, setShowClockIn, clockInNotes, setClockInNotes, clockInMutation } = ctl;

  return (
    <Dialog open={showClockIn} onOpenChange={setShowClockIn}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LogIn className="h-5 w-5 text-primary" /> Clock In
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          <Textarea
            placeholder="Add a note for this shift (optional)..."
            value={clockInNotes}
            onChange={(e) => setClockInNotes(e.target.value)}
            className="resize-none rounded-xl text-sm"
            rows={3}
          />
          <Button
            className="w-full rounded-xl"
            onClick={() => clockInMutation.mutate(clockInNotes)}
            disabled={clockInMutation.isPending}
          >
            <LogIn className="h-4 w-4 mr-2" /> Clock In Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
