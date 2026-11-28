import { formatCurrency } from "@/lib/format";
import { ShoppingBag, TrendingUp, RotateCcw, CreditCard } from "lucide-react";
import { Counter } from "./Counter";
import { GrowthBadge } from "./GrowthBadge";
import type { AnalyticsController } from "../hooks/use-analytics-controller";

export function AnalyticsStatsGrid({ ctl }: { ctl: AnalyticsController }) {
  const {
    currency,
    CurrencyIcon,
    currRevenue,
    currOrders,
    prevOrders,
    currAvg,
    prevAvg,
    currTax,
    currRefundTotal,
    currRefundCount,
    currNetRevenue,
    prevNetRevenue,
    revPct,
    ordPct,
    avgPct,
  } = ctl;

  return (
    <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-5 stagger-children">
      {[
        {
          label: "Net Revenue",
          value: currNetRevenue,
          prefix: currency,
          icon: CurrencyIcon,
          color: "text-violet-600 dark:text-violet-400",
          glow: "from-violet-500/10",
          growth: <GrowthBadge pct={revPct} />,
          sub:
            currRefundTotal > 0
              ? `gross ${formatCurrency(currRevenue, currency)} · refunds -${formatCurrency(currRefundTotal, currency)}`
              : `prev: ${formatCurrency(prevNetRevenue, currency)}`,
        },
        {
          label: "Total Orders",
          value: currOrders,
          prefix: "",
          icon: ShoppingBag,
          color: "text-pink-600 dark:text-pink-400",
          glow: "from-pink-500/10",
          growth: <GrowthBadge pct={ordPct} />,
          sub: `prev: ${prevOrders} orders`,
        },
        {
          label: "Avg. Order",
          value: currAvg,
          prefix: currency,
          icon: TrendingUp,
          color: "text-amber-600 dark:text-amber-400",
          glow: "from-amber-500/10",
          growth: <GrowthBadge pct={avgPct} />,
          sub: `prev: ${formatCurrency(prevAvg, currency)}`,
        },
        {
          label: "Refunds",
          value: currRefundTotal,
          prefix: currency,
          icon: RotateCcw,
          color: currRefundTotal > 0 ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground",
          glow: currRefundTotal > 0 ? "from-rose-500/10" : "from-secondary/10",
          growth: null,
          sub:
            currRefundCount === 0
              ? "No refunds"
              : `${currRefundCount} refund${currRefundCount !== 1 ? "s" : ""} processed`,
        },
        {
          label: "Tax Collected",
          value: currTax,
          prefix: currency,
          icon: CreditCard,
          color: "text-emerald-600 dark:text-emerald-400",
          glow: "from-emerald-500/10",
          growth: null,
          sub:
            currOrders > 0
              ? `${((currTax / (currRevenue + currTax)) * 100).toFixed(1)}% of gross`
              : "No sales",
        },
      ].map((card, i) => (
        <div
          key={i}
          className={`glass-card rounded-2xl p-4 bg-gradient-to-br ${card.glow} to-transparent relative overflow-hidden animate-fade-scale card-press`}
        >
          <div className="absolute top-2.5 right-2.5 opacity-[0.07]">
            <card.icon className="h-10 w-10" />
          </div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {card.label}
          </p>
          <p
            className={`text-2xl font-black tabular-nums leading-none truncate ${card.color}`}
            title={
              card.prefix ? `${card.prefix}${card.value.toLocaleString()}` : String(card.value)
            }
          >
            <Counter value={card.value} prefix={card.prefix} decimals={0} compact />
          </p>
          {card.growth ?? (
            <p className="text-[10px] text-muted-foreground mt-1 truncate">{card.sub}</p>
          )}
          {card.growth && (
            <p className="text-[10px] text-muted-foreground/60 mt-0.5 truncate">{card.sub}</p>
          )}
        </div>
      ))}
    </div>
  );
}
