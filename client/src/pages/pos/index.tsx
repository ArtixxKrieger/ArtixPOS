import { createPortal } from "react-dom";
import { ReceiptModal } from "@/components/receipt-modal";
import { CameraScannerModal } from "@/components/camera-scanner-modal";
import { BillSplitDialog } from "@/components/bill-split-dialog";
import { QuickAddProductDialog } from "@/components/quick-add-product-dialog";
import { usePosController } from "./hooks/use-pos-controller";
import { useFullscreen } from "@/hooks/use-fullscreen";
import { ProductArea } from "./components/ProductArea";
import { DesktopCartSidebar } from "./components/DesktopCartSidebar";
import { MobileCartPill } from "./components/MobileCartPill";
import { MobileCartSheet } from "./components/MobileCartSheet";
import { ProductVariantDialog } from "./components/ProductVariantDialog";
import { CustomerPickerDialog } from "./components/CustomerPickerDialog";

export default function POS() {
  const ctl = usePosController();
  const { isImmersiveMode } = useFullscreen();
  const {
    isMobile,
    milestone,
    saleFlash,
    lastRemoved,
    undoLastRemove,
    showReceipt,
    setShowReceipt,
    receiptData,
    autoPrintReceipt,
    showCameraScanner,
    setShowCameraScanner,
    barcodeLookupMutation,
    showBillSplit,
    setShowBillSplit,
    cart,
    total,
    subtotal,
    tax,
    currency,
    handleSplitByItems,
    quickAddBarcode,
    setQuickAddBarcode,
    categories,
    handleProductClickRef,
  } = ctl;

  return (
    <div
      className="flex gap-5 page-enter"
      style={{
        height: isMobile
          ? // 196px = 52px header + 40px page padding + 104px nav padding
            isImmersiveMode
            ? "calc(100dvh - 56px)"
            : "calc(100dvh - 196px)"
          : "calc(100dvh - 132px)",
      }}
    >
      {milestone &&
        createPortal(
          <div
            key={milestone.label}
            className="milestone-banner fixed top-20 left-1/2 -translate-x-1/2 z-[9998]
                     bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white
                     px-6 py-3 rounded-2xl shadow-xl shadow-violet-500/30
                     flex items-center gap-3 pointer-events-none select-none"
          >
            <span className="text-2xl leading-none">{milestone.emoji}</span>
            <span className="font-bold text-sm tracking-wide">{milestone.label}</span>
          </div>,
          document.body,
        )}

      {saleFlash &&
        createPortal(
          <div
            key={saleFlash.key}
            className="sale-flash fixed bottom-24 left-1/2 -translate-x-1/2 z-[9997]
                     pointer-events-none select-none flex flex-col items-center gap-1"
          >
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-wide uppercase">
              Sale
            </span>
            <span className="text-4xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums drop-shadow-sm">
              {saleFlash.amount}
            </span>
          </div>,
          document.body,
        )}

      {lastRemoved &&
        createPortal(
          <button
            onClick={undoLastRemove}
            className="undo-chip fixed bottom-24 left-1/2 z-[9996]
                     bg-foreground text-background text-xs font-bold
                     px-4 py-2 rounded-full shadow-lg
                     flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all"
          >
            <span>↩</span>
            <span>Undo remove — {lastRemoved.item.product.name}</span>
          </button>,
          document.body,
        )}
      <ProductArea ctl={ctl} />
      <DesktopCartSidebar ctl={ctl} />
      <MobileCartPill ctl={ctl} />
      <MobileCartSheet ctl={ctl} />
      <ProductVariantDialog ctl={ctl} />
      <CustomerPickerDialog ctl={ctl} />
      <ReceiptModal
        open={showReceipt}
        onClose={() => setShowReceipt(false)}
        receipt={receiptData}
        autoPrint={autoPrintReceipt}
      />
      <CameraScannerModal
        open={showCameraScanner}
        onClose={() => setShowCameraScanner(false)}
        onScan={(barcode) => barcodeLookupMutation.mutate(barcode)}
      />
      <BillSplitDialog
        open={showBillSplit}
        onClose={() => setShowBillSplit(false)}
        cart={cart}
        total={total}
        subtotal={subtotal}
        tax={tax}
        currency={currency}
        onEqualSplitDone={() => {}}
        onItemSplitCharge={handleSplitByItems}
      />
      <QuickAddProductDialog
        open={quickAddBarcode !== null}
        barcode={quickAddBarcode ?? ""}
        existingCategories={categories}
        onClose={() => setQuickAddBarcode(null)}
        onCreated={(product) => {
          handleProductClickRef.current(product);
        }}
      />
    </div>
  );
}
