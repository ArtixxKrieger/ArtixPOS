import { Lightbulb } from "lucide-react";
import { InsightCard } from "./InsightCard";
import type { AnalyticsController } from "../hooks/use-analytics-controller";

export function InsightsCard({ ctl }: { ctl: AnalyticsController }) {
  const { insights } = ctl;

  return (
    insights.length > 0 && (
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/20 flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <Lightbulb className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <span className="font-semibold text-sm">Smart Insights</span>
          <span className="ml-auto text-[10px] text-muted-foreground bg-secondary/60 px-2 py-0.5 rounded-lg">
            {insights.length}
          </span>
        </div>
        <div className="p-4 grid sm:grid-cols-2 gap-2.5">
          {insights.map((ins, i) => (
            <InsightCard key={i} icon={ins.icon} text={ins.text} color={ins.color} />
          ))}
        </div>
      </div>
    )
  );
}
