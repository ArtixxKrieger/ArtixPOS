import { TrendingUp, BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  Bar,
  Line,
} from "recharts";
import { tooltipStyle } from "../constants";
import type { AnalyticsController } from "../hooks/use-analytics-controller";

export function RevenueChartCard({ ctl }: { ctl: AnalyticsController }) {
  const { preset, metric, chartKind, showNet, showComparison, trendData, yFmt, ttFmt } = ctl;

  return (
    <div className="glass-card rounded-3xl overflow-hidden">
      <div className="px-5 py-4 border-b border-border/20 flex items-center gap-2">
        <div className="h-7 w-7 rounded-xl bg-indigo-500/10 flex items-center justify-center">
          <TrendingUp className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
        </div>
        <span className="font-semibold text-sm">
          {metric === "revenue" ? `Net Revenue${showNet ? " (excl. tax)" : ""}` : "Order Volume"} —{" "}
          {preset === "today" ? "Hourly" : preset === "yesterday" ? "Hourly" : "Daily"}
        </span>
      </div>
      <div className="p-4 md:p-6">
        {trendData.every((d) => (metric === "revenue" ? d.revenue : d.orders) === 0) ? (
          <div className="h-52 flex flex-col items-center justify-center text-muted-foreground/60 gap-2">
            <BarChart3 className="h-10 w-10" strokeWidth={1.2} />
            <p className="text-sm">No data for this period</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={trendData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="mainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                tickFormatter={yFmt}
                width={52}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                labelFormatter={(_, p) => p[0]?.payload?.fullLabel || ""}
                formatter={(v: any) => [ttFmt(Number(v))]}
                cursor={{ stroke: "#6366f1", strokeWidth: 1.5, strokeDasharray: "4 4" }}
              />
              {chartKind === "area" && (
                <Area
                  type="monotone"
                  dataKey={metric}
                  name="Current"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#mainGrad)"
                  isAnimationActive
                  dot={{ r: 3, fill: "#6366f1", stroke: "#fff", strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: "#6366f1", stroke: "#fff", strokeWidth: 2 }}
                />
              )}
              {chartKind === "bar" && (
                <Bar
                  dataKey={metric}
                  name="Current"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive
                />
              )}
              {chartKind === "line" && (
                <Line
                  type="monotone"
                  dataKey={metric}
                  name="Current"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#6366f1", stroke: "#fff", strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: "#6366f1", stroke: "#fff", strokeWidth: 2 }}
                  isAnimationActive
                />
              )}
              {showComparison && (
                <Line
                  type="monotone"
                  dataKey={metric === "revenue" ? "prevRevenue" : "prevOrders"}
                  name="Previous"
                  stroke="#8b5cf6"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                  dot={{ r: 2.5, fill: "#8b5cf6", stroke: "#fff", strokeWidth: 1 }}
                  activeDot={{ r: 4, fill: "#8b5cf6", stroke: "#fff", strokeWidth: 1.5 }}
                  opacity={0.5}
                  isAnimationActive
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
