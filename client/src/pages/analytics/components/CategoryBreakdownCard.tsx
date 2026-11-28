import { formatCurrency } from "@/lib/format";
import { Tag } from "lucide-react";
import { getCategoryColor } from "../utils";
import type { AnalyticsController } from "../hooks/use-analytics-controller";

export function CategoryBreakdownCard({ ctl }: { ctl: AnalyticsController }) {
  const { currency, terminology, categoryData } = ctl;

  return (
    categoryData.length > 0 && (
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/20 flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-pink-500/10 flex items-center justify-center">
            <Tag className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
          </div>
          <span className="font-semibold text-sm">Revenue by Category</span>
        </div>
        <div className="p-5">
          <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-hide pr-1">
            {(() => {
              const max = Math.max(...categoryData.map((c) => c.revenue), 1);
              const totalRev = categoryData.reduce((a, c) => a + c.revenue, 0);
              return categoryData.map((cat, i) => {
                const pct = (cat.revenue / max) * 100;
                const sharePct = totalRev > 0 ? ((cat.revenue / totalRev) * 100).toFixed(0) : 0;
                const color = getCategoryColor(i);
                return (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <div
                          className="w-2 h-2 rounded-sm shrink-0"
                          style={{ background: color }}
                        />
                        <span className="font-semibold truncate">{cat.name}</span>
                        <span className="text-muted-foreground dark:text-white/55 shrink-0">
                          {cat.orders} {terminology.itemUnit}
                          {cat.orders !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-muted-foreground dark:text-white/50">
                          {sharePct}%
                        </span>
                        <span className="font-bold tabular-nums" style={{ color }}>
                          {formatCurrency(cat.revenue, currency)}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 bg-secondary/50 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${pct}%`, background: color }}
                      />
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </div>
    )
  );
}
