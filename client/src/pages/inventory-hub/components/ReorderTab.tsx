import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { Zap, CheckCircle2, Clock, Box, Flame, TrendingDown, AlertCircle } from "lucide-react";
import { useState } from "react";
import { type ReorderSuggestion } from "../types";

export function ReorderTab({
  suggestions,
  isLoading: _isLoading,
  currency: _currency,
  isFoodBeverage,
}: {
  suggestions: ReorderSuggestion[];
  isLoading: boolean;
  currency: string;
  isFoodBeverage?: boolean;
}) {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const allSelected = suggestions.length > 0 && selected.size === suggestions.length;
  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(suggestions.map((s) => s.productId)));
  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  const generatePoMutation = useMutation({
    mutationFn: (items: typeof suggestions) => {
      const grouped = new Map<number | null, typeof suggestions>();
      for (const s of items) {
        const key = s.preferredSupplierId;
        const arr = grouped.get(key) ?? [];
        arr.push(s);
        grouped.set(key, arr);
      }
      const promises = [...grouped.entries()].map(([supplierId, group]) =>
        apiRequest("POST", "/api/inventory/generate-reorder-po", {
          supplierId,
          items: group.map((s) => ({
            productId: isFoodBeverage ? null : s.productId,
            productName: s.productName,
            quantity: s.suggestedOrderQty,
            unitCost: s.unitCost ?? "0",
          })),
        }),
      );
      return Promise.all(promises);
    },
    onSuccess: (results) => {
      queryClient.invalidateQueries({ queryKey: ["/api/purchases"] });
      setSelected(new Set());
    },
    onError: () => {},
  });

  const selectedItems = suggestions.filter((s) => selected.has(s.productId));

  const urgencyColor = (days: number) => {
    if (days === 0) return "text-red-500";
    if (days <= 3) return "text-rose-500";
    if (days <= 7) return "text-amber-500";
    return "text-yellow-500";
  };

  const urgencyBg = (days: number) => {
    if (days === 0) return "bg-red-500/10 border border-red-500/20";
    if (days <= 3) return "bg-rose-500/10 border border-rose-500/20";
    if (days <= 7) return "bg-amber-500/10 border border-amber-500/20";
    return "bg-yellow-500/10 border border-yellow-500/20";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {suggestions.length} item{suggestions.length !== 1 ? "s" : ""} need restocking
        </p>
        <div className="flex gap-2 flex-wrap">
          {suggestions.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={toggleAll}
              className="flex-1 sm:flex-none"
              data-testid="button-select-all-reorder"
            >
              {allSelected ? "Deselect All" : "Select All"}
            </Button>
          )}
          {selected.size > 0 && (
            <Button
              size="sm"
              onClick={() => generatePoMutation.mutate(selectedItems)}
              disabled={generatePoMutation.isPending}
              className="flex-1 sm:flex-none"
              data-testid="button-generate-po"
            >
              <Zap className="h-3.5 w-3.5 mr-1" />
              {generatePoMutation.isPending ? "Creating..." : `Generate PO (${selected.size})`}
            </Button>
          )}
        </div>
      </div>

      {suggestions.length === 0 && (
        <div className="glass-card rounded-2xl p-8 text-center">
          <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            All tracked items are above their reorder threshold.
          </p>
        </div>
      )}

      <div className="space-y-2">
        {suggestions.map((s) => (
          <div
            key={s.productId}
            data-testid={`reorder-row-${s.productId}`}
            onClick={() => toggle(s.productId)}
            className={[
              "glass-card rounded-xl p-3 cursor-pointer transition-all",
              selected.has(s.productId) ? "ring-2 ring-primary ring-inset" : "hover:bg-muted/30",
            ].join(" ")}
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <input
                type="checkbox"
                checked={selected.has(s.productId)}
                onChange={() => toggle(s.productId)}
                className="h-4 w-4 rounded accent-primary shrink-0"
                onClick={(e) => e.stopPropagation()}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="font-semibold text-sm">{s.productName}</p>
                  {s.preferredSupplierName && (
                    <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground shrink-0">
                      via {s.preferredSupplierName}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div
                  className={[
                    "text-center px-2 py-1 rounded-lg text-xs font-bold min-w-[40px]",
                    urgencyBg(s.daysOfStockLeft),
                    urgencyColor(s.daysOfStockLeft),
                  ].join(" ")}
                >
                  <Clock className="h-3 w-3 mx-auto mb-0.5" />
                  {s.daysOfStockLeft >= 999 ? "N/A" : `${s.daysOfStockLeft}d`}
                </div>
                <div className="text-right min-w-[36px]">
                  <p className="text-sm font-bold text-primary tabular-nums">
                    ×{s.suggestedOrderQty}
                  </p>
                  <p className="text-[10px] text-muted-foreground">order</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-x-3 gap-y-1 mt-1.5 ml-6 flex-wrap">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Box className="h-3 w-3 shrink-0" /> {s.currentStock} in stock
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Flame className="h-3 w-3 shrink-0" /> {s.soldLast30Days} / 30d
              </span>
              {s.avgDailySales > 0 && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <TrendingDown className="h-3 w-3 shrink-0" /> {s.avgDailySales}/day
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {suggestions.length > 0 && (
        <div className="glass-card rounded-xl p-3 flex items-start gap-2 text-xs text-muted-foreground">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>
            Suggestions based on 30-day sales velocity × 14-day reorder window × 1.2× safety factor.
          </span>
        </div>
      )}
    </div>
  );
}
