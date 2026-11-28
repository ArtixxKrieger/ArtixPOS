import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pencil } from "lucide-react";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function EditLogDialog({ ctl }: { ctl: TimeClockController }) {
  const { editingLog, setEditingLog, editForm, setEditForm, editLogMutation, submitEdit } = ctl;

  return (
    <Dialog
      open={!!editingLog}
      onOpenChange={(open) => {
        if (!open) setEditingLog(null);
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-4 w-4" /> Edit Time Entry
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Clock In</Label>
            <Input
              type="datetime-local"
              value={editForm.clockIn}
              onChange={(e) => setEditForm((f) => ({ ...f, clockIn: e.target.value }))}
              className="rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              Clock Out{" "}
              <span className="font-normal text-muted-foreground">
                (leave blank if still active)
              </span>
            </Label>
            <Input
              type="datetime-local"
              value={editForm.clockOut}
              onChange={(e) => setEditForm((f) => ({ ...f, clockOut: e.target.value }))}
              className="rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Break (minutes)</Label>
            <Input
              type="number"
              min={0}
              value={editForm.breakMinutes}
              onChange={(e) => setEditForm((f) => ({ ...f, breakMinutes: Number(e.target.value) }))}
              className="rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Clock-In Notes</Label>
            <Textarea
              rows={2}
              value={editForm.notes}
              onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))}
              className="resize-none rounded-xl text-sm"
              placeholder="Optional"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Clock-Out Notes</Label>
            <Textarea
              rows={2}
              value={editForm.clockOutNotes}
              onChange={(e) => setEditForm((f) => ({ ...f, clockOutNotes: e.target.value }))}
              className="resize-none rounded-xl text-sm"
              placeholder="Optional"
            />
          </div>
          <Button
            className="w-full rounded-xl"
            onClick={submitEdit}
            disabled={editLogMutation.isPending || !editForm.clockIn}
          >
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
