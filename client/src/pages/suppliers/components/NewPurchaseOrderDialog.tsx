import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ExternalLink } from "lucide-react";
import type { SuppliersController } from "../hooks/use-suppliers-controller";

export function NewPurchaseOrderDialog({ ctl }: { ctl: SuppliersController }) {
  const { t, newOrderForSupplier, setNewOrderForSupplier } = ctl;

  return (
    <Dialog open={!!newOrderForSupplier} onOpenChange={(v) => !v && setNewOrderForSupplier(null)}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("suppliers.createPurchaseOrder")}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Head to <strong>{t("nav.purchases")}</strong> to create a new order for{" "}
          <strong>{newOrderForSupplier?.name}</strong>. The supplier will be pre-selectable there.
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={() => setNewOrderForSupplier(null)}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={() => {
              setNewOrderForSupplier(null);
              window.location.href = "/purchases";
            }}
            data-testid="button-goto-purchases"
          >
            <ExternalLink className="h-4 w-4 mr-1.5" /> {t("suppliers.goPurchases")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
