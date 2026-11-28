import { formatCurrency } from "@/lib/format";
import { BarChart3, CreditCard } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { CHART_COLORS, tooltipItemStyle, tooltipLabelStyle, tooltipStyle } from "../constants";
import type { AnalyticsController } from "../hooks/use-analytics-controller";

export function StaffPaymentsGrid({ ctl }: { ctl: AnalyticsController }) {
  const { currency, metric, dowData, paymentData } = ctl;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/20 flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <BarChart3 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          </div>
          <span className="font-semibold text-sm">Day of Week</span>
        </div>
        <div className="p-4">
          {dowData.every((d) => d.revenue === 0) ? (
            <div className="h-40 flex items-center justify-center text-muted-foreground/60 text-sm">
              No data for period
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={dowData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.06} vertical={false} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 9 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 9 }}
                  tickFormatter={(v) =>
                    metric === "revenue"
                      ? `${currency}${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                      : String(v)
                  }
                  width={42}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={tooltipItemStyle}
                  labelStyle={tooltipLabelStyle}
                  cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
                  formatter={(v: any) => [
                    metric === "revenue" ? formatCurrency(Number(v), currency) : `${v} orders`,
                    metric === "revenue" ? "Revenue" : "Orders",
                  ]}
                />
                <Bar dataKey={metric} radius={[6, 6, 0, 0]} isAnimationActive>
                  {dowData.map((entry, i) => {
                    const max = Math.max(
                      ...dowData.map((d) => (metric === "revenue" ? d.revenue : d.orders)),
                      1,
                    );
                    const intensity = (metric === "revenue" ? entry.revenue : entry.orders) / max;
                    return <Cell key={i} fill="#6366f1" opacity={0.2 + intensity * 0.8} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/20 flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <CreditCard className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <span className="font-semibold text-sm">Payment Methods</span>
        </div>
        <div className="p-5">
          {paymentData.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-muted-foreground/60 text-sm">
              No payment data
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="shrink-0">
                <PieChart width={150} height={150} style={{ background: "transparent" }}>
                  <Pie
                    data={paymentData}
                    cx={70}
                    cy={70}
                    innerRadius={42}
                    outerRadius={66}
                    paddingAngle={4}
                    dataKey="count"
                    isAnimationActive
                    stroke="none"
                  >
                    {paymentData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    labelStyle={{
                      color: "hsl(var(--foreground))",
                      fontWeight: 700,
                      marginBottom: 2,
                    }}
                    cursor={false}
                    formatter={(v: any, n: any, p: any) => [
                      `${v} orders · ${formatCurrency(p.payload.revenue, currency)}`,
                      p.payload.name,
                    ]}
                  />
                </PieChart>
              </div>
              <div className="flex flex-col gap-3 flex-1">
                {paymentData.map((p, i) => {
                  const total = paymentData.reduce((a, b) => a + b.count, 0);
                  const pct = total > 0 ? ((p.count / total) * 100).toFixed(0) : 0;
                  return (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                          />
                          <span className="font-semibold capitalize">{p.name}</span>
                        </div>
                        <span className="font-bold tabular-nums text-foreground/70">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-secondary/60 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            background: CHART_COLORS[i % CHART_COLORS.length],
                          }}
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground dark:text-white/45">
                        {p.count} transactions · {formatCurrency(p.revenue, currency)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
