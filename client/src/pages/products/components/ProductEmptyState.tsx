import { formatCurrency } from "@/lib/format";
import {
  Package,
  CalendarClock,
  Boxes,
  AlertTriangle,
  Check,
  X,
  History,
  Edit2,
  Trash2,
} from "lucide-react";
import { getExpiryStatus } from "../utils";
import type { ProductsController } from "../hooks/use-products-controller";

export function ProductEmptyState({ ctl }: { ctl: ProductsController }) {
  const {
    search,
    pendingDeleteId,
    setPendingDeleteId,
    setStockHistoryProduct,
    requestDelete,
    confirmDelete,
    currency,
    filtered,
    openEdit,
  } = ctl;

  return filtered.length === 0 ? (
    <div className="glass-card rounded-3xl py-16 text-center flex flex-col items-center gap-3">
      <div className="h-16 w-16 rounded-full bg-muted/40 flex items-center justify-center">
        <Package className="h-8 w-8 opacity-25" strokeWidth={1.5} />
      </div>
      <p className="font-bold text-base">{search ? "No results found" : "No products yet"}</p>
      <p className="text-sm text-muted-foreground/70">
        {search ? `No products match "${search}"` : "Tap 'Add Item' to add your first product"}
      </p>
    </div>
  ) : (
    <div className="space-y-2.5 stagger-children">
      {filtered.map((product) => (
        <div
          key={product.id}
          data-testid={`product-row-${product.id}`}
          className="bg-card rounded-2xl border border-border/30 px-4 py-3.5 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow animate-fade-scale card-press"
        >
          {}
          <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Package className="h-5 w-5 text-primary/60" strokeWidth={1.5} />
          </div>

          {}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="font-bold text-sm leading-tight truncate">{product.name || ""}</p>
              {(product as any).requiresPrescription && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-violet-500/15 text-violet-600 dark:text-violet-400 shrink-0">
                  Rx
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="bg-secondary/80 px-2 py-0.5 rounded-full text-[10px] font-semibold text-muted-foreground">
                {product.category || "General"}
              </span>
              {product.sku && (
                <span className="text-[10px] text-muted-foreground/50 font-mono">
                  {product.sku}
                </span>
              )}
              {(product.sizes as any[])?.length > 0 && (
                <span className="text-[10px] text-muted-foreground/60 font-medium">
                  {(product.sizes as any[]).length} sizes
                </span>
              )}
              {(() => {
                const status = getExpiryStatus((product as any).expiryDate);
                if (!status) return null;
                return (
                  <span
                    className={[
                      "text-[10px] font-bold flex items-center gap-0.5",
                      status.color,
                    ].join(" ")}
                  >
                    <CalendarClock className="h-3 w-3" />
                    {status.label}
                  </span>
                );
              })()}
            </div>
            {product.trackStock && (
              <div className="flex items-center gap-1 mt-1">
                <Boxes className="h-3 w-3 text-muted-foreground/40 shrink-0" />
                <span
                  className={[
                    "text-[10px] font-semibold",
                    (product.stock ?? 0) === 0
                      ? "text-rose-500"
                      : typeof product.stock === "number" &&
                          typeof product.lowStockThreshold === "number" &&
                          product.stock <= product.lowStockThreshold
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground/60",
                  ].join(" ")}
                >
                  {product.stock ?? 0} in stock
                  {typeof product.stock === "number" &&
                  typeof product.lowStockThreshold === "number" &&
                  product.stock <= product.lowStockThreshold &&
                  product.stock > 0
                    ? " · Low"
                    : (product.stock ?? 0) === 0
                      ? " · Out of stock"
                      : ""}
                </span>
              </div>
            )}
          </div>

          {}
          <div className="text-right shrink-0">
            <p className="font-black text-base text-primary tabular-nums">
              {formatCurrency(product.price || "0", currency)}
            </p>
            {(product.sizes as any[])?.length > 0 && (
              <p className="text-[10px] text-muted-foreground font-medium">base</p>
            )}
            {product.trackStock &&
              typeof product.stock === "number" &&
              typeof product.lowStockThreshold === "number" &&
              product.stock <= product.lowStockThreshold && (
                <AlertTriangle
                  className={[
                    "h-3.5 w-3.5 mt-1 mx-auto",
                    product.stock === 0 ? "text-rose-500" : "text-amber-500",
                  ].join(" ")}
                />
              )}
          </div>

          {}
          <div className="flex items-center gap-1 shrink-0 ml-1">
            {pendingDeleteId === product.id ? (
              <>
                <button
                  className="h-9 w-9 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center transition-colors hover:bg-destructive/20"
                  onClick={() => confirmDelete(product.id)}
                  data-testid={`button-confirm-delete-${product.id}`}
                  title="Confirm delete"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  className="h-9 w-9 rounded-xl hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
                  onClick={() => setPendingDeleteId(null)}
                  data-testid={`button-cancel-delete-${product.id}`}
                  title="Cancel"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <>
                {product.trackStock && (
                  <button
                    className="h-9 w-9 rounded-xl hover:bg-violet-500/10 hover:text-violet-600 flex items-center justify-center text-muted-foreground/60 transition-colors"
                    onClick={() => setStockHistoryProduct(product)}
                    data-testid={`button-stock-history-${product.id}`}
                    title="Stock history"
                  >
                    <History className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  className="h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary flex items-center justify-center text-muted-foreground transition-colors"
                  onClick={() => openEdit(product)}
                  data-testid={`button-edit-${product.id}`}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  className="h-9 w-9 rounded-xl hover:bg-destructive/10 hover:text-destructive flex items-center justify-center text-muted-foreground/60 transition-colors"
                  onClick={() => requestDelete(product.id)}
                  data-testid={`button-delete-${product.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
