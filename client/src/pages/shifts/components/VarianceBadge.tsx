import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle } from "lucide-react";

export function VarianceBadge({ variance, currency }: { variance: number; currency: string }) {
  if (Math.abs(variance) < 0.01) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Balanced</span>
      </div>
    );
  }
  const isOver = variance > 0;
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-xl border",
        isOver ? "bg-emerald-500/10 border-emerald-500/20" : "bg-rose-500/10 border-rose-500/20",
      )}
    >
      <AlertTriangle className={cn("h-3.5 w-3.5", isOver ? "text-emerald-500" : "text-rose-500")} />
      <span
        className={cn(
          "text-xs font-bold",
          isOver ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500",
        )}
      >
        {isOver ? "Over" : "Short"} by {formatCurrency(Math.abs(variance), currency)}
      </span>
    </div>
  );
}
