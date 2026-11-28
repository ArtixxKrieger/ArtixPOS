import { formatCurrency } from "@/lib/format";
import { Package, Clock } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  Cell,
} from "recharts";
import { ToggleGroup } from "./ToggleGroup";
import { tooltipStyle } from "../constants";
import { type ProdSort } from "../types";
import { getRankColor } from "../utils";
import type { AnalyticsController } from "../hooks/use-analytics-controller";

export function ProductsHoursGrid({ ctl }: { ctl: AnalyticsController }) {
  const { currency, terminology, prodSort, setProdSort, hourlyData, bestHour, productData } = ctl;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/20 flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-violet-500/10 flex items-center justify-center">
            <Package className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
          </div>
          <span className="font-semibold text-sm">{terminology.topItemsLabel}</span>
          <div className="ml-auto">
            <ToggleGroup
              value={prodSort}
              onChange={(v) => setProdSort(v as ProdSort)}
              options={[
                { value: "qty", label: "Qty" },
                { value: "revenue", label: "Revenue" },
              ]}
            />
          </div>
        </div>
        <div className="p-5">
          {productData.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground/60 text-sm">
              No {terminology.topItemsLabel.toLowerCase()} data for this period
            </div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-hide pr-1">
              {(() => {
                const max = Math.max(
                  ...productData.map((d) => (prodSort === "qty" ? d.qty : d.revenue)),
                  1,
                );
                return productData.map((p, i) => {
                  const val = prodSort === "qty" ? p.qty : p.revenue;
                  const pct = (val / max) * 100;
                  const color = getRankColor(i);
                  return (
                    <div
                      key={p.name}
                      className="space-y-1 item-enter"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span
                            className="h-5 w-5 rounded-md flex items-center justify-center text-[9px] font-black shrink-0"
                            style={{ background: color + "30", color }}
                          >
                            {i + 1}
                          </span>
                          <span className="font-semibold truncate">{p.name}</span>
                        </div>
                        <span className="font-bold tabular-nums shrink-0" style={{ color }}>
                          {prodSort === "qty"
                            ? `${p.qty} ${terminology.itemUnit}${p.qty !== 1 ? "s" : ""}`
                            : formatCurrency(p.revenue, currency)}
                        </span>
                      </div>
                      <div className="h-1.5 bg-secondary/60 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${pct}%`, background: color }}
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground dark:text-white/55 text-right">
                        {prodSort === "qty"
                          ? formatCurrency(p.revenue, currency)
                          : `${p.qty} ${terminology.itemUnit}${p.qty !== 1 ? "s" : ""}`}
                      </p>
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>
      </div>

      {}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/20 flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <span className="font-semibold text-sm">Hourly Activity</span>
          {bestHour?.sales > 0 && (
            <span className="ml-auto text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-lg font-semibold">
              Peak: {bestHour.label}
            </span>
          )}
        </div>
        <div className="p-4">
          {hourlyData.every((d) => d.sales === 0) ? (
            <div className="h-40 flex flex-col items-center justify-center text-muted-foreground/60 gap-2">
              <Clock className="h-8 w-8" strokeWidth={1.2} />
              <p className="text-sm">No activity data</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hourlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.06} vertical={false} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 8 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 9 }}
                  allowDecimals={false}
                  width={24}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                  formatter={(v: any) => [`${v} order${Number(v) !== 1 ? "s" : ""}`, "Sales"]}
                  labelFormatter={(_, p) => p[0]?.payload?.label || ""}
                  cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
                />
                <Bar dataKey="sales" radius={[4, 4, 0, 0]} isAnimationActive>
                  {hourlyData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={`hsl(${43 + entry.intensity * 30}, ${60 + entry.intensity * 30}%, ${55 - entry.intensity * 20}%)`}
                      opacity={0.3 + entry.intensity * 0.7}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
