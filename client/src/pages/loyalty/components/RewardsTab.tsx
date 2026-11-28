import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Plus, Gift, Check, X, Edit2, Trash2 } from "lucide-react";
import { REWARD_TYPE_OPTIONS } from "../constants";
import type { LoyaltyController } from "../hooks/use-loyalty-controller";

export function RewardsTab({ ctl }: { ctl: LoyaltyController }) {
  const {
    tab,
    setRewardDialog,
    deletingReward,
    setDeletingReward,
    rewards,
    deleteReward,
    toggleReward,
    TYPE_LABEL,
  } = ctl;

  return (
    tab === "rewards" && (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-black text-base">Rewards Catalog</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Customers redeem points for these rewards at checkout or from their profile
            </p>
          </div>
          <Button
            size="sm"
            className="rounded-xl gap-1.5"
            onClick={() => setRewardDialog({ open: true, reward: null })}
            data-testid="button-add-reward"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Reward
          </Button>
        </div>

        {rewards.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border border-border/40">
            <Gift className="h-10 w-10 mx-auto mb-3 text-muted-foreground/20" />
            <p className="font-semibold text-sm">No rewards yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Add fixed discounts, % discounts, free products, or custom rewards
            </p>
          </div>
        ) : (
          rewards.map((r) => {
            const TypeIcon = REWARD_TYPE_OPTIONS.find((o) => o.value === r.type)?.icon ?? Gift;
            return (
              <div
                key={r.id}
                className={`bg-card rounded-2xl border p-4 flex items-center gap-3 shadow-sm ${r.isActive ? "border-border/40" : "border-border/20 opacity-60"}`}
                data-testid={`reward-row-${r.id}`}
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <TypeIcon className="h-5 w-5 text-primary/60" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm">{r.name}</p>
                    <span
                      className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-md ${r.isActive ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}
                    >
                      {r.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {TYPE_LABEL[r.type]} · {r.pointsCost.toLocaleString()} pts
                  </p>
                  {r.description && (
                    <p className="text-[10px] text-muted-foreground/50 truncate">{r.description}</p>
                  )}
                  {r.redemptionCount ? (
                    <p className="text-[10px] text-muted-foreground/40">
                      {r.redemptionCount} redeemed
                      {r.maxRedemptions ? ` / ${r.maxRedemptions} max` : ""}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Switch
                    checked={r.isActive ?? false}
                    onCheckedChange={(v) => toggleReward.mutate({ id: r.id, isActive: v })}
                  />
                  {deletingReward === r.id ? (
                    <>
                      <button
                        onClick={() => deleteReward.mutate(r.id)}
                        className="h-8 w-8 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingReward(null)}
                        className="h-8 w-8 rounded-xl hover:bg-muted flex items-center justify-center text-muted-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setRewardDialog({ open: true, reward: r })}
                        className="h-8 w-8 rounded-xl hover:bg-muted flex items-center justify-center text-muted-foreground"
                        data-testid={`button-edit-reward-${r.id}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingReward(r.id)}
                        className="h-8 w-8 rounded-xl hover:bg-destructive/10 hover:text-destructive flex items-center justify-center text-muted-foreground/50"
                        data-testid={`button-delete-reward-${r.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    )
  );
}
