import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/format";
import { hapticLight } from "@/lib/haptics";
import { playAddItem } from "@/lib/sounds";
import { NotebookPen, Plus } from "lucide-react";
import type { PosController } from "../hooks/use-pos-controller";

export function ProductVariantDialog({ ctl }: { ctl: PosController }) {
  const {
    t,
    addToCart,
    sessionFrequency,
    setFreqVersion,
    selectedProduct,
    setSelectedProduct,
    tempSize,
    setTempSize,
    tempNote,
    setTempNote,
    currency,
  } = ctl;

  return (
    <Dialog
      open={!!selectedProduct}
      onOpenChange={(open) => {
        if (!open) {
          setSelectedProduct(null);
          setTempNote("");
        }
      }}
    >
      <DialogContent
        className="sm:max-w-[420px] max-w-[calc(100vw-32px)] rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-6 pb-5 bg-primary text-white">
          <DialogTitle className="text-xl font-black">{selectedProduct?.name}</DialogTitle>
          <p className="text-white/65 text-xs font-medium mt-1">{t("pos.customizeOrder")}</p>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {Array.isArray(selectedProduct?.sizes) && selectedProduct.sizes.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {t("pos.selectSize")}
              </h4>
              <div className="grid grid-cols-3 gap-2">
                {selectedProduct.sizes.map((s) => (
                  <button
                    key={s.name}
                    onClick={() => setTempSize(s)}
                    className={[
                      "rounded-2xl py-3 px-2 flex flex-col items-center gap-1 border-2 transition-all duration-200 active:scale-[0.97]",
                      tempSize?.name === s.name
                        ? "border-primary bg-primary/5 text-primary shadow-md shadow-primary/10"
                        : "border-border/40 bg-secondary/50 text-foreground/70 hover:border-border",
                    ].join(" ")}
                  >
                    <span className="font-bold text-sm">{s.name}</span>
                    <span className="text-[10px] font-semibold opacity-60">
                      {formatCurrency(s.price, currency)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="font-bold text-[10px] uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-1.5">
              <NotebookPen className="h-3 w-3" /> {t("pos.note")}
            </h4>
            <input
              type="text"
              value={tempNote}
              onChange={(e) => setTempNote(e.target.value)}
              placeholder={t("pos.addNote")}
              className="w-full rounded-2xl border border-border/40 bg-secondary/50 px-4 py-3 text-sm outline-none focus:border-primary/40 transition-colors placeholder:text-muted-foreground/40 font-medium"
            />
          </div>

          <Button
            className="w-full h-14 rounded-2xl font-black text-base bg-primary shadow-xl shadow-primary/20 hover:opacity-90 transition-all active:scale-[0.98]"
            onClick={() => {
              if (selectedProduct) {
                addToCart(selectedProduct, tempSize || undefined, tempNote || undefined);
                playAddItem();
                hapticLight();
                sessionFrequency.current.set(
                  selectedProduct.id,
                  (sessionFrequency.current.get(selectedProduct.id) ?? 0) + 1,
                );
                setFreqVersion((v) => v + 1);
                setSelectedProduct(null);
                setTempSize(null);
                setTempNote("");
              }
            }}
            data-testid="button-add-to-cart"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {t("pos.addToOrder")}
            {tempSize && (
              <span className="ml-1.5 opacity-80 text-sm font-semibold">
                · {formatCurrency(tempSize.price, currency)}
              </span>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
