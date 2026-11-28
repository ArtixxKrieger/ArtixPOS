import { cn } from "@/lib/utils";
import { ToggleGroup } from "./ToggleGroup";
import { type ChartKind, type Metric } from "../types";
import type { AnalyticsController } from "../hooks/use-analytics-controller";

export function AnalyticsControls({ ctl }: { ctl: AnalyticsController }) {
  const {
    metric,
    setMetric,
    chartKind,
    setChartKind,
    showNet,
    setShowNet,
    showComparison,
    setShowComparison,
  } = ctl;

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <ToggleGroup
        value={metric}
        onChange={(v) => setMetric(v as Metric)}
        options={[
          { value: "revenue", label: "Revenue" },
          { value: "orders", label: "Orders" },
        ]}
      />
      <ToggleGroup
        value={chartKind}
        onChange={(v) => setChartKind(v as ChartKind)}
        options={[
          { value: "area", label: "Area" },
          { value: "bar", label: "Bar" },
          { value: "line", label: "Line" },
        ]}
      />
      <ToggleGroup
        value={showNet ? "net" : "gross"}
        onChange={(v) => setShowNet(v === "net")}
        options={[
          { value: "gross", label: "Gross" },
          { value: "net", label: "Net" },
        ]}
      />
      <button
        onClick={() => setShowComparison((v) => !v)}
        className={cn(
          "flex rounded-xl border border-border/30 items-center px-2.5 py-1 text-[10px] font-semibold transition-all duration-200",
          showComparison
            ? "bg-primary/10 text-primary border-primary/20"
            : "bg-secondary/60 dark:bg-white/5 text-muted-foreground dark:text-white/45 hover:text-foreground dark:hover:text-white/80",
        )}
      >
        Compare period
      </button>
    </div>
  );
}
