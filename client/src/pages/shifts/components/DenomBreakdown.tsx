import { formatCurrency } from "@/lib/format";
import { ALL_DENOMS } from "../constants";
import { parseDenoms } from "../utils";

export function DenomBreakdown({
  json,
  currency,
}: {
  json: string | null | undefined;
  currency: string;
}) {
  const d = parseDenoms(json);
  const entries = ALL_DENOMS.filter((v) => (d[v] || 0) > 0);
  if (entries.length === 0)
    return <p className="text-xs text-muted-foreground italic">No denomination data</p>;
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {entries.map((v) => (
        <div
          key={v}
          className="bg-secondary/40 rounded-lg px-2 py-1.5 flex items-center justify-between"
        >
          <span className="text-[10px] text-muted-foreground">
            {currency}
            {v} ×{d[v]}
          </span>
          <span className="text-[10px] font-bold tabular-nums">
            {formatCurrency(d[v] * v, currency)}
          </span>
        </div>
      ))}
    </div>
  );
}
