import { Button } from "@/components/ui/button";
import { Sparkles, Plus, Crown, Star, Check, X, Edit2, Trash2 } from "lucide-react";
import { TIER_ICONS } from "../constants";
import type { LoyaltyController } from "../hooks/use-loyalty-controller";

export function TiersTab({ ctl }: { ctl: LoyaltyController }) {
  const { tab, setTierDialog, deletingTier, setDeletingTier, tiers, deleteTier, seedPresetTiers } =
    ctl;

  return (
    tab === "tiers" && (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-black text-base">Tier Levels</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Customers auto-progress based on lifetime points earned
            </p>
          </div>
          <div className="flex gap-2">
            {tiers.length === 0 && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl text-xs gap-1.5"
                onClick={seedPresetTiers}
                data-testid="button-seed-tiers"
              >
                <Sparkles className="h-3 w-3" />
                Use Presets
              </Button>
            )}
            <Button
              size="sm"
              className="rounded-xl gap-1.5"
              onClick={() => setTierDialog({ open: true, tier: null })}
              data-testid="button-add-tier"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Tier
            </Button>
          </div>
        </div>

        {tiers.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border border-border/40">
            <Crown className="h-10 w-10 mx-auto mb-3 text-muted-foreground/20" />
            <p className="font-semibold text-sm">No tiers configured</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Add tiers to reward loyal customers with better perks as they progress
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4 rounded-xl"
              onClick={seedPresetTiers}
            >
              Use Bronze/Silver/Gold/Platinum presets
            </Button>
          </div>
        ) : (
          tiers.map((t) => {
            const TierIcon = TIER_ICONS[t.name.toLowerCase()] ?? Star;
            return (
              <div
                key={t.id}
                className="bg-card rounded-2xl border border-border/40 p-4 flex items-center gap-3 shadow-sm"
                data-testid={`tier-row-${t.id}`}
              >
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${t.color}20` }}
                >
                  <TierIcon className="h-5 w-5" style={{ color: t.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold">{t.name}</p>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-primary/10 text-primary">
                      {t.multiplier}× pts
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Unlocks at {t.minLifetimePoints.toLocaleString()} lifetime pts
                  </p>
                  {t.perks && (
                    <p className="text-[10px] text-muted-foreground/60 mt-0.5 truncate">
                      {t.perks}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {deletingTier === t.id ? (
                    <>
                      <button
                        onClick={() => deleteTier.mutate(t.id)}
                        className="h-8 w-8 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingTier(null)}
                        className="h-8 w-8 rounded-xl hover:bg-muted flex items-center justify-center text-muted-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setTierDialog({ open: true, tier: t })}
                        className="h-8 w-8 rounded-xl hover:bg-muted flex items-center justify-center text-muted-foreground"
                        data-testid={`button-edit-tier-${t.id}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingTier(t.id)}
                        className="h-8 w-8 rounded-xl hover:bg-destructive/10 hover:text-destructive flex items-center justify-center text-muted-foreground/50"
                        data-testid={`button-delete-tier-${t.id}`}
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
