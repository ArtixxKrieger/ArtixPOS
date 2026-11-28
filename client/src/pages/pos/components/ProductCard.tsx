import { formatCurrency } from "@/lib/format";
import { Package, Plus } from "lucide-react";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { type ProductCardProps } from "../types";

export const ProductCard = memo(function ProductCard({
  product,
  onClick,
  addToCartLabel,
  currency,
}: ProductCardProps) {
  const { t } = useTranslation();
  return (
    <button
      data-testid={`product-card-${product.id}`}
      onClick={() => onClick(product)}
      className="group text-left bg-card rounded-3xl shadow-sm border border-border/30 overflow-hidden hover:shadow-xl hover:-translate-y-1 active:scale-[0.97] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <div
        className={[
          "pos-card-sweep aspect-square bg-gradient-to-br from-secondary/60 to-muted/30 flex items-center justify-center relative overflow-hidden",
          product.trackStock && product.stock === 0 ? "opacity-50" : "",
        ].join(" ")}
      >
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <Package
          className="h-14 w-14 md:h-16 md:w-16 text-primary/25 group-hover:scale-110 group-hover:text-primary/40 transition-all duration-500"
          strokeWidth={1.2}
        />
        <div
          aria-label={addToCartLabel}
          className="absolute bottom-2 right-2 h-7 w-7 rounded-full bg-primary/90 flex items-center justify-center opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-300 shadow-lg"
        >
          <Plus className="h-3.5 w-3.5 text-white" />
        </div>
        {product.trackStock &&
          typeof product.stock === "number" &&
          product.stock <= Math.max(0, product.lowStockThreshold ?? 5) && (
            <div
              className={[
                "absolute top-2 left-2 px-2 py-1 rounded-full text-[9px] font-bold tracking-wide backdrop-blur-sm border shadow-sm",
                product.stock === 0
                  ? "bg-rose-500/90 text-white border-rose-300/30"
                  : "bg-amber-500/90 text-white border-amber-300/30",
              ].join(" ")}
            >
              {product.stock === 0 ? t("pos.outOfStock") : `${product.stock} ${t("pos.left")}`}
            </div>
          )}
      </div>
      <div className="p-3">
        <h3
          className={[
            "font-bold text-sm leading-tight mb-1.5 group-hover:text-primary transition-colors line-clamp-2",
            product.trackStock && product.stock === 0 ? "text-muted-foreground/60" : "",
          ].join(" ")}
        >
          {product.name}
        </h3>
        <div className="flex items-center justify-between gap-1">
          <p
            className={[
              "font-black text-base tabular-nums",
              product.trackStock && product.stock === 0
                ? "text-muted-foreground/50"
                : "text-primary",
            ].join(" ")}
          >
            {Array.isArray(product.sizes) && product.sizes.length > 0
              ? `${formatCurrency(product.sizes[0].price, currency)}+`
              : formatCurrency(product.price, currency)}
          </p>
        </div>
        {product.category && (
          <p className="text-[10px] text-muted-foreground/60 mt-1 font-medium">
            {product.category}
          </p>
        )}
      </div>
    </button>
  );
});
