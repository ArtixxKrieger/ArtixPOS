import { Users, Star, Gift, Award } from "lucide-react";
import { StatCard } from "./StatCard";
import { TIER_ICONS } from "../constants";
import type { LoyaltyController } from "../hooks/use-loyalty-controller";

export function DashboardTab({ ctl }: { ctl: LoyaltyController }) {
  const { currency, tab, customers, tiers, rewards, redemptionRate, stats } = ctl;

  return (
    tab === "dashboard" && (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            icon={Users}
            label="Members"
            value={String(customers.length)}
            sub={`${stats.withPoints} with points`}
          />
          <StatCard
            icon={Star}
            label="Total Points"
            value={stats.totalPts.toLocaleString()}
            sub="across all members"
            color="text-violet-600 dark:text-violet-400"
          />
          <StatCard
            icon={Gift}
            label="Redeemable"
            value={`${currency}${(stats.totalPts / Math.max(redemptionRate, 1)).toFixed(0)}`}
            sub="if all redeemed"
            color="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard
            icon={Award}
            label="Active Rewards"
            value={String(rewards.filter((r) => r.isActive).length)}
            sub={`${tiers.length} tiers`}
            color="text-amber-600 dark:text-amber-400"
          />
        </div>

        {}
        {tiers.length > 0 && (
          <div className="bg-card rounded-2xl border border-border/40 p-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">
              Members by Tier
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-muted-foreground/30 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="text-xs font-medium">No Tier</span>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {stats.tierCounts["none"] ?? customers.length}
                    </span>
                  </div>
                </div>
              </div>
              {tiers.map((t) => (
                <div key={t.id} className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: t.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-xs font-medium">{t.name}</span>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {stats.tierCounts[t.name.toLowerCase()] ?? 0}
                      </span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${customers.length > 0 ? ((stats.tierCounts[t.name.toLowerCase()] ?? 0) / customers.length) * 100 : 0}%`,
                          backgroundColor: t.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {}
        <div className="bg-card rounded-2xl border border-border/40 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-border/30 flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-bold uppercase tracking-widest">Top Loyalty Members</h2>
          </div>
          {stats.top.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No customers with points yet. Attach customers to orders in POS to start tracking.
            </div>
          ) : (
            stats.top.map((c, idx) => {
              const tier = TIER_ICONS[(c.tier ?? "none").toLowerCase()];
              const TierIcon = tier ?? Star;
              return (
                <div
                  key={c.id}
                  className="px-4 py-3 flex items-center gap-3 hover:bg-muted/20 border-t border-border/20 first:border-0"
                  data-testid={`row-loyalty-${c.id}`}
                >
                  <div className="h-7 w-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center text-[11px] font-black shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold truncate">{c.name}</p>
                      {c.tier && c.tier !== "none" && (
                        <TierIcon className="h-3 w-3 text-amber-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {c.phone || c.email || `${c.visitCount ?? 0} visits`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-violet-600 dark:text-violet-400 tabular-nums">
                      {(c.loyaltyPoints ?? 0).toLocaleString()} pts
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      ≈ {currency}
                      {((c.loyaltyPoints ?? 0) / Math.max(redemptionRate, 1)).toFixed(0)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    )
  );
}
