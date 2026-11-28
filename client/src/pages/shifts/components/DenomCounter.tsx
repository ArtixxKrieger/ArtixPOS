import { formatCurrency } from "@/lib/format";
import { DenomRow } from "./DenomRow";
import { BILLS, COINS } from "../constants";
import { type DenomMap } from "../types";
import { denomTotal } from "../utils";

export function DenomCounter({
  value,
  onChange,
  currency,
}: {
  value: DenomMap;
  onChange: (v: DenomMap) => void;
  currency: string;
}) {
  const total = denomTotal(value);
  return (
    <div className="space-y-3">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Bills</p>
      <div className="grid grid-cols-3 gap-2">
        {BILLS.map((bill) => (
          <DenomRow
            key={bill}
            denom={bill}
            count={value[bill] || 0}
            currency={currency}
            onInc={() => onChange({ ...value, [bill]: (value[bill] || 0) + 1 })}
            onDec={() => onChange({ ...value, [bill]: Math.max(0, (value[bill] || 0) - 1) })}
          />
        ))}
      </div>
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Coins</p>
      <div className="grid grid-cols-3 gap-2">
        {COINS.map((coin) => (
          <DenomRow
            key={coin}
            denom={coin}
            count={value[coin] || 0}
            currency={currency}
            onInc={() => onChange({ ...value, [coin]: (value[coin] || 0) + 1 })}
            onDec={() => onChange({ ...value, [coin]: Math.max(0, (value[coin] || 0) - 1) })}
          />
        ))}
      </div>
      <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 text-center">
        <p className="text-[10px] text-muted-foreground mb-0.5">Total Cash</p>
        <p className="text-2xl font-black text-primary tabular-nums">
          {formatCurrency(total, currency)}
        </p>
      </div>
    </div>
  );
}
