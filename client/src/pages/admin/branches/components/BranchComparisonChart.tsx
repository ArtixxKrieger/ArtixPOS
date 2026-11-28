import { type Branch, useBranchStats } from "@/hooks/use-admin";
import { BarChart2 } from "lucide-react";
import { fmt } from "../format";

export function BranchComparisonChart({ branches }: { branches: Branch[] }) {
  const stats1 = useBranchStats(branches[0]?.id ?? null);
  const stats2 = useBranchStats(branches[1]?.id ?? null);
  const stats3 = useBranchStats(branches[2]?.id ?? null);
  const stats4 = useBranchStats(branches[3]?.id ?? null);
  const stats5 = useBranchStats(branches[4]?.id ?? null);

  if (branches.length < 2) return null;

  const allRevenues = [
    stats1.data?.thisMonth.revenue ?? 0,
    stats2.data?.thisMonth.revenue ?? 0,
    stats3.data?.thisMonth.revenue ?? 0,
    stats4.data?.thisMonth.revenue ?? 0,
    stats5.data?.thisMonth.revenue ?? 0,
  ].slice(0, branches.length);

  const maxRevenue = Math.max(...allRevenues, 1);
  const maxRef = { current: maxRevenue };

  const sorted = [...branches]
    .slice(0, 5)
    .map((b, i) => ({
      branch: b,
      revenue: allRevenues[i],
      orders: [stats1, stats2, stats3, stats4, stats5][i]?.data?.thisMonth.orders ?? 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="glass-card rounded-2xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <BarChart2 className="h-4 w-4 text-muted-foreground" />
        <p className="text-sm font-bold">Branch Comparison — This Month</p>
      </div>
      <div className="space-y-2">
        {sorted.map((s) => (
          <div key={s.branch.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium truncate flex-1">{s.branch.name}</span>
              <span className="text-muted-foreground ml-2">
                {fmt(s.revenue)} · {s.orders} orders
              </span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(s.revenue / maxRef.current) * 100}%`,
                  backgroundColor: s.branch.color ?? "#8b5cf6",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
