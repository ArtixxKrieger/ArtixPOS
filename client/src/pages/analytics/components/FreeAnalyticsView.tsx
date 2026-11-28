import { getBusinessFeatures } from "@/lib/business-features";
import { parseNumeric, formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { type Sale } from "@shared/schema";
import { isWithinInterval, eachDayOfInterval, startOfDay, endOfDay, format } from "date-fns";
import { BarChart3, TrendingUp, ShoppingBag, CreditCard, Clock, Package } from "lucide-react";
import { useState, useMemo } from "react";
import { getRange } from "../utils";

export function FreeAnalyticsView({
  sales,
  currency,
  terminology,
}: {
  sales: Sale[];
  currency: string;
  terminology: ReturnType<typeof getBusinessFeatures>["terminology"];
}) {
  const [preset, setPreset] = useState<"today" | "7d">("today");
  const range = useMemo(() => getRange(preset), [preset]);

  const periodSales = useMemo(
    () =>
      sales.filter((s) =>
        isWithinInterval(new Date(s.createdAt!), { start: range.s, end: range.e }),
      ),
    [sales, range],
  );
  const activeSales = useMemo(() => periodSales.filter((s) => !s.refundedAt), [periodSales]);

  const revenue = useMemo(
    () => activeSales.reduce((a, s) => a + parseNumeric(s.total), 0),
    [activeSales],
  );
  const orders = periodSales.length;
  const avgOrder = orders > 0 ? revenue / orders : 0;

  const topItems = useMemo(() => {
    const counts: Record<string, { qty: number; revenue: number }> = {};
    activeSales.forEach((s) => {
      ((s.items as any[]) || []).forEach((item) => {
        const name = item.product?.name || item.name || item.title || "Unknown";
        if (name === "Unknown") return;
        if (!counts[name]) counts[name] = { qty: 0, revenue: 0 };
        counts[name].qty += item.quantity || 1;
        const price = parseNumeric(item.size?.price ?? item.product?.price ?? item.price ?? 0);
        const modifiers = (item.modifiers || []).reduce(
          (a: number, mod: any) => a + parseNumeric(mod.price),
          0,
        );
        counts[name].revenue += (price + modifiers) * (item.quantity || 1);
      });
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, ...value }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [activeSales]);

  const activityBars = useMemo(() => {
    if (preset === "today") {
      const buckets = [
        { label: "Overnight", start: 0, end: 5, orders: 0, revenue: 0 },
        { label: "Morning", start: 6, end: 11, orders: 0, revenue: 0 },
        { label: "Midday", start: 12, end: 14, orders: 0, revenue: 0 },
        { label: "Afternoon", start: 15, end: 17, orders: 0, revenue: 0 },
        { label: "Evening", start: 18, end: 23, orders: 0, revenue: 0 },
      ];
      activeSales.forEach((s) => {
        const hour = new Date(s.createdAt!).getHours();
        const bucket = buckets.find((b) => hour >= b.start && hour <= b.end);
        if (bucket) {
          bucket.orders += 1;
          bucket.revenue += parseNumeric(s.total);
        }
      });
      const max = Math.max(...buckets.map((b) => b.revenue), 1);
      return buckets.map((b) => ({ ...b, pct: (b.revenue / max) * 100 }));
    }

    const days = eachDayOfInterval({ start: range.s, end: range.e });
    const rows = days.map((day) => {
      const daySales = activeSales.filter((s) =>
        isWithinInterval(new Date(s.createdAt!), { start: startOfDay(day), end: endOfDay(day) }),
      );
      return {
        label: format(day, "EEE"),
        orders: daySales.length,
        revenue: daySales.reduce((a, s) => a + parseNumeric(s.total), 0),
      };
    });
    const max = Math.max(...rows.map((r) => r.revenue), 1);
    return rows.map((r) => ({ ...r, pct: (r.revenue / max) * 100 }));
  }, [activeSales, preset, range]);

  const peak = activityBars.reduce(
    (best, row) => (row.revenue > best.revenue ? row : best),
    activityBars[0] || { label: "None", orders: 0, revenue: 0, pct: 0 },
  );

  return (
    <div className="space-y-5 page-enter pb-24 md:pb-8">
      <div className="rounded-3xl border border-border/40 bg-card p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 flex items-center justify-center">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2
                className="text-xl font-black tracking-tight"
                data-testid="text-free-analytics-title"
              >
                Analytics
              </h2>
              <p className="text-sm text-muted-foreground">
                A simple sales snapshot for your Free plan.
              </p>
            </div>
          </div>
          <div className="flex rounded-2xl bg-secondary/70 p-1 border border-border/40 w-fit">
            {(["today", "7d"] as const).map((option) => (
              <button
                key={option}
                onClick={() => setPreset(option)}
                data-testid={`button-free-range-${option}`}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-semibold transition-colors",
                  preset === option
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option === "today" ? "Today" : "7 days"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 stagger-reveal">
        {[
          {
            label: "Sales",
            value: formatCurrency(revenue, currency),
            icon: TrendingUp,
            testId: "text-free-sales",
          },
          {
            label: "Orders",
            value: orders.toLocaleString(),
            icon: ShoppingBag,
            testId: "text-free-orders",
          },
          {
            label: "Avg. order",
            value: formatCurrency(avgOrder, currency),
            icon: CreditCard,
            testId: "text-free-average-order",
          },
          {
            label: "Best time",
            value: peak?.revenue > 0 ? peak.label : "No sales yet",
            icon: Clock,
            testId: "text-free-best-time",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border/40 bg-card p-4 shadow-sm glow-hover-card"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {card.label}
              </p>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-3 text-2xl font-black tabular-nums" data-testid={card.testId}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-border/40 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-bold">Sales activity</h3>
              <p className="text-xs text-muted-foreground">
                {preset === "today"
                  ? "Grouped into simple parts of the day"
                  : "Daily sales for the last 7 days"}
              </p>
            </div>
          </div>
          {activityBars.every((row) => row.revenue === 0) ? (
            <div
              className="h-48 rounded-2xl bg-secondary/40 flex items-center justify-center text-sm text-muted-foreground"
              data-testid="text-free-no-activity"
            >
              No sales in this period yet.
            </div>
          ) : (
            <div className="space-y-4">
              {activityBars.map((row) => (
                <div
                  key={row.label}
                  className="space-y-2"
                  data-testid={`row-free-activity-${row.label}`}
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">{row.label}</span>
                    <span className="text-muted-foreground">
                      {formatCurrency(row.revenue, currency)} · {row.orders} order
                      {row.orders !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${Math.max(row.pct, row.revenue > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-border/40 bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <Package className="h-4 w-4 text-indigo-500" />
            <h3 className="font-bold">{terminology.topItemsLabel}</h3>
          </div>
          {topItems.length === 0 ? (
            <div
              className="rounded-2xl bg-secondary/40 px-4 py-10 text-center text-sm text-muted-foreground"
              data-testid="text-free-no-top-items"
            >
              No item data yet.
            </div>
          ) : (
            <div className="space-y-3">
              {topItems.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/35 px-3 py-3 row-interactive"
                  data-testid={`row-free-top-item-${index}`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.qty} {terminology.itemUnit}
                      {item.qty !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <p className="font-bold tabular-nums text-sm">
                    {formatCurrency(item.revenue, currency)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-indigo-500/20 bg-indigo-500/10 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold">Need deeper analytics?</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Pro keeps the advanced dashboard with custom ranges, exports, comparisons, category
            reports, and smart insights.
          </p>
        </div>
        <a
          href="/billing"
          data-testid="link-free-upgrade-analytics"
          className="inline-flex items-center justify-center rounded-2xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition-colors"
        >
          See Pro features
        </a>
      </div>
    </div>
  );
}
