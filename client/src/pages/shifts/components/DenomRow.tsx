import { formatCurrency } from "@/lib/format";
import { Minus, Plus } from "lucide-react";

export function DenomRow({
  denom,
  count,
  currency,
  onInc,
  onDec,
}: {
  denom: number;
  count: number;
  currency: string;
  onInc: () => void;
  onDec: () => void;
}) {
  return (
    <div className="bg-secondary/40 rounded-xl p-2 flex flex-col items-center gap-1">
      <p className="text-[10px] font-bold text-muted-foreground">
        {currency}
        {denom}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={onDec}
          className="h-6 w-6 rounded-lg bg-background border border-border hover:bg-muted flex items-center justify-center text-sm font-bold transition-colors"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span className="w-7 text-center text-sm font-bold tabular-nums">{count}</span>
        <button
          onClick={onInc}
          className="h-6 w-6 rounded-lg bg-background border border-border hover:bg-muted flex items-center justify-center text-sm font-bold transition-colors"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
      <p className="text-[9px] text-muted-foreground tabular-nums">
        {count > 0 ? formatCurrency(count * denom, currency) : "—"}
      </p>
    </div>
  );
}
