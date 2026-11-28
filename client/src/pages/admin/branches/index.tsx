import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  useBranches,
  useDeleteBranch,
  useSetMainBranch,
  useDuplicateBranch,
  type Branch,
} from "@/hooks/use-admin";
import { useAuth } from "@/hooks/use-auth";
import { useSubscription } from "@/hooks/use-subscription";
import { Plus, Building2, Lock, Crown } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { BranchCard } from "./components/BranchCard";
import { BranchComparisonChart } from "./components/BranchComparisonChart";
import { BranchDetailDrawer } from "./components/BranchDetailDrawer";
import { BranchFormDialog } from "./components/BranchFormDialog";
import { BranchResetDialog } from "./components/BranchResetDialog";
import { BranchSeedDialog } from "./components/BranchSeedDialog";

export default function Branches() {
  const { user } = useAuth();
  const { data: branches = [], isLoading: _isLoading } = useBranches();
  const deleteBranch = useDeleteBranch();
  const setMainBranch = useSetMainBranch();
  const duplicateBranch = useDuplicateBranch();
  const [formOpen, setFormOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | undefined>();
  const [deletingBranchId, setDeletingBranchId] = useState<number | null>(null);
  const [seedingBranch, setSeedingBranch] = useState<Branch | null>(null);
  const [resettingBranch, setResettingBranch] = useState<Branch | null>(null);
  const [detailBranch, setDetailBranch] = useState<Branch | null>(null);
  const [showUpgradeCard, setShowUpgradeCard] = useState(false);
  const isOwner = user?.role === "owner";
  const { isPro, isBusiness } = useSubscription();
  const [, setLocation] = useLocation();

  function handleAddBranch() {
    const atLimit = !isPro
      ? branches.length >= 1 // Free: 1 branch
      : !isBusiness
        ? branches.length >= 1 // Pro: 1 branch
        : branches.length >= 10; // Business: 10 branches
    if (atLimit) {
      setShowUpgradeCard(true);
    } else {
      setEditingBranch(undefined);
      setFormOpen(true);
    }
  }

  function handleEdit(branch: Branch) {
    setDetailBranch(null);
    setEditingBranch(branch);
    setFormOpen(true);
  }

  async function handleDelete() {
    if (!deletingBranchId) return;
    try {
      await deleteBranch.mutateAsync(deletingBranchId);
    } catch (err: any) {
    } finally {
      setDeletingBranchId(null);
    }
  }

  async function handleSetMain(id: number) {
    try {
      await setMainBranch.mutateAsync(id);
    } catch (err: any) {}
  }

  async function handleDuplicate(branch: Branch) {
    try {
      const newBranch = await duplicateBranch.mutateAsync(branch.id);
    } catch (err: any) {
      if (err?.message?.includes("BRANCH_LIMIT")) {
        setShowUpgradeCard(true);
      } else {
      }
    }
  }

  return (
    <div className="space-y-5 page-enter pb-6">
      <div className="flex justify-end">
        {isOwner && (
          <button
            data-testid="button-create-branch"
            onClick={handleAddBranch}
            className="flex items-center gap-2 h-9 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-md shadow-primary/20 hover:opacity-90 transition-opacity shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Branch</span>
            <span className="sm:hidden">Add</span>
          </button>
        )}
      </div>

      {/* Comparison chart (3+ branches) */}
      {branches.length >= 2 && <BranchComparisonChart branches={branches} />}

      {branches.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 flex flex-col items-center justify-center text-center">
          <div className="h-16 w-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4">
            <Building2 className="h-8 w-8 text-blue-500" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-foreground">No branches yet</p>
          <p className="text-sm text-muted-foreground mt-1 mb-5">
            Create your first location to start managing your stores
          </p>
          {isOwner && (
            <button
              onClick={handleAddBranch}
              className="flex items-center gap-2 h-9 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-md shadow-primary/20 hover:opacity-90 transition-opacity"
            >
              <Plus className="h-4 w-4" />
              Create your first branch
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => (
            <BranchCard
              key={branch.id}
              branch={branch}
              isOwner={isOwner}
              onViewDetail={() => setDetailBranch(branch)}
              onEdit={() => handleEdit(branch)}
              onDelete={() => setDeletingBranchId(branch.id)}
              onSetMain={() => handleSetMain(branch.id)}
              onSeed={() => setSeedingBranch(branch)}
              onReset={() => setResettingBranch(branch)}
              onDuplicate={() => handleDuplicate(branch)}
            />
          ))}
        </div>
      )}

      {/* Pro upgrade dialog */}
      <Dialog open={showUpgradeCard} onOpenChange={setShowUpgradeCard}>
        <DialogContent className="max-w-sm">
          <div className="flex flex-col items-center text-center gap-4 py-2">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/25">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <div>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Crown className="h-4 w-4 text-amber-500" />
                <span className="text-xs font-bold uppercase tracking-widest text-amber-500">
                  Pro Feature
                </span>
              </div>
              <h2 className="text-lg font-black text-foreground">Multiple Branches</h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                The Free plan includes 1 branch. Upgrade to Pro to manage unlimited locations with
                advanced analytics.
              </p>
            </div>
            <div className="w-full space-y-2">
              <Button
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold shadow-md shadow-orange-500/20 border-0"
                onClick={() => {
                  setShowUpgradeCard(false);
                  setLocation("/billing");
                }}
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade to Pro
              </Button>
              <Button
                variant="ghost"
                className="w-full text-muted-foreground"
                onClick={() => setShowUpgradeCard(false)}
              >
                Maybe later
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Branch detail drawer */}
      <BranchDetailDrawer
        branch={detailBranch}
        open={!!detailBranch}
        onClose={() => setDetailBranch(null)}
        onEdit={() => {
          if (detailBranch) handleEdit(detailBranch);
        }}
      />

      <BranchFormDialog open={formOpen} onClose={() => setFormOpen(false)} branch={editingBranch} />
      <BranchSeedDialog
        open={!!seedingBranch}
        onClose={() => setSeedingBranch(null)}
        branch={seedingBranch}
      />
      <BranchResetDialog
        open={!!resettingBranch}
        onClose={() => setResettingBranch(null)}
        branch={resettingBranch}
      />

      <AlertDialog open={!!deletingBranchId} onOpenChange={() => setDeletingBranchId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Branch</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the branch and remove all user assignments. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
