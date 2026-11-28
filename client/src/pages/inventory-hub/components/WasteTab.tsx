import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { Plus, Trash2 } from "lucide-react";
import { REASON_ICONS_COMPONENT, WASTE_REASONS } from "../constants";
import { type WasteEntry } from "../types";
import { safeFormatDate } from "../utils";

export function WasteTab({
  logs,
  currency,
  onAdd,
}: {
  logs: WasteEntry[];
  currency: string;
  onAdd: () => void;
}) {
  const totalCost = logs.reduce((s, e) => s + Number(e.costImpact || 0), 0);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground min-w-0">
          Total:{" "}
          <span className="font-bold text-rose-500">{formatCurrency(totalCost, currency)}</span>
        </p>
        <Button onClick={onAdd} size="sm" className="shrink-0" data-testid="button-log-waste">
          <Plus className="h-4 w-4 mr-1" /> Log Waste
        </Button>
      </div>

      <div className="space-y-2">
        {logs.length === 0 && (
          <div className="glass-card rounded-2xl p-8 text-center">
            <Trash2 className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No waste entries yet.</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Log expired, damaged, or spoiled items to track shrinkage costs.
            </p>
          </div>
        )}
        {logs.map((entry) => {
          const ReasonIcon = REASON_ICONS_COMPONENT[entry.reason] ?? Trash2;
          return (
            <div key={entry.id} className="glass-card rounded-xl p-3 flex items-center gap-3">
              <span className="text-xl shrink-0">
                <ReasonIcon className="h-5 w-5 text-muted-foreground/60" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm">{entry.itemName}</p>
                  <Badge variant="outline" className="text-[10px] h-4 px-1.5 shrink-0">
                    {WASTE_REASONS.find((r) => r.value === entry.reason)?.label ?? entry.reason}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {entry.quantity} {entry.unit ?? "pcs"} · {safeFormatDate(entry.createdAt)}
                  {entry.note && ` · ${entry.note}`}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-rose-500">
                  -{formatCurrency(entry.costImpact, currency)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
