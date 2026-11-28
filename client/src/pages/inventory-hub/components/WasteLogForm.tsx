import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { WASTE_REASONS } from "../constants";
import { type Ingredient, type Product } from "../types";

export function WasteLogForm({
  products,
  ingredients,
  currency,
  isFoodBeverage,
  onClose,
  onSuccess,
}: {
  products: Product[];
  ingredients: Ingredient[];
  currency: string;
  isFoodBeverage?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    type: (isFoodBeverage ? "ingredient" : "product") as "product" | "ingredient" | "manual",
    productId: "",
    ingredientId: "",
    itemName: "",
    quantity: "",
    unit: isFoodBeverage ? "kg" : "pcs",
    reason: isFoodBeverage ? "cooking_loss" : "expired",
    costImpact: "",
    note: "",
  });
  const [formError, setFormError] = useState<string | null>(null);

  function validate(): string | null {
    if (form.type === "product" && !form.productId) return "Please select a product";
    if (form.type === "ingredient" && !form.ingredientId) return "Please select an ingredient";
    if (form.type === "manual" && !form.itemName.trim()) return "Item name is required";
    if (!form.quantity || Number(form.quantity) <= 0) return "Quantity must be greater than 0";
    return null;
  }

  const mutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/waste-log", {
        productId: form.type === "product" && form.productId ? Number(form.productId) : null,
        ingredientId:
          form.type === "ingredient" && form.ingredientId ? Number(form.ingredientId) : null,
        itemName:
          form.type === "product"
            ? (products.find((p) => String(p.id) === form.productId)?.name ?? form.itemName)
            : form.type === "ingredient"
              ? (ingredients.find((i) => String(i.id) === form.ingredientId)?.name ?? form.itemName)
              : form.itemName,
        quantity: form.quantity,
        unit:
          form.type === "ingredient"
            ? (ingredients.find((i) => String(i.id) === form.ingredientId)?.unit ?? form.unit)
            : form.unit,
        reason: form.reason,
        costImpact: form.costImpact || "0",
        note: form.note || undefined,
      }),
    onSuccess,
    onError: () => setFormError("Failed to save. Please try again."),
  });

  const set = (key: keyof typeof form, val: string) => {
    setFormError(null);
    setForm((f) => ({ ...f, [key]: val }));
  };

  const selectedProduct = products.find((p) => String(p.id) === form.productId);
  const selectedIngredient = ingredients.find((i) => String(i.id) === form.ingredientId);

  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="w-[calc(100vw-24px)] max-w-md sm:w-full rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="h-4 w-4" /> Log Waste / Write-off
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Item Type</label>
            <div className="flex gap-2 mt-1.5">
              {(["product", "ingredient", "manual"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => set("type", t)}
                  className={[
                    "flex-1 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize",
                    form.type === t
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground hover:border-primary/50",
                  ].join(" ")}
                >
                  {t === "manual" ? "Other" : t}
                </button>
              ))}
            </div>
          </div>

          {form.type === "product" && (
            <div>
              <label className="text-xs font-medium text-muted-foreground">Product</label>
              <Select value={form.productId} onValueChange={(v) => set("productId", v)}>
                <SelectTrigger className="mt-1" data-testid="select-waste-product">
                  <SelectValue placeholder="Select product..." />
                </SelectTrigger>
                <SelectContent>
                  {products
                    .filter((p) => p.trackStock)
                    .map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name} ({p.stock ?? 0} in stock)
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {selectedProduct && (
                <p className="text-xs text-muted-foreground mt-1">
                  Current stock: {selectedProduct.stock ?? 0} units
                </p>
              )}
            </div>
          )}

          {form.type === "ingredient" && (
            <div>
              <label className="text-xs font-medium text-muted-foreground">Ingredient</label>
              <Select value={form.ingredientId} onValueChange={(v) => set("ingredientId", v)}>
                <SelectTrigger className="mt-1" data-testid="select-waste-ingredient">
                  <SelectValue placeholder="Select ingredient..." />
                </SelectTrigger>
                <SelectContent>
                  {ingredients.map((i) => (
                    <SelectItem key={i.id} value={String(i.id)}>
                      {i.name} ({i.stockQty} {i.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedIngredient && (
                <p className="text-xs text-muted-foreground mt-1">
                  Current stock: {selectedIngredient.stockQty} {selectedIngredient.unit}
                </p>
              )}
            </div>
          )}

          {form.type === "manual" && (
            <div>
              <label className="text-xs font-medium text-muted-foreground">Item Name</label>
              <Input
                className="mt-1"
                placeholder="e.g. Paper bags, Cleaning supplies"
                value={form.itemName}
                onChange={(e) => set("itemName", e.target.value)}
                data-testid="input-waste-item-name"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Quantity</label>
              <Input
                className="mt-1"
                type="number"
                min="0"
                step="any"
                placeholder="0"
                value={form.quantity}
                onChange={(e) => set("quantity", e.target.value)}
                data-testid="input-waste-quantity"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Unit</label>
              <Select value={form.unit} onValueChange={(v) => set("unit", v)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["pcs", "kg", "g", "l", "ml", "box", "bag", "bottle"].map((u) => (
                    <SelectItem key={u} value={u}>
                      {u}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Reason</label>
            <Select value={form.reason} onValueChange={(v) => set("reason", v)}>
              <SelectTrigger className="mt-1" data-testid="select-waste-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WASTE_REASONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">
              Cost Impact ({currency})
            </label>
            <Input
              className="mt-1"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={form.costImpact}
              onChange={(e) => set("costImpact", e.target.value)}
              data-testid="input-waste-cost"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Note (optional)</label>
            <Textarea
              className="mt-1 resize-none"
              rows={2}
              placeholder="Additional details..."
              value={form.note}
              onChange={(e) => set("note", e.target.value)}
              data-testid="input-waste-note"
            />
          </div>

          {formError && (
            <p className="text-xs text-destructive font-medium bg-destructive/10 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                const err = validate();
                if (err) {
                  setFormError(err);
                  return;
                }
                setFormError(null);
                mutation.mutate();
              }}
              disabled={mutation.isPending}
              data-testid="button-submit-waste"
            >
              {mutation.isPending ? "Logging..." : "Log Waste"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
