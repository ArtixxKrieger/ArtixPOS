import { useProducts } from "@/hooks/use-products";
import { useSales } from "@/hooks/use-sales";
import { useSettings } from "@/hooks/use-settings";
import { useSubscription } from "@/hooks/use-subscription";
import { getBusinessFeatures } from "@/lib/business-features";
import { parseNumeric, formatCurrency } from "@/lib/format";
import { type Sale, type UserSetting } from "@shared/schema";
import {
  isWithinInterval,
  eachDayOfInterval,
  differenceInDays,
  startOfDay,
  endOfDay,
  addDays,
  format,
  getDay,
} from "date-fns";
import { TrendingUp, RotateCcw, Package, Clock, BarChart3, Tag } from "lucide-react";
import { useMemo, useState } from "react";
import { type DateRange } from "react-day-picker";
import { DOW } from "../constants";
import { type ChartKind, type Metric, type Preset, type ProdSort } from "../types";
import { getRange } from "../utils";

export function useAnalyticsController() {
  const { data: sales = [], isLoading: _isLoading } = useSales() as {
    data: Sale[] | undefined;
    isLoading: boolean;
  };

  const { data: settings } = useSettings() as { data: UserSetting | null | undefined };

  const { data: products = [] } = useProducts();

  const productCategoryMap = useMemo(() => {
    const m = new Map<number, string>();
    (products as any[]).forEach((p: any) => {
      if (p.id != null) m.set(p.id, p.category || "General");
    });
    return m;
  }, [products]);

  const { isFree } = useSubscription();

  const currency = settings?.currency || "₱";

  const { terminology } = getBusinessFeatures(
    settings?.businessType || undefined,
    settings?.businessSubType || undefined,
  );

  const CurrencyIcon = ({ className: _className }: { className?: string }) => (
    <span
      className="font-black leading-none flex items-center justify-center"
      style={{ fontSize: "0.85em" }}
    >
      {currency}
    </span>
  );

  const [preset, setPreset] = useState<Preset>("7d");

  const [customRange, setCustomRange] = useState<DateRange | undefined>();

  const [customOpen, setCustomOpen] = useState(false);

  const [metric, setMetric] = useState<Metric>("revenue");

  const [chartKind, setChartKind] = useState<ChartKind>("area");

  const [prodSort, setProdSort] = useState<ProdSort>("qty");

  const [showNet, setShowNet] = useState(false);

  const [showComparison, setShowComparison] = useState(true);

  const range = useMemo(() => getRange(preset, customRange), [preset, customRange]);

  const currSales = useMemo(
    () =>
      sales.filter((s) =>
        isWithinInterval(new Date(s.createdAt!), { start: range.s, end: range.e }),
      ),
    [sales, range],
  );

  const prevSales = useMemo(
    () =>
      sales.filter((s) =>
        isWithinInterval(new Date(s.createdAt!), { start: range.prevS, end: range.prevE }),
      ),
    [sales, range],
  );

  const rev = (s: (typeof sales)[0]) => parseNumeric(s.total) - (showNet ? parseNumeric(s.tax) : 0);

  const currRevenue = useMemo(
    () => currSales.reduce((a, s) => a + rev(s), 0),
    [currSales, showNet],
  );

  const prevRevenue = useMemo(
    () => prevSales.reduce((a, s) => a + rev(s), 0),
    [prevSales, showNet],
  );

  const currOrders = currSales.length;

  const prevOrders = prevSales.length;

  const currAvg = currOrders > 0 ? currRevenue / currOrders : 0;

  const prevAvg = prevOrders > 0 ? prevRevenue / prevOrders : 0;

  const currTax = useMemo(
    () => currSales.reduce((a, s) => a + parseNumeric(s.tax), 0),
    [currSales],
  );

  const currRefundedSales = useMemo(
    () => currSales.filter((s) => !!(s as any).refundedAt),
    [currSales],
  );

  const currRefundTotal = useMemo(
    () => currRefundedSales.reduce((a, s) => a + parseNumeric(s.total), 0),
    [currRefundedSales],
  );

  const currRefundCount = currRefundedSales.length;

  const prevRefundedSales = useMemo(
    () => prevSales.filter((s) => !!(s as any).refundedAt),
    [prevSales],
  );

  const prevRefundTotal = useMemo(
    () => prevRefundedSales.reduce((a, s) => a + parseNumeric(s.total), 0),
    [prevRefundedSales],
  );

  const currNetRevenue = currRevenue - currRefundTotal;

  const prevNetRevenue = prevRevenue - prevRefundTotal;

  const revPct =
    prevNetRevenue > 0 ? ((currNetRevenue - prevNetRevenue) / prevNetRevenue) * 100 : 0;

  const ordPct = prevOrders > 0 ? ((currOrders - prevOrders) / prevOrders) * 100 : 0;

  const avgPct = prevAvg > 0 ? ((currAvg - prevAvg) / prevAvg) * 100 : 0;

  const trendData = useMemo(() => {
    if (range.isDay) {
      const curr: Record<number, { revenue: number; orders: number }> = {};
      const prev: Record<number, { revenue: number; orders: number }> = {};
      for (let h = 0; h < 24; h++) {
        curr[h] = { revenue: 0, orders: 0 };
        prev[h] = { revenue: 0, orders: 0 };
      }
      currSales.forEach((s) => {
        const h = new Date(s.createdAt!).getHours();
        if (!(s as any).refundedAt) curr[h].revenue += rev(s);
        curr[h].orders++;
      });
      prevSales.forEach((s) => {
        const h = new Date(s.createdAt!).getHours();
        if (!(s as any).refundedAt) prev[h].revenue += rev(s);
        prev[h].orders++;
      });
      return Array.from({ length: 24 }, (_, h) => ({
        label: h % 6 === 0 ? `${h}:00` : h % 3 === 0 ? `${h}h` : "",
        fullLabel: `${String(h).padStart(2, "0")}:00`,
        revenue: curr[h].revenue,
        orders: curr[h].orders,
        prevRevenue: prev[h].revenue,
        prevOrders: prev[h].orders,
      }));
    } else {
      const days = eachDayOfInterval({ start: range.s, end: range.e });
      const diffDays = differenceInDays(range.e, range.s);
      return days.map((day, _i) => {
        const dayStart = startOfDay(day);
        const dayEnd = endOfDay(day);
        const prevDay = addDays(dayStart, -diffDays - 1);
        const prevDayEnd = endOfDay(prevDay);
        const cs = currSales.filter((s) =>
          isWithinInterval(new Date(s.createdAt!), { start: dayStart, end: dayEnd }),
        );
        const ps = prevSales.filter((s) =>
          isWithinInterval(new Date(s.createdAt!), { start: startOfDay(prevDay), end: prevDayEnd }),
        );
        return {
          label: format(day, diffDays > 14 ? "M/d" : "EEE M/d"),
          fullLabel: format(day, "EEEE, MMM d"),
          revenue: cs.filter((s) => !(s as any).refundedAt).reduce((a, s) => a + rev(s), 0),
          orders: cs.length,
          prevRevenue: ps.filter((s) => !(s as any).refundedAt).reduce((a, s) => a + rev(s), 0),
          prevOrders: ps.length,
        };
      });
    }
  }, [currSales, prevSales, range, showNet]);

  const hourlyData = useMemo(() => {
    const h: Record<number, number> = {};
    for (let i = 0; i < 24; i++) h[i] = 0;
    currSales.forEach((s) => {
      h[new Date(s.createdAt!).getHours()] += 1;
    });
    const max = Math.max(...Object.values(h), 1);
    return Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      label: `${i}:00`,
      sales: h[i],
      intensity: h[i] / max,
    }));
  }, [currSales]);

  const bestHour = hourlyData.reduce((a, b) => (b.sales > a.sales ? b : a), hourlyData[0]);

  const nonRefundedCurrSales = useMemo(
    () => currSales.filter((s) => !(s as any).refundedAt),
    [currSales],
  );

  const productData = useMemo(() => {
    const counts: Record<string, { qty: number; revenue: number }> = {};
    nonRefundedCurrSales.forEach((s) => {
      ((s.items as any[]) || []).forEach((item) => {
        const name = item.product?.name || item.name || item.title || "Unknown";
        if (name === "Unknown") return;
        if (!counts[name]) counts[name] = { qty: 0, revenue: 0 };
        counts[name].qty += item.quantity || 1;
        const p = parseNumeric(item.size?.price ?? item.product?.price ?? item.price ?? 0);
        const m = (item.modifiers || []).reduce(
          (a: number, mod: any) => a + parseNumeric(mod.price),
          0,
        );
        counts[name].revenue += (p + m) * (item.quantity || 1);
      });
    });
    return Object.entries(counts)
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => (prodSort === "qty" ? b.qty - a.qty : b.revenue - a.revenue));
  }, [nonRefundedCurrSales, prodSort]);

  const categoryData = useMemo(() => {
    const cats: Record<string, { revenue: number; orders: number }> = {};
    nonRefundedCurrSales.forEach((s) => {
      ((s.items as any[]) || []).forEach((item) => {
        const productId = item.product?.id ?? item.productId;
        const liveCat = productId != null ? productCategoryMap.get(productId) : undefined;
        const cat = liveCat ?? item.product?.category ?? item.category ?? "Uncategorized";
        if (!cats[cat]) cats[cat] = { revenue: 0, orders: 0 };
        const p = parseNumeric(item.size?.price ?? item.product?.price ?? item.price ?? 0);
        const m = (item.modifiers || []).reduce(
          (a: number, mod: any) => a + parseNumeric(mod.price),
          0,
        );
        cats[cat].revenue += (p + m) * (item.quantity || 1);
        cats[cat].orders += item.quantity || 1;
      });
    });
    return Object.entries(cats)
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [nonRefundedCurrSales, productCategoryMap]);

  const dowData = useMemo(() => {
    const d: Record<number, { revenue: number; orders: number }> = {};
    for (let i = 0; i < 7; i++) d[i] = { revenue: 0, orders: 0 };
    currSales.forEach((s) => {
      const day = getDay(new Date(s.createdAt!));
      d[day].revenue += rev(s);
      d[day].orders++;
    });
    return DOW.map((label, i) => ({ label, ...d[i] }));
  }, [currSales, showNet]);

  const paymentData = useMemo(() => {
    const p: Record<string, { count: number; revenue: number }> = {};
    currSales.forEach((s) => {
      const method = s.paymentMethod || "cash";
      if (!p[method]) p[method] = { count: 0, revenue: 0 };
      p[method].count++;
      p[method].revenue += rev(s);
    });
    return Object.entries(p).map(([name, v]) => ({
      name: name === "online" ? "Online" : "Cash",
      ...v,
    }));
  }, [currSales, showNet]);

  const insights = useMemo(() => {
    const list: { icon: any; text: string; color: string }[] = [];
    if (prevNetRevenue > 0) {
      const dir = currNetRevenue >= prevNetRevenue ? "up" : "down";
      list.push({
        icon: TrendingUp,
        text: `Net revenue is ${dir} ${Math.abs(revPct).toFixed(1)}% vs the previous period (${formatCurrency(prevNetRevenue, currency)} → ${formatCurrency(currNetRevenue, currency)}).`,
        color:
          currNetRevenue >= prevNetRevenue
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "bg-rose-500/10 text-rose-600",
      });
    }
    if (currRefundCount > 0) {
      const refundRate = currOrders > 0 ? ((currRefundCount / currOrders) * 100).toFixed(1) : "0";
      list.push({
        icon: RotateCcw,
        text: `${currRefundCount} refund${currRefundCount !== 1 ? "s" : ""} were processed this period totalling ${formatCurrency(currRefundTotal, currency)} — a ${refundRate}% refund rate.`,
        color:
          currRefundCount > 0
            ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
            : "bg-secondary/40 text-muted-foreground",
      });
    }
    if (productData[0]) {
      list.push({
        icon: Package,
        text: `${terminology.bestSellerLabel}: "${productData[0].name}" — ${productData[0].qty} ${terminology.itemUnit}${productData[0].qty !== 1 ? "s" : ""}, generating ${formatCurrency(productData[0].revenue, currency)}.`,
        color: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      });
    }
    if (bestHour?.sales > 0) {
      list.push({
        icon: Clock,
        text: `Your peak hour is ${bestHour.label} with ${bestHour.sales} ${terminology.orderLabel}${bestHour.sales !== 1 ? "s" : ""}. Consider extra staffing during this time.`,
        color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      });
    }
    const bestDow = dowData.reduce((a, b) => (b.revenue > a.revenue ? b : a), dowData[0]);
    if (bestDow?.revenue > 0) {
      list.push({
        icon: BarChart3,
        text: `${bestDow.label}day is your strongest day of the week with ${formatCurrency(bestDow.revenue, currency)} in revenue.`,
        color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      });
    }
    if (categoryData.length > 1) {
      list.push({
        icon: Tag,
        text: `"${categoryData[0].name}" is your top-grossing category at ${formatCurrency(categoryData[0].revenue, currency)}, followed by "${categoryData[1].name}" at ${formatCurrency(categoryData[1].revenue, currency)}.`,
        color: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
      });
    }
    return list;
  }, [
    currNetRevenue,
    prevNetRevenue,
    revPct,
    currRefundCount,
    currRefundTotal,
    currOrders,
    productData,
    bestHour,
    dowData,
    categoryData,
    currency,
  ]);

  const rangeLabel =
    preset === "today"
      ? "today"
      : preset === "yesterday"
        ? "yesterday"
        : preset === "7d"
          ? "last-7d"
          : preset === "30d"
            ? "last-30d"
            : "custom";

  const yFmt = (v: number) => {
    if (metric === "revenue") {
      if (v >= 1_000_000) return `${currency}${(v / 1_000_000).toFixed(1)}M`;
      if (v >= 1_000) return `${currency}${(v / 1_000).toFixed(0)}k`;
      return `${currency}${v}`;
    }
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
    return String(v);
  };

  const ttFmt = (v: number) => (metric === "revenue" ? formatCurrency(v, currency) : String(v));

  return {
    sales,
    _isLoading,
    settings,
    products,
    productCategoryMap,
    isFree,
    currency,
    terminology,
    CurrencyIcon,
    preset,
    setPreset,
    customRange,
    setCustomRange,
    customOpen,
    setCustomOpen,
    metric,
    setMetric,
    chartKind,
    setChartKind,
    prodSort,
    setProdSort,
    showNet,
    setShowNet,
    showComparison,
    setShowComparison,
    range,
    currSales,
    prevSales,
    rev,
    currRevenue,
    prevRevenue,
    currOrders,
    prevOrders,
    currAvg,
    prevAvg,
    currTax,
    currRefundedSales,
    currRefundTotal,
    currRefundCount,
    prevRefundedSales,
    prevRefundTotal,
    currNetRevenue,
    prevNetRevenue,
    revPct,
    ordPct,
    avgPct,
    trendData,
    hourlyData,
    bestHour,
    nonRefundedCurrSales,
    productData,
    categoryData,
    dowData,
    paymentData,
    insights,
    rangeLabel,
    yFmt,
    ttFmt,
  };
}

export type AnalyticsController = ReturnType<typeof useAnalyticsController>;
