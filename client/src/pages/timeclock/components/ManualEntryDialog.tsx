import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function ManualEntryDialog({ ctl }: { ctl: TimeClockController }) {
  const {
    showManualEntry,
    setShowManualEntry,
    manualForm,
    setManualForm,
    manualEntryMutation,
    submitManualEntry,
    teamByUser,
  } = ctl;

  return (
    <Dialog
      open={showManualEntry}
      onOpenChange={(open) => {
        if (!open) setShowManualEntry(false);
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Manual Time Entry
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Employee</Label>
            <Select
              value={manualForm.userId}
              onValueChange={(v) => setManualForm((f) => ({ ...f, userId: v }))}
            >
              <SelectTrigger className="rounded-xl text-sm">
                <SelectValue placeholder="Select employee…" />
              </SelectTrigger>
              <SelectContent>
                {teamByUser.map((m) => (
                  <SelectItem key={m.userId} value={m.userId}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Clock In</Label>
            <Input
              type="datetime-local"
              value={manualForm.clockIn}
              onChange={(e) => setManualForm((f) => ({ ...f, clockIn: e.target.value }))}
              className="rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              Clock Out <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              type="datetime-local"
              value={manualForm.clockOut}
              onChange={(e) => setManualForm((f) => ({ ...f, clockOut: e.target.value }))}
              className="rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Break (minutes)</Label>
            <Input
              type="number"
              min={0}
              value={manualForm.breakMinutes}
              onChange={(e) =>
                setManualForm((f) => ({ ...f, breakMinutes: Number(e.target.value) }))
              }
              className="rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Notes</Label>
            <Textarea
              rows={2}
              value={manualForm.notes}
              onChange={(e) => setManualForm((f) => ({ ...f, notes: e.target.value }))}
              className="resize-none rounded-xl text-sm"
              placeholder="Reason for manual entry (optional)"
            />
          </div>
          <Button
            className="w-full rounded-xl"
            onClick={submitManualEntry}
            disabled={manualEntryMutation.isPending || !manualForm.userId || !manualForm.clockIn}
          >
            Add Entry
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
