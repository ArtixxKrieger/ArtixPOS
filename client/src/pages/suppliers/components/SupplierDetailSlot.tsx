import { SupplierDetailSheet } from "./SupplierDetailSheet";
import type { SuppliersController } from "../hooks/use-suppliers-controller";

export function SupplierDetailSlot({ ctl }: { ctl: SuppliersController }) {
  const { currency, selectedSupplier, setSelectedSupplier, setNewOrderForSupplier, openEdit } = ctl;

  return (
    selectedSupplier && (
      <SupplierDetailSheet
        supplier={selectedSupplier}
        open={!!selectedSupplier}
        onClose={() => setSelectedSupplier(null)}
        onEdit={() => {
          openEdit(selectedSupplier);
          setSelectedSupplier(null);
        }}
        onNewOrder={() => {
          setNewOrderForSupplier(selectedSupplier);
          setSelectedSupplier(null);
        }}
        currency={currency}
      />
    )
  );
}
