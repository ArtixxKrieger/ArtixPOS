import { useBranchBusiness } from "@/hooks/use-branch-business";
import { useSettings } from "@/hooks/use-settings";
import { formatCurrency } from "@/lib/format";
import { queryClient } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";
import {
  Package,
  BarChart3,
  Trash2,
  ArrowRightLeft,
  ShoppingCart,
  Box,
  AlertTriangle,
  XCircle,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { KpiCard } from "./components/KpiCard";
import { ReorderTab } from "./components/ReorderTab";
import { TransferForm } from "./components/TransferForm";
import { TransfersTab } from "./components/TransfersTab";
import { WasteLogForm } from "./components/WasteLogForm";
import { WasteTab } from "./components/WasteTab";
import { REASON_ICONS_COMPONENT } from "./constants";
import {
  type Ingredient,
  type Product,
  type ReorderSuggestion,
  type Tab,
  type Transfer,
  type WasteEntry,
} from "./types";

export default function InventoryHub() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [showWasteForm, setShowWasteForm] = useState(false);
  const [showTransferForm, setShowTransferForm] = useState(false);
  const { data: settings } = useSettings();
  const { businessType } = useBranchBusiness();
  const isFoodBeverage = businessType === "food_beverage";
  const currency = (settings as { currency?: string })?.currency || "₱";

  const { data: products = [] } = useQuery<Product[]>({ queryKey: ["/api/products"] });
  const { data: ingredients = [] } = useQuery<
    { data: Ingredient[]; meta: unknown },
    Error,
    Ingredient[]
  >({
    queryKey: ["/api/ingredients"],
    select: (res) => res?.data ?? [],
  });
  const { data: wasteLogs = [], isLoading: _wasteLoading } = useQuery<WasteEntry[]>({
    queryKey: ["/api/waste-log"],
  });
  const { data: transfers = [], isLoading: transferLoading } = useQuery<Transfer[]>({
    queryKey: ["/api/stock-transfers"],
  });

  const reorderQueryKey = isFoodBeverage
    ? ["/api/inventory/ingredient-reorder-suggestions"]
    : ["/api/inventory/reorder-suggestions"];
  const { data: reorderSuggestions = [], isLoading: reorderLoading } = useQuery<
    ReorderSuggestion[]
  >({ queryKey: reorderQueryKey });

  const trackedProducts = products.filter((p) => p.trackStock);
  const lowStockCount = isFoodBeverage
    ? ingredients.filter((i) => {
        const thresh = Number(i.lowStockThreshold || "0");
        return thresh > 0 && Number(i.stockQty || "0") <= thresh;
      }).length
    : trackedProducts.filter((p) => (p.stock ?? 0) <= (p.lowStockThreshold ?? 10)).length;
  const outOfStockCount = isFoodBeverage
    ? ingredients.filter((i) => Number(i.stockQty || "0") === 0).length
    : trackedProducts.filter((p) => (p.stock ?? 0) === 0).length;
  const totalWasteCost = wasteLogs.reduce((s, e) => s + Number(e.costImpact || 0), 0);
  const pendingTransfers = transfers.filter(
    (t) => t.status === "pending" || t.status === "in_transit",
  ).length;

  const TABS: { id: Tab; label: string; icon: typeof Package; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "waste", label: "Waste Log", icon: Trash2, badge: wasteLogs.length },
    {
      id: "transfers",
      label: "Transfers",
      icon: ArrowRightLeft,
      badge: pendingTransfers || undefined,
    },
    {
      id: "reorder",
      label: "Reorder",
      icon: ShoppingCart,
      badge: reorderSuggestions.length || undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
              <Box className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
              <span>Inventory Hub</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 leading-snug">
              Stock management, waste tracking &amp; smart reordering
            </p>
          </div>
        </div>

        {}
        <div className="overflow-x-auto -mx-3 sm:-mx-4 lg:-mx-6 px-3 sm:px-4 lg:px-6 scrollbar-none">
          <div className="flex gap-1 p-1 bg-muted/50 rounded-xl w-fit min-w-full sm:min-w-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  data-testid={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={[
                    "flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all relative whitespace-nowrap flex-1 justify-center sm:flex-none sm:justify-start",
                    activeTab === tab.id
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.badge != null && tab.badge > 0 && (
                    <span className="ml-0.5 bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {}
        {activeTab === "overview" && (
          <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {isFoodBeverage ? (
                <>
                  <KpiCard
                    icon={Package}
                    label="Ingredients"
                    value={String(ingredients.length)}
                    color="blue"
                  />
                  <KpiCard
                    icon={AlertTriangle}
                    label="Low Stock"
                    value={String(lowStockCount)}
                    color="amber"
                    urgent={lowStockCount > 0}
                  />
                  <KpiCard
                    icon={XCircle}
                    label="Out of Stock"
                    value={String(outOfStockCount)}
                    color="red"
                    urgent={outOfStockCount > 0}
                  />
                  <KpiCard
                    icon={Trash2}
                    label="Waste Cost"
                    value={formatCurrency(totalWasteCost, currency)}
                    color="orange"
                  />
                </>
              ) : (
                <>
                  <KpiCard
                    icon={Package}
                    label="Tracked Items"
                    value={String(trackedProducts.length)}
                    color="blue"
                  />
                  <KpiCard
                    icon={AlertTriangle}
                    label="Low Stock"
                    value={String(lowStockCount)}
                    color="amber"
                    urgent={lowStockCount > 0}
                  />
                  <KpiCard
                    icon={XCircle}
                    label="Out of Stock"
                    value={String(outOfStockCount)}
                    color="red"
                    urgent={outOfStockCount > 0}
                  />
                  <KpiCard
                    icon={Trash2}
                    label="Waste Cost"
                    value={formatCurrency(totalWasteCost, currency)}
                    color="orange"
                  />
                </>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div className="glass-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm flex items-center gap-1.5">
                    <Package className="h-4 w-4 text-primary shrink-0" />{" "}
                    {isFoodBeverage ? "All Ingredients" : "Low Stock Items"}
                  </h3>
                  <button
                    onClick={() => setActiveTab("reorder")}
                    className="text-xs text-primary flex items-center gap-0.5 hover:underline shrink-0"
                  >
                    Reorder <ChevronRight className="h-3 w-3" />
                  </button>
                </div>

                {isFoodBeverage ? (
                  <>
                    {ingredients.slice(0, 20).map((i) => {
                      const stock = Number(i.stockQty || "0");
                      const thresh = Number(i.lowStockThreshold || "0");
                      const isLow = thresh > 0 && stock <= thresh;
                      const isOut = stock === 0;
                      return (
                        <div
                          key={i.id}
                          className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0 gap-2"
                        >
                          <div className="flex-1 min-w-0 flex items-center gap-1.5">
                            <span className="text-sm truncate">{i.name}</span>
                            {(isOut || isLow) && (
                              <span
                                className={[
                                  "text-[10px] font-bold shrink-0",
                                  isOut ? "text-rose-500" : "text-amber-500",
                                ].join(" ")}
                              >
                                {isOut ? "OUT" : "LOW"}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground shrink-0 mr-1">
                            {i.unit}
                          </span>
                          <span
                            className={[
                              "text-xs font-mono font-bold tabular-nums shrink-0 min-w-[30px] text-right",
                              isOut
                                ? "text-rose-500"
                                : isLow
                                  ? "text-amber-500"
                                  : "text-emerald-600 dark:text-emerald-400",
                            ].join(" ")}
                          >
                            {i.stockQty}
                          </span>
                        </div>
                      );
                    })}
                    {ingredients.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No ingredients yet. Add them from More → Ingredients.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    {trackedProducts
                      .filter((p) => (p.stock ?? 0) <= (p.lowStockThreshold ?? 10))
                      .slice(0, 6)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0 gap-2"
                        >
                          <span className="text-sm truncate flex-1 min-w-0">{p.name}</span>
                          <span
                            className={[
                              "text-xs font-mono font-bold tabular-nums shrink-0",
                              (p.stock ?? 0) === 0 ? "text-red-500" : "text-amber-500",
                            ].join(" ")}
                          >
                            {p.stock ?? 0} left
                          </span>
                        </div>
                      ))}
                    {trackedProducts.filter((p) => (p.stock ?? 0) <= (p.lowStockThreshold ?? 10))
                      .length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        All items adequately stocked
                      </p>
                    )}
                  </>
                )}
              </div>

              {}
              <div className="glass-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm flex items-center gap-1.5">
                    <Trash2 className="h-4 w-4 text-rose-500 shrink-0" /> Recent Waste
                  </h3>
                  <button
                    onClick={() => setActiveTab("waste")}
                    className="text-xs text-primary flex items-center gap-0.5 hover:underline shrink-0"
                  >
                    View All <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
                {wasteLogs.slice(0, 5).map((e) => {
                  const ReasonIcon = REASON_ICONS_COMPONENT[e.reason] ?? Trash2;
                  return (
                    <div
                      key={e.id}
                      className="flex items-center gap-2 py-1.5 border-b border-border/50 last:border-0"
                    >
                      <span className="text-base shrink-0">
                        <ReasonIcon className="h-4 w-4 text-muted-foreground/60" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{e.itemName}</p>
                        <p className="text-xs text-muted-foreground">
                          {e.quantity} {e.unit} · {e.reason}
                        </p>
                      </div>
                      <span className="text-sm font-mono text-rose-500 shrink-0">
                        -{formatCurrency(e.costImpact, currency)}
                      </span>
                    </div>
                  );
                })}
                {wasteLogs.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No waste logged yet
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {}
        {activeTab === "waste" && (
          <WasteTab logs={wasteLogs} currency={currency} onAdd={() => setShowWasteForm(true)} />
        )}

        {}
        {activeTab === "transfers" && (
          <TransfersTab
            transfers={transfers}
            isLoading={transferLoading}
            onAdd={() => setShowTransferForm(true)}
          />
        )}

        {}
        {activeTab === "reorder" && (
          <ReorderTab
            suggestions={reorderSuggestions}
            isLoading={reorderLoading}
            currency={currency}
            isFoodBeverage={isFoodBeverage}
          />
        )}
      </div>
      {}
      {showWasteForm && (
        <WasteLogForm
          products={products}
          ingredients={ingredients}
          currency={currency}
          isFoodBeverage={isFoodBeverage}
          onClose={() => setShowWasteForm(false)}
          onSuccess={() => {
            setShowWasteForm(false);
            queryClient.invalidateQueries({ queryKey: ["/api/waste-log"] });
            queryClient.invalidateQueries({ queryKey: ["/api/products"] });
            queryClient.invalidateQueries({ queryKey: ["/api/ingredients"] });
          }}
        />
      )}

      {}
      {showTransferForm && (
        <TransferForm
          products={products}
          onClose={() => setShowTransferForm(false)}
          onSuccess={() => {
            setShowTransferForm(false);
            queryClient.invalidateQueries({ queryKey: ["/api/stock-transfers"] });
            queryClient.invalidateQueries({ queryKey: ["/api/products"] });
          }}
        />
      )}
    </div>
  );
}
