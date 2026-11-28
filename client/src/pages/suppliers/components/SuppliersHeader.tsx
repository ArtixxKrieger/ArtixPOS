import { Button } from "@/components/ui/button";
import { Truck, Plus } from "lucide-react";
import type { SuppliersController } from "../hooks/use-suppliers-controller";

export function SuppliersHeader({ ctl }: { ctl: SuppliersController }) {
  const { t, suppliers, openCreate } = ctl;

  return (
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Truck className="h-6 w-6 text-primary" /> {t("nav.suppliers")}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {suppliers.length} {t("nav.suppliers").toLowerCase()}
        </p>
      </div>
      <Button onClick={openCreate} data-testid="button-add-supplier">
        <Plus className="h-4 w-4 mr-1" /> {t("suppliers.addSupplier")}
      </Button>
    </div>
  );
}
