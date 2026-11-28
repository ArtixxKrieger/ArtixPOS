import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { type Branch, useResetBranch } from "@/hooks/use-admin";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { BUSINESS_SUBTYPES, TEMPLATE_GROUPS } from "../constants";

export function BranchResetDialog({
  branch,
  open,
  onClose,
}: {
  branch: Branch | null;
  open: boolean;
  onClose: () => void;
}) {
  const resetBranch = useResetBranch();
  const [confirmText, setConfirmText] = useState("");
  const [reseed, setReseed] = useState(true);
  const [templateKey, setTemplateKey] = useState("");

  useEffect(() => {
    if (!open) {
      setConfirmText("");
      setReseed(true);
      setTemplateKey("");
    }
  }, [open]);

  const expected = branch?.name ?? "";
  const canReset = !!branch && confirmText.trim() === expected.trim() && expected.length > 0;

  async function handleReset() {
    if (!branch || !canReset) return;
    try {
      const result = await resetBranch.mutateAsync({
        branchId: branch.id,
        reseed,
        templateKey: reseed && templateKey ? templateKey : undefined,
      });
      onClose();
    } catch (err: any) {}
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset Branch</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-1">
          <div className="flex items-start gap-3 rounded-2xl bg-rose-500/5 border border-rose-500/20 p-4">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center text-white shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-sm">This will wipe the catalog</p>
              <p className="text-xs text-muted-foreground mt-1">
                Every product and table on{" "}
                <span className="font-semibold text-foreground">{branch?.name}</span> will be
                permanently deleted. Sales history is kept.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-secondary/40 border border-border/30 p-3 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <p className="text-sm font-semibold">Re-seed after reset</p>
                <p className="text-xs text-muted-foreground">
                  Repopulate with a fresh starter catalog.
                </p>
              </div>
              <Switch
                data-testid="switch-reset-reseed"
                checked={reseed}
                onCheckedChange={setReseed}
              />
            </div>
            {reseed && (
              <Select
                value={templateKey || "auto"}
                onValueChange={(v) => setTemplateKey(v === "auto" ? "" : v)}
              >
                <SelectTrigger data-testid="select-reset-template" className="bg-background">
                  <SelectValue placeholder="Match this branch's business type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto — match branch type</SelectItem>
                  {TEMPLATE_GROUPS.map((group) => (
                    <SelectGroup key={group.type}>
                      <SelectLabel className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {group.label}
                      </SelectLabel>
                      {(BUSINESS_SUBTYPES[group.type] ?? []).map((opt) => (
                        <SelectItem
                          key={opt.value}
                          value={opt.value}
                          data-testid={`option-reset-template-${opt.value}`}
                        >
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground">
              Type <span className="font-mono text-foreground">{expected}</span> to confirm
            </label>
            <Input
              data-testid="input-reset-confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={expected}
              autoComplete="off"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose} disabled={resetBranch.isPending}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleReset}
            disabled={!canReset || resetBranch.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            data-testid="button-confirm-reset"
          >
            {resetBranch.isPending ? (
              "Resetting…"
            ) : (
              <>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset branch
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
