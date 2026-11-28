import { FreeAnalyticsView } from "./components/FreeAnalyticsView";
import { AnalyticsHeader } from "./components/AnalyticsHeader";
import { AnalyticsStatsGrid } from "./components/AnalyticsStatsGrid";
import { AnalyticsControls } from "./components/AnalyticsControls";
import { RevenueChartCard } from "./components/RevenueChartCard";
import { ProductsHoursGrid } from "./components/ProductsHoursGrid";
import { StaffPaymentsGrid } from "./components/StaffPaymentsGrid";
import { CategoryBreakdownCard } from "./components/CategoryBreakdownCard";
import { InsightsCard } from "./components/InsightsCard";
import { useAnalyticsController } from "./hooks/use-analytics-controller";

export default function Analytics() {
  const ctl = useAnalyticsController();
  const { sales, isFree, currency, terminology } = ctl;

  if (isFree) {
    return <FreeAnalyticsView sales={sales} currency={currency} terminology={terminology} />;
  }

  return (
    <div className="space-y-5 page-enter pb-24 md:pb-8">
      {}
      <AnalyticsHeader ctl={ctl} />

      <AnalyticsStatsGrid ctl={ctl} />

      <AnalyticsControls ctl={ctl} />

      <RevenueChartCard ctl={ctl} />

      <ProductsHoursGrid ctl={ctl} />

      <StaffPaymentsGrid ctl={ctl} />

      <CategoryBreakdownCard ctl={ctl} />

      <InsightsCard ctl={ctl} />
    </div>
  );
}
