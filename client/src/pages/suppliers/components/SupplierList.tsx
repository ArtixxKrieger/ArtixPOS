import { Badge } from "@/components/ui/badge";
import {
  Truck,
  User,
  Pencil,
  Trash2,
  ChevronRight,
  Phone,
  Mail,
  ShoppingBag,
  Clock,
} from "lucide-react";
import type { SuppliersController } from "../hooks/use-suppliers-controller";

export function SupplierList({ ctl }: { ctl: SuppliersController }) {
  const { t, setDeleteTarget, search, setSelectedSupplier, openEdit, filtered, supplierOrderMap } =
    ctl;

  return filtered.length === 0 ? (
    <div className="text-center py-16 text-muted-foreground">
      <Truck className="h-10 w-10 mx-auto mb-3 opacity-30" />
      <p className="font-medium">
        {search ? t("suppliers.noMatchSearch") : t("suppliers.noSuppliersYet")}
      </p>
      {!search && <p className="text-sm mt-1">{t("suppliers.noSuppliersHint")}</p>}
    </div>
  ) : (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {filtered.map((supplier) => {
        const stats = supplierOrderMap.get(supplier.id);
        return (
          <button
            key={supplier.id}
            data-testid={`card-supplier-${supplier.id}`}
            onClick={() => setSelectedSupplier(supplier)}
            className="bg-card border border-border rounded-2xl p-4 space-y-3 hover:shadow-md hover:border-primary/30 transition-all text-left w-full group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-base truncate group-hover:text-primary transition-colors">
                  {supplier.name}
                </p>
                {supplier.contactPerson && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                    <User className="h-3 w-3 shrink-0" />
                    <span className="truncate">{supplier.contactPerson}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {stats && stats.pending > 0 && (
                  <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/20 border text-xs">
                    {stats.pending} {t("suppliers.pendingValue").toLowerCase()}
                  </Badge>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openEdit(supplier);
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                  aria-label={`Edit ${supplier.name}`}
                  data-testid={`button-edit-supplier-${supplier.id}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTarget(supplier);
                  }}
                  className="text-muted-foreground hover:text-destructive transition-colors p-1"
                  aria-label={`Delete ${supplier.name}`}
                  data-testid={`button-delete-supplier-${supplier.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>

            <div className="space-y-1">
              {supplier.phone && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  <span>{supplier.phone}</span>
                </div>
              )}
              {supplier.email && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Mail className="h-3 w-3" />
                  <span className="truncate">{supplier.email}</span>
                </div>
              )}
            </div>

            {}
            {stats ? (
              <div className="flex items-center gap-3 pt-1 border-t border-border text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <ShoppingBag className="h-3 w-3" />
                  {stats.count} {t("suppliers.tabOrders").toLowerCase()}
                </span>
                {stats.lastAt && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(stats.lastAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground border-t border-border pt-1">
                {t("suppliers.noOrdersYet")}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}
