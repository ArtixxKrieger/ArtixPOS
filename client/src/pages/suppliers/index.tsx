import { SuppliersHeader } from "./components/SuppliersHeader";
import { SupplierStatCards } from "./components/SupplierStatCards";
import { SupplierSearchBar } from "./components/SupplierSearchBar";
import { SupplierList } from "./components/SupplierList";
import { SupplierDetailSlot } from "./components/SupplierDetailSlot";
import { NewPurchaseOrderDialog } from "./components/NewPurchaseOrderDialog";
import { SupplierFormDialog } from "./components/SupplierFormDialog";
import { DeleteSupplierDialog } from "./components/DeleteSupplierDialog";
import { useSuppliersController } from "./hooks/use-suppliers-controller";

export default function SuppliersPage() {
  const ctl = useSuppliersController();

  return (
    <div className="space-y-6">
      {}
      <SuppliersHeader ctl={ctl} />

      {}
      <SupplierStatCards ctl={ctl} />

      {}
      <SupplierSearchBar ctl={ctl} />

      {}
      <SupplierList ctl={ctl} />

      {}
      <SupplierDetailSlot ctl={ctl} />

      {}
      <NewPurchaseOrderDialog ctl={ctl} />

      {}
      <SupplierFormDialog ctl={ctl} />

      {}
      <DeleteSupplierDialog ctl={ctl} />
    </div>
  );
}
