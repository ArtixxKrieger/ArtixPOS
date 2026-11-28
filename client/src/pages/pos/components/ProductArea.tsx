import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Barcode, Camera, Package } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { PosController } from "../hooks/use-pos-controller";

export function ProductArea({ ctl }: { ctl: PosController }) {
  const {
    showBarcode,
    addToCartLabel,
    productPlural,
    t,
    cart,
    search,
    setSearch,
    category,
    setCategory,
    barcodeInput,
    setBarcodeInput,
    scanFlash,
    barcodeRef,
    setShowCameraScanner,
    currency,
    categories,
    filteredProducts,
    productScrollRef,
    cols,
    rowVirtualizer,
    handleProductClick,
    handleBarcodeKeyDown,
  } = ctl;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {}
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={`${t("pos.searchProducts")} ${productPlural.toLowerCase()}...`}
            className="pl-11 h-12 rounded-2xl bg-card border-none shadow-sm text-sm focus-visible:ring-primary/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-products"
          />
        </div>
        {showBarcode && (
          <div className="flex gap-2">
            <div className="relative">
              <Barcode
                className={[
                  "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-150",
                  scanFlash ? "text-primary" : "text-muted-foreground",
                ].join(" ")}
              />
              <Input
                ref={barcodeRef}
                placeholder={t("pos.scanBarcode")}
                className={[
                  "pl-9 h-12 w-40 rounded-2xl bg-card border-none shadow-sm text-sm focus-visible:ring-primary/20 transition-colors duration-150",
                  scanFlash ? "ring-2 ring-primary/30" : "",
                ].join(" ")}
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={handleBarcodeKeyDown}
                data-testid="input-barcode-scan"
              />
              {scanFlash && (
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] font-bold text-primary pointer-events-none">
                  {t("pos.scanning")}
                </span>
              )}
            </div>
            <Button
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-2xl bg-card border-none shadow-sm shrink-0"
              onClick={() => setShowCameraScanner(true)}
              title="Scan with camera"
              data-testid="button-open-camera-scanner"
            >
              <Camera className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-3 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            data-testid={`filter-category-${cat}`}
            className={[
              "shrink-0 rounded-full px-5 h-9 capitalize font-semibold text-sm tracking-tight transition-all duration-200 border",
              category === cat
                ? "bg-primary text-white border-primary shadow-md shadow-primary/25 scale-[1.02] cat-pill-active"
                : "bg-card border-border/40 text-foreground/60 hover:text-foreground hover:bg-secondary/60",
            ].join(" ")}
          >
            {cat === "all" ? t("pos.allCategories") : cat}
          </button>
        ))}
      </div>

      {}
      <div
        ref={productScrollRef}
        className={`flex-1 overflow-y-auto scrollbar-hide ${cart.length > 0 ? "pb-[88px] md:pb-4" : "pb-4"}`}
      >
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground/50 gap-3 py-16">
            <Package className="h-14 w-14" strokeWidth={1.2} />
            <p className="font-medium">{t("pos.noProducts")}</p>
          </div>
        ) : (
          <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative" }}>
            {rowVirtualizer.getVirtualItems().map((vRow) => {
              const startIdx = vRow.index * cols;
              const rowProducts = filteredProducts.slice(startIdx, startIdx + cols);
              return (
                <div
                  key={vRow.key}
                  data-index={vRow.index}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    transform: `translateY(${vRow.start}px)`,
                    display: "grid",
                    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                    gap: "12px",
                    paddingBottom: "12px",
                  }}
                >
                  {rowProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onClick={handleProductClick}
                      addToCartLabel={addToCartLabel}
                      currency={currency}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
