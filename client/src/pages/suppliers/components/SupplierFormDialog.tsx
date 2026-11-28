import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SuppliersController } from "../hooks/use-suppliers-controller";

export function SupplierFormDialog({ ctl }: { ctl: SuppliersController }) {
  const {
    t,
    dialogOpen,
    setDialogOpen,
    editing,
    form,
    setForm,
    createMutation,
    updateMutation,
    closeDialog,
    handleSubmit,
  } = ctl;

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editing ? t("suppliers.editSupplier") : t("suppliers.addSupplier")}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label>{t("suppliers.businessName")} *</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Supplier Co."
              data-testid="input-supplier-name"
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t("suppliers.contactPerson")}</Label>
            <Input
              value={form.contactPerson}
              onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))}
              placeholder="John Smith"
              data-testid="input-supplier-contact"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>{t("common.phone")}</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+1 555-0000"
                data-testid="input-supplier-phone"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("common.email")}</Label>
              <Input
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="contact@supplier.com"
                data-testid="input-supplier-email"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>{t("common.address")}</Label>
            <Input
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="123 Supply St"
              data-testid="input-supplier-address"
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t("suppliers.notes")}</Label>
            <Textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Any notes..."
              rows={2}
              data-testid="input-supplier-notes"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={closeDialog}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createMutation.isPending || updateMutation.isPending}
            data-testid="button-save-supplier"
          >
            {editing ? t("suppliers.saveChanges") : t("suppliers.createSupplier")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
