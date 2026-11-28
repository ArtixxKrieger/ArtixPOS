import { type Branch, useSwitchBranch, useBranchStats } from "@/hooks/use-admin";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import {
  Building2,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
  MapPin,
  Phone,
  Pencil,
  Trash2,
  Sparkles as SparklesIcon,
  Copy,
  RotateCcw,
} from "lucide-react";
import { fmt, isOpenNow } from "../format";

export function BranchCard({
  branch,
  isOwner,
  onViewDetail,
  onEdit,
  onDelete,
  onSetMain,
  onSeed,
  onReset,
  onDuplicate,
}: {
  branch: Branch;
  isOwner: boolean;
  onViewDetail: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSetMain: () => void;
  onSeed: () => void;
  onReset: () => void;
  onDuplicate: () => void;
}) {
  const { user } = useAuth();
  const switchBranch = useSwitchBranch();
  const { data: stats } = useBranchStats(branch.id);

  const color = branch.color ?? "#8b5cf6";
  const openStatus = isOpenNow(branch.openingHours, branch.timezone);
  const isActive = branch.id === user?.activeBranchId;

  async function handleSwitch() {
    try {
      await switchBranch.mutateAsync(branch.id);
      setTimeout(() => window.location.reload(), 150);
    } catch {}
  }

  function _handleCopyLink() {
    const url = `${window.location.origin}/b/${branch.id}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {})
      .catch(() => {});
  }

  return (
    <div
      data-testid={`card-branch-${branch.id}`}
      className={cn(
        "glass-card rounded-2xl overflow-hidden flex flex-col transition-all hover:shadow-lg",
        branch.isMain && "ring-2 ring-primary/30",
        isActive && "ring-2 ring-emerald-500/40",
      )}
    >
      {/* Color stripe */}
      <div className="h-1.5 w-full" style={{ backgroundColor: color }} />

      {/* Header */}
      <div className="p-4 flex items-start gap-3">
        <div
          className="h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md"
          style={{ backgroundColor: color }}
        >
          <Building2 className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <button
            onClick={onViewDetail}
            className="font-bold text-sm truncate hover:underline text-left w-full"
            data-testid={`text-branch-name-${branch.id}`}
          >
            {branch.name}
          </button>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {branch.isMain && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                <Star className="h-2.5 w-2.5 fill-primary" />
                Main
              </span>
            )}
            {isActive && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600">
                <CheckCircle className="h-2.5 w-2.5" />
                Viewing
              </span>
            )}
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                branch.isActive
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-secondary text-muted-foreground",
              )}
            >
              {branch.isActive ? (
                <>
                  <CheckCircle className="h-2.5 w-2.5" />
                  Active
                </>
              ) : (
                <>
                  <XCircle className="h-2.5 w-2.5" />
                  Inactive
                </>
              )}
            </span>
            {openStatus !== null && branch.openingHours && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                  openStatus
                    ? "bg-emerald-500/10 text-emerald-600"
                    : "bg-rose-500/10 text-rose-500",
                )}
              >
                <Clock className="h-2.5 w-2.5" />
                {openStatus ? "Open" : "Closed"}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onViewDetail}
          className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-secondary/60 text-muted-foreground transition-colors shrink-0"
          data-testid={`button-view-branch-${branch.id}`}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Quick stats */}
      {stats && (
        <div className="px-4 pb-3 grid grid-cols-3 gap-2">
          <div className="text-center">
            <p className="text-xs font-black text-foreground">{fmt(stats.today.revenue)}</p>
            <p className="text-[10px] text-muted-foreground">Today</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-black text-foreground">{stats.today.orders}</p>
            <p className="text-[10px] text-muted-foreground">Orders</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-black text-foreground">{stats.staffCount}</p>
            <p className="text-[10px] text-muted-foreground">Staff</p>
          </div>
        </div>
      )}

      {/* Address/phone */}
      {(branch.address || branch.phone) && (
        <div className="px-4 pb-3 space-y-1 border-t border-border/20 pt-2">
          {branch.address && (
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span className="truncate">{branch.address}</span>
            </div>
          )}
          {branch.phone && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>{branch.phone}</span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      {isOwner && (
        <div className="mt-auto px-4 pb-4 pt-3 border-t border-border/20 space-y-2">
          {/* Primary actions */}
          <div className="flex gap-2">
            {!isActive && user?.role === "owner" && (
              <button
                data-testid={`button-switch-branch-${branch.id}`}
                onClick={handleSwitch}
                disabled={switchBranch.isPending}
                className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary text-xs font-semibold transition-colors"
              >
                <Building2 className="h-3.5 w-3.5" />
                Switch to
              </button>
            )}
            <button
              data-testid={`button-edit-branch-${branch.id}`}
              onClick={onEdit}
              className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-xl bg-secondary/60 hover:bg-secondary text-foreground text-xs font-semibold transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              data-testid={`button-delete-branch-${branch.id}`}
              onClick={onDelete}
              className="h-8 w-8 flex items-center justify-center rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Secondary actions */}
          <div className="flex gap-2 flex-wrap">
            {!branch.isMain && (
              <button
                data-testid={`button-set-main-branch-${branch.id}`}
                onClick={onSetMain}
                className="flex items-center gap-1.5 h-7 px-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-semibold transition-colors"
              >
                <Star className="h-3 w-3" />
                Set Main
              </button>
            )}
            {branch.businessType && (
              <button
                data-testid={`button-seed-branch-${branch.id}`}
                onClick={onSeed}
                className="flex items-center gap-1.5 h-7 px-2.5 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 text-violet-600 dark:text-violet-400 text-[11px] font-semibold transition-colors"
              >
                <SparklesIcon className="h-3 w-3" />
                Seed
              </button>
            )}
            <button
              data-testid={`button-duplicate-branch-${branch.id}`}
              onClick={onDuplicate}
              className="flex items-center gap-1.5 h-7 px-2.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-[11px] font-semibold transition-colors"
            >
              <Copy className="h-3 w-3" />
              Duplicate
            </button>
            <button
              data-testid={`button-reset-branch-${branch.id}`}
              onClick={onReset}
              className="flex items-center gap-1.5 h-7 px-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[11px] font-semibold transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
