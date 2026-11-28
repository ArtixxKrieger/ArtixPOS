import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import { History, TrendingUp, TrendingDown, Boxes } from "lucide-react";
import type { ProductsController } from "../hooks/use-products-controller";

export function StockHistoryDialog({ ctl }: { ctl: ProductsController }) {
  const { stockHistoryProduct, setStockHistoryProduct, stockLogs } = ctl;

  return (
    <Dialog open={!!stockHistoryProduct} onOpenChange={(v) => !v && setStockHistoryProduct(null)}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-primary" />
            Stock History — {stockHistoryProduct?.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-1 max-h-96 overflow-y-auto -mx-1 px-1">
          {stockLogs.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              <History className="h-8 w-8 mx-auto mb-2 opacity-20" />
              <p className="text-sm font-medium">No stock changes yet</p>
              <p className="text-xs mt-1 opacity-70">
                Stock changes will appear here after restocks or adjustments
              </p>
            </div>
          ) : (
            stockLogs.map((log) => {
              const isIncrease = log.delta > 0;
              const isDecrease = log.delta < 0;
              const REASON_LABELS: Record<string, string> = {
                manual: "Manual adjustment",
                sale: "Sale deduction",
                restock: "Restock",
                adjustment: "Adjustment",
              };
              return (
                <div
                  key={log.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/30 transition-colors"
                  data-testid={`stock-log-${log.id}`}
                >
                  <div
                    className={[
                      "h-8 w-8 rounded-xl flex items-center justify-center shrink-0",
                      isIncrease ? "bg-emerald-500/10" : isDecrease ? "bg-rose-500/10" : "bg-muted",
                    ].join(" ")}
                  >
                    {isIncrease ? (
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : isDecrease ? (
                      <TrendingDown className="h-3.5 w-3.5 text-rose-500" />
                    ) : (
                      <Boxes className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={[
                          "text-sm font-bold tabular-nums",
                          isIncrease
                            ? "text-emerald-600 dark:text-emerald-400"
                            : isDecrease
                              ? "text-rose-500"
                              : "text-foreground",
                        ].join(" ")}
                      >
                        {isIncrease ? "+" : ""}
                        {log.delta}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {log.previousStock} → {log.newStock}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                      {REASON_LABELS[log.reason ?? "manual"] ?? log.reason}
                      {log.note && ` · ${log.note}`}
                    </p>
                  </div>
                  <p className="text-[10px] text-muted-foreground/50 shrink-0 text-right">
                    {log.createdAt ? format(new Date(log.createdAt), "MMM d, h:mm a") : ""}
                  </p>
                </div>
              );
            })
          )}
        </div>

        <div className="pt-1 border-t border-border/40">
          <p className="text-[10px] text-muted-foreground/50 text-center">
            Showing last {stockLogs.length} change{stockLogs.length !== 1 ? "s" : ""}
            {stockHistoryProduct && ` · Current stock: ${stockHistoryProduct.stock ?? 0}`}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
