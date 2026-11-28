import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  type Branch,
  useSeedBranch,
  type BranchSeedTemplate,
  fetchBranchSeedTemplate,
} from "@/hooks/use-admin";
import { Sparkles as SparklesIcon } from "lucide-react";
import { useState, useEffect } from "react";

export function BranchSeedDialog({
  branch,
  open,
  onClose,
}: {
  branch: Branch | null;
  open: boolean;
  onClose: () => void;
}) {
  const seedBranch = useSeedBranch();
  const [template, setTemplate] = useState<BranchSeedTemplate | null>(null);
  const [_loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !branch) {
      setTemplate(null);
      return;
    }
    setLoading(true);
    fetchBranchSeedTemplate(branch.id)
      .then(setTemplate)
      .catch(() => setTemplate({ available: false }))
      .finally(() => setLoading(false));
  }, [open, branch]);

  async function handleSeed() {
    if (!branch) return;
    try {
      const result = await seedBranch.mutateAsync({ branchId: branch.id });
      onClose();
    } catch (err: any) {}
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set up catalog</DialogTitle>
        </DialogHeader>
        {!template?.available ? (
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              No starter template available for this business type.
            </p>
            <DialogFooter>
              <Button onClick={onClose} variant="ghost">
                Close
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20 p-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white shrink-0">
                <SparklesIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-sm" data-testid="text-seed-template-label-existing">
                  {template.label}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400">
                    {template.itemCount} items
                  </span>
                  {(template.tableCount ?? 0) > 0 && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      {template.tableCount} tables
                    </span>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={seedBranch.isPending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSeed}
                disabled={seedBranch.isPending}
                data-testid="button-confirm-seed-existing"
              >
                {seedBranch.isPending ? (
                  "Adding…"
                ) : (
                  <>
                    <SparklesIcon className="h-4 w-4 mr-2" />
                    Add catalog
                  </>
                )}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
