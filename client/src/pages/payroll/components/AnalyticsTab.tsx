import { TabsContent } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import { BarChart2, TrendingUp, TrendingDown, Trophy } from "lucide-react";
import { fmtShort } from "../date-utils";
import { avatarColor } from "../helpers";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function AnalyticsTab({ ctl }: { ctl: PayrollController }) {
  const { currency, periods, analytics } = ctl;

  return (
    <TabsContent value="analytics" className="space-y-3 mt-3">
      {!analytics || analytics.periods.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-12 text-center space-y-2">
          <BarChart2 className="h-8 w-8 mx-auto text-muted-foreground/30" />
          <p className="text-xs text-muted-foreground">No payroll history yet.</p>
          <p className="text-[10px] text-muted-foreground/60">
            Create and pay periods to see analytics here.
          </p>
        </div>
      ) : (
        <>
          {}
          <div className="rounded-xl bg-card border border-border/40 p-3">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">
                Payout History
              </p>
              <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                Total{" "}
                {formatCurrency(
                  analytics.periods.reduce((s, p) => s + p.totalAmount, 0),
                  currency,
                )}
              </p>
            </div>
            <div className="flex items-end gap-1 h-20">
              {(() => {
                const maxAmt = Math.max(...analytics.periods.map((p) => p.totalAmount), 1);
                return analytics.periods.map((p) => {
                  const pct = Math.max((p.totalAmount / maxAmt) * 100, 3);
                  const color =
                    p.status === "paid"
                      ? "bg-emerald-500 dark:bg-emerald-600"
                      : p.status === "finalized"
                        ? "bg-amber-400"
                        : "bg-slate-300 dark:bg-slate-600";
                  return (
                    <div
                      key={p.id}
                      className="flex-1 flex flex-col items-center gap-0.5 group cursor-pointer"
                      title={`${p.name}: ${formatCurrency(p.totalAmount, currency)}`}
                    >
                      <div className="w-full flex flex-col justify-end" style={{ height: "64px" }}>
                        <div
                          className={`w-full rounded-t-sm ${color} transition-all duration-200 group-hover:opacity-70`}
                          style={{ height: `${pct}%`, minHeight: "3px" }}
                        />
                      </div>
                      <span className="text-[7px] text-muted-foreground/50 truncate w-full text-center leading-tight">
                        {fmtShort(p.startDate)}
                      </span>
                    </div>
                  );
                });
              })()}
            </div>
            <div className="flex items-center gap-3 mt-2 pt-2 border-t border-border/20">
              {[
                { color: "bg-emerald-500", label: "Paid" },
                { color: "bg-amber-400", label: "Finalized" },
                { color: "bg-slate-300 dark:bg-slate-600", label: "Draft" },
              ].map((l) => (
                <div key={l.label} className="flex items-center gap-1">
                  <div className={`h-2 w-2 rounded-sm ${l.color} shrink-0`} />
                  <span className="text-[9px] text-muted-foreground">{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          {}
          {analytics.periods.length >= 2 &&
            (() => {
              const last = analytics.periods[analytics.periods.length - 1];
              const prev = analytics.periods[analytics.periods.length - 2];
              const delta = last.totalAmount - prev.totalAmount;
              const pct =
                prev.totalAmount > 0 ? ((delta / prev.totalAmount) * 100).toFixed(1) : null;
              return (
                <div className="rounded-xl bg-card border border-border/40 p-3">
                  <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground mb-3">
                    Period-over-Period
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 text-center min-w-0">
                      <p className="text-[9px] text-muted-foreground mb-0.5 truncate">
                        {prev.name}
                      </p>
                      <p className="text-sm font-bold tabular-nums">
                        {formatCurrency(prev.totalAmount, currency)}
                      </p>
                      <p className="text-[9px] text-muted-foreground/50">
                        {fmtShort(prev.startDate)}
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-0.5 shrink-0">
                      <div
                        className={`flex items-center gap-0.5 text-[11px] font-black ${delta >= 0 ? "text-emerald-500" : "text-rose-500"}`}
                      >
                        {delta >= 0 ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {pct ? `${delta >= 0 ? "+" : ""}${pct}%` : "—"}
                      </div>
                      <span
                        className={`text-[9px] font-semibold ${delta >= 0 ? "text-emerald-500" : "text-rose-500"}`}
                      >
                        {delta >= 0 ? "+" : ""}
                        {formatCurrency(Math.abs(delta), currency)}
                      </span>
                    </div>
                    <div className="flex-1 text-center min-w-0">
                      <p className="text-[9px] text-muted-foreground mb-0.5 truncate">
                        {last.name}
                      </p>
                      <p className="text-sm font-bold tabular-nums">
                        {formatCurrency(last.totalAmount, currency)}
                      </p>
                      <p className="text-[9px] text-muted-foreground/50">
                        {fmtShort(last.startDate)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}

          {}
          {analytics.wageTypeBreakdown.length > 0 && (
            <div className="rounded-xl bg-card border border-border/40 p-3">
              <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground mb-3">
                Wage Type Breakdown
              </p>
              <div className="space-y-2.5">
                {(() => {
                  const total = analytics.wageTypeBreakdown.reduce((s, w) => s + w.total, 0) || 1;
                  const colors: Record<string, string> = {
                    hourly: "bg-sky-500",
                    monthly: "bg-violet-500",
                    commission: "bg-amber-500",
                  };
                  return analytics.wageTypeBreakdown.map((w) => {
                    const pct = (w.total / total) * 100;
                    return (
                      <div key={w.type}>
                        <div className="flex justify-between mb-1">
                          <span className="text-[10px] font-semibold capitalize">{w.type}</span>
                          <span className="text-[10px] text-muted-foreground tabular-nums">
                            {formatCurrency(w.total, currency)} · {pct.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-muted/60 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${colors[w.type] || "bg-primary"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {}
          {analytics.topEarners.length > 0 && (
            <div className="rounded-xl bg-card border border-border/40 overflow-hidden">
              <div className="px-3 py-2.5 border-b border-border/20 flex items-center gap-1.5">
                <Trophy className="h-3 w-3 text-amber-500" />
                <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">
                  Top Earners (All Time)
                </p>
              </div>
              <div className="divide-y divide-border/15">
                {analytics.topEarners.map((e, i) => {
                  const maxTotal = analytics.topEarners[0]?.total || 1;
                  const medalColor =
                    ["text-amber-500", "text-slate-400", "text-orange-400"][i] ??
                    "text-muted-foreground/30";
                  return (
                    <div key={`${e.name}-${i}`} className="px-3 py-2.5">
                      <div className="flex items-center gap-2.5 mb-1">
                        <span
                          className={`text-xs font-black w-5 text-center tabular-nums shrink-0 ${medalColor}`}
                        >
                          {i + 1}
                        </span>
                        <div
                          className={`h-7 w-7 rounded-full ${avatarColor(e.name)} text-white flex items-center justify-center text-[10px] font-bold shrink-0`}
                        >
                          {(e.name || "?")[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{e.name}</p>
                          <p className="text-[9px] text-muted-foreground">
                            {e.periods} period{e.periods !== 1 ? "s" : ""}
                          </p>
                        </div>
                        <p className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400 shrink-0">
                          {formatCurrency(e.total, currency)}
                        </p>
                      </div>
                      <div className="ml-[52px] h-1 bg-muted/40 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${i === 0 ? "bg-amber-400" : i === 1 ? "bg-slate-400" : "bg-primary/50"}`}
                          style={{ width: `${(e.total / maxTotal) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </TabsContent>
  );
}
