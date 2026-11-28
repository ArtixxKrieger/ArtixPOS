import { cn } from "@/lib/utils";
import { Minus, ArrowUpRight, ArrowDownRight } from "lucide-react";

export function GrowthBadge({ pct, absolute }: { pct?: number; absolute?: number }) {
  const val = pct ?? absolute ?? 0;
  const up = val >= 0;
  if (val === 0)
    return (
      <span className="text-[10px] text-muted-foreground/50 mt-1 flex items-center gap-0.5">
        <Minus className="h-2.5 w-2.5" /> No change
      </span>
    );
  return (
    <span
      className={cn(
        "text-[10px] font-semibold mt-1 flex items-center gap-0.5",
        up ? "text-emerald-500" : "text-rose-500",
      )}
    >
      {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {pct !== undefined
        ? `${Math.abs(pct).toFixed(1)}% vs prev`
        : `${absolute! > 0 ? "+" : ""}${absolute} vs prev`}
    </span>
  );
}
