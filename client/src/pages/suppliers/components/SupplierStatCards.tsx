import { Truck, TrendingUp, ShoppingBag } from "lucide-react";
import { StatCard } from "./StatCard";
import type { SuppliersController } from "../hooks/use-suppliers-controller";

export function SupplierStatCards({ ctl }: { ctl: SuppliersController }) {
  const { t, currency, suppliers, totalPending, totalSpentAllTime, pendingCount } = ctl;

  return (
    suppliers.length > 0 && (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label={t("suppliers.totalSuppliers")}
          value={String(suppliers.length)}
          icon={Truck}
        />
        <StatCard
          label={t("suppliers.totalSpent")}
          value={`${currency}${totalSpentAllTime.toFixed(0)}`}
          icon={TrendingUp}
          color="text-emerald-600"
        />
        <StatCard
          label={t("suppliers.pendingValue")}
          value={`${currency}${totalPending.toFixed(0)}`}
          iconText={currency}
          color="text-amber-600"
        />
        <StatCard
          label={t("suppliers.openOrders")}
          value={String(pendingCount)}
          sub={t("suppliers.awaitingReceipt")}
          icon={ShoppingBag}
          color="text-blue-600"
        />
      </div>
    )
  );
}
