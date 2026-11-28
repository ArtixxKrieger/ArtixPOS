import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { type Supplier, type Product } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Truck,
  User,
  Pencil,
  Plus,
  Phone,
  Mail,
  MapPin,
  AlertTriangle,
  Package,
  ShoppingBag,
  X,
  BoxSelect,
  Calendar,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type SupplierProductRow, type SupplierStats } from "../types";

export function SupplierDetailSheet({
  supplier,
  open,
  onClose,
  onEdit,
  onNewOrder,
  currency,
}: {
  supplier: Supplier;
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
  onNewOrder: () => void;
  currency: string;
}) {
  const { t } = useTranslation();
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    productId: "",
    unitCost: "",
    minOrderQty: "1",
    leadDays: "",
  });

  const { data: stats, isLoading: _statsLoading } = useQuery<SupplierStats>({
    queryKey: ["/api/suppliers", supplier.id, "stats"],
    queryFn: () => apiRequest("GET", `/api/suppliers/${supplier.id}/stats`).then((r) => r.json()),
    enabled: open,
  });

  const { data: spRows = [], isLoading: _spLoading } = useQuery<SupplierProductRow[]>({
    queryKey: ["/api/suppliers", supplier.id, "products"],
    queryFn: () =>
      apiRequest("GET", `/api/suppliers/${supplier.id}/products`).then((r) => r.json()),
    enabled: open,
    select: (d: any) => (Array.isArray(d) ? d : []),
  });

  const { data: allProducts = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    select: (d: any) => (Array.isArray(d) ? d : []),
  });
  const { data: allPOs = [] } = useQuery<{ data: any[]; meta: unknown }, Error, any[]>({
    queryKey: ["/api/purchase-orders"],
    select: (res: any) => (Array.isArray(res?.data) ? res.data : []),
  });

  const supplierPOs = allPOs.filter((p: any) => p.supplierId === supplier.id).slice(0, 8);

  const linkedProductIds = new Set(spRows.map((r) => r.productId));
  const availableProducts = allProducts.filter((p) => !linkedProductIds.has(p.id));

  const addProductMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", `/api/suppliers/${supplier.id}/products`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suppliers", supplier.id, "products"] });
      setAddProductOpen(false);
      setAddForm({ productId: "", unitCost: "", minOrderQty: "1", leadDays: "" });
    },
    onError: () => {},
  });

  const removeProductMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/supplier-products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suppliers", supplier.id, "products"] });
    },
    onError: () => {},
  });

  function handleAddProduct() {
    if (!addForm.productId) {
      return;
    }
    addProductMutation.mutate({
      productId: Number(addForm.productId),
      unitCost: addForm.unitCost || "0",
      minOrderQty: Number(addForm.minOrderQty) || 1,
      leadDays: addForm.leadDays ? Number(addForm.leadDays) : null,
    });
  }

  const lowStockItems = spRows.filter(
    (r) => r.currentStock !== null && r.currentStock <= r.minOrderQty,
  );

  const STATUS_CFG: Record<string, { label: string; class: string }> = {
    pending: {
      label: t("purchases.statusPending"),
      class: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
    },
    received: {
      label: t("purchases.statusReceived"),
      class: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    },
    cancelled: {
      label: t("purchases.statusCancelled"),
      class: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/20",
    },
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto p-0" side="right">
        {}
        <div className="p-5 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
          <SheetHeader>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <SheetTitle className="text-left leading-tight truncate">
                    {supplier.name}
                  </SheetTitle>
                  {supplier.contactPerson && (
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5 min-w-0">
                      <User className="h-3 w-3 shrink-0" />
                      <span className="truncate">{supplier.contactPerson}</span>
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onEdit}
                  data-testid="button-sheet-edit-supplier"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1" /> {t("common.edit")}
                </Button>
                <Button size="sm" onClick={onNewOrder} data-testid="button-sheet-new-order">
                  <Plus className="h-3.5 w-3.5 mr-1" /> {t("suppliers.newOrder")}
                </Button>
              </div>
            </div>
          </SheetHeader>

          {}
          <div className="flex flex-wrap gap-3 mt-4">
            {supplier.phone && (
              <a
                href={`tel:${supplier.phone}`}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Phone className="h-3 w-3" />
                {supplier.phone}
              </a>
            )}
            {supplier.email && (
              <a
                href={`mailto:${supplier.email}`}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mail className="h-3 w-3" />
                {supplier.email}
              </a>
            )}
            {supplier.address && (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {supplier.address}
              </span>
            )}
          </div>
        </div>

        {}
        <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
          {
            <>
              <div className="p-4 text-center">
                <p className="text-xl font-bold">{stats?.totalOrders ?? 0}</p>
                <p className="text-xs text-muted-foreground">{t("suppliers.totalOrders")}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xl font-bold text-emerald-600">
                  {currency}
                  {(stats?.totalSpent ?? 0).toFixed(0)}
                </p>
                <p className="text-xs text-muted-foreground">{t("suppliers.totalSpent")}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xl font-bold text-amber-600">
                  {currency}
                  {(stats?.pendingAmount ?? 0).toFixed(0)}
                </p>
                <p className="text-xs text-muted-foreground">{t("suppliers.pendingValue")}</p>
              </div>
            </>
          }
        </div>

        {}
        {lowStockItems.length > 0 && (
          <div className="mx-4 mt-4 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                {lowStockItems.length} {t("suppliers.runningLow")}
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">
                {lowStockItems.map((i) => i.productName).join(", ")}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="shrink-0 border-amber-500/30 text-amber-700 hover:bg-amber-500/10 text-xs"
              onClick={onNewOrder}
            >
              {t("suppliers.reorder")}
            </Button>
          </div>
        )}

        {}
        <Tabs defaultValue="products" className="mt-4">
          <TabsList className="w-full rounded-none border-b border-border bg-transparent h-auto p-0">
            <TabsTrigger
              value="products"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-2.5 text-sm"
            >
              <Package className="h-3.5 w-3.5 mr-1.5" />
              {t("suppliers.tabProducts")} ({spRows.length})
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-2.5 text-sm"
            >
              <ShoppingBag className="h-3.5 w-3.5 mr-1.5" />
              {t("suppliers.tabOrders")} ({supplierPOs.length})
            </TabsTrigger>
            <TabsTrigger
              value="info"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-2.5 text-sm"
            >
              <User className="h-3.5 w-3.5 mr-1.5" />
              {t("suppliers.tabInfo")}
            </TabsTrigger>
          </TabsList>

          {}
          <TabsContent value="products" className="p-4 space-y-3 mt-0">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{t("suppliers.productsCarried")}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAddProductOpen(true)}
                data-testid="button-link-product"
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> {t("suppliers.linkProduct")}
              </Button>
            </div>

            {spRows.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{t("suppliers.noProductsLinked")}</p>
                <p className="text-xs mt-1">{t("suppliers.linkProductsHint")}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {spRows.map((row) => {
                  const isLow = row.currentStock !== null && row.currentStock <= row.minOrderQty;
                  return (
                    <div
                      key={row.id}
                      data-testid={`row-supplier-product-${row.id}`}
                      className={`flex items-center gap-3 p-3 rounded-xl border ${isLow ? "border-amber-500/30 bg-amber-500/5" : "border-border bg-card"}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">{row.productName}</p>
                          {isLow && (
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                          <span>
                            {t("purchases.cost")}:{" "}
                            <span className="font-medium text-foreground">
                              {currency}
                              {parseFloat(row.unitCost).toFixed(2)}
                            </span>
                          </span>
                          <span>
                            {t("suppliers.minOrder")}: {row.minOrderQty}
                          </span>
                          {row.leadDays != null && (
                            <span>
                              {t("suppliers.leadDays")}: {row.leadDays}d
                            </span>
                          )}
                          {row.currentStock != null && (
                            <span className={isLow ? "text-amber-600 font-medium" : ""}>
                              {t("suppliers.stock")}: {row.currentStock}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => removeProductMutation.mutate(row.id)}
                        disabled={removeProductMutation.isPending}
                        className="text-muted-foreground hover:text-destructive transition-colors p-1 shrink-0"
                        data-testid={`button-remove-sp-${row.id}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {}
            <Dialog open={addProductOpen} onOpenChange={setAddProductOpen}>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>
                    {t("suppliers.linkProductTo")} {supplier.name}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-3 py-2">
                  <div className="space-y-1.5">
                    <Label>{t("purchases.product")}</Label>
                    <Select
                      value={addForm.productId}
                      onValueChange={(v) => setAddForm((f) => ({ ...f, productId: v }))}
                    >
                      <SelectTrigger data-testid="select-link-product">
                        <SelectValue placeholder={t("suppliers.selectProduct")} />
                      </SelectTrigger>
                      <SelectContent>
                        {availableProducts.map((p) => (
                          <SelectItem key={p.id} value={String(p.id)}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t("suppliers.unitCost")}</Label>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        value={addForm.unitCost}
                        onChange={(e) => setAddForm((f) => ({ ...f, unitCost: e.target.value }))}
                        placeholder="0.00"
                        className="h-8 text-xs"
                        data-testid="input-sp-cost"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t("suppliers.minOrder")}</Label>
                      <Input
                        type="number"
                        min={1}
                        value={addForm.minOrderQty}
                        onChange={(e) => setAddForm((f) => ({ ...f, minOrderQty: e.target.value }))}
                        className="h-8 text-xs"
                        data-testid="input-sp-min"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t("suppliers.leadDays")}</Label>
                      <Input
                        type="number"
                        min={0}
                        value={addForm.leadDays}
                        onChange={(e) => setAddForm((f) => ({ ...f, leadDays: e.target.value }))}
                        placeholder="—"
                        className="h-8 text-xs"
                        data-testid="input-sp-lead"
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setAddProductOpen(false)}>
                    {t("common.cancel")}
                  </Button>
                  <Button
                    onClick={handleAddProduct}
                    disabled={addProductMutation.isPending}
                    data-testid="button-save-sp"
                  >
                    {addProductMutation.isPending
                      ? t("suppliers.linkProduct") + "…"
                      : t("suppliers.linkProduct")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {}
          <TabsContent value="orders" className="p-4 space-y-3 mt-0">
            {supplierPOs.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <ShoppingBag className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{t("suppliers.noSupplierOrders")}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {supplierPOs.map((po) => {
                  const cfg = STATUS_CFG[po.status as string] ?? STATUS_CFG.pending;
                  const pmtColor =
                    po.paymentStatus === "paid"
                      ? "text-emerald-600"
                      : po.paymentStatus === "partial"
                        ? "text-amber-600"
                        : "text-muted-foreground";
                  return (
                    <div
                      key={po.id}
                      data-testid={`row-supplier-po-${po.id}`}
                      className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">PO #{po.id}</p>
                          <Badge className={`${cfg.class} border text-xs`}>{cfg.label}</Badge>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                          <span>{new Date(po.createdAt).toLocaleDateString()}</span>
                          <span className={pmtColor}>
                            {po.paymentStatus ?? t("purchases.paymentUnpaid").toLowerCase()}
                          </span>
                        </div>
                      </div>
                      <p className="font-bold text-sm shrink-0">
                        {currency}
                        {parseFloat(po.totalAmount).toFixed(2)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
            <Button
              variant="outline"
              className="w-full"
              size="sm"
              onClick={onNewOrder}
              data-testid="button-new-order-from-orders"
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> {t("suppliers.newPurchaseOrder")}
            </Button>
          </TabsContent>

          {}
          <TabsContent value="info" className="p-4 space-y-4 mt-0">
            <div className="space-y-3">
              {supplier.contactPerson && (
                <div className="flex items-start gap-3 p-3 bg-muted/40 rounded-xl">
                  <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("suppliers.contactPerson")}</p>
                    <p className="text-sm font-medium">{supplier.contactPerson}</p>
                  </div>
                </div>
              )}
              {supplier.phone && (
                <div className="flex items-start gap-3 p-3 bg-muted/40 rounded-xl">
                  <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("common.phone")}</p>
                    <a href={`tel:${supplier.phone}`} className="text-sm font-medium text-primary">
                      {supplier.phone}
                    </a>
                  </div>
                </div>
              )}
              {supplier.email && (
                <div className="flex items-start gap-3 p-3 bg-muted/40 rounded-xl">
                  <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("common.email")}</p>
                    <a
                      href={`mailto:${supplier.email}`}
                      className="text-sm font-medium text-primary"
                    >
                      {supplier.email}
                    </a>
                  </div>
                </div>
              )}
              {supplier.address && (
                <div className="flex items-start gap-3 p-3 bg-muted/40 rounded-xl">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("common.address")}</p>
                    <p className="text-sm font-medium">{supplier.address}</p>
                  </div>
                </div>
              )}
              {supplier.notes && (
                <div className="flex items-start gap-3 p-3 bg-muted/40 rounded-xl">
                  <BoxSelect className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("suppliers.notes")}</p>
                    <p className="text-sm">{supplier.notes}</p>
                  </div>
                </div>
              )}
              {stats?.lastOrderAt && (
                <div className="flex items-start gap-3 p-3 bg-muted/40 rounded-xl">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("suppliers.lastOrder")}</p>
                    <p className="text-sm font-medium">
                      {new Date(stats.lastOrderAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {supplier.notes && (
          <p className="text-xs text-muted-foreground italic px-4 pb-4 border-t border-border pt-3 mt-2">
            {supplier.notes}
          </p>
        )}
      </SheetContent>
    </Sheet>
  );
}
