import { CameraScannerModal } from "@/components/camera-scanner-modal";
import { ProductListSection } from "./components/ProductListSection";
import { ProductEmptyState } from "./components/ProductEmptyState";
import { ImportDialog } from "./components/ImportDialog";
import { StockHistoryDialog } from "./components/StockHistoryDialog";
import { useProductsController } from "./hooks/use-products-controller";

export default function Products() {
  const ctl = useProductsController();
  const { showCameraScanner, setShowCameraScanner, handleCatalogScan } = ctl;

  return (
    <div className="space-y-4 page-enter">
      <ProductListSection ctl={ctl} />

      {}
      <ProductEmptyState ctl={ctl} />

      {}
      <ImportDialog ctl={ctl} />

      {}
      <StockHistoryDialog ctl={ctl} />

      {}
      <CameraScannerModal
        open={showCameraScanner}
        onClose={() => setShowCameraScanner(false)}
        onScan={handleCatalogScan}
      />
    </div>
  );
}
