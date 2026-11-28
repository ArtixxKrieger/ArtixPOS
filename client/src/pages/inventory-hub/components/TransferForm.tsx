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
import { ArrowRightLeft, Plus, XCircle, AlertCircle } from "lucide-react";
import { useState } from "react";
import { type Product } from "../types";

export function TransferForm({
  products,
  onClose,
  onSuccess,
}: {
  products: Product[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [fromBranch, setFromBranch] = useState("");
  const [toBranch, setToBranch] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<{ productId: string; quantity: string }[]>([
    { productId: "", quantity: "1" },
  ]);

  const addItem = () => setItems((prev) => [...prev, { productId: "", quantity: "1" }]);
  const removeItem = (i: number) => setItems((prev) => prev.filter((_, idx) => idx !== i));
  const setItem = (i: number, key: "productId" | "quantity", val: string) =>
    setItems((prev) => prev.map((item, idx) => (idx === i ? { ...item, [key]: val } : item)));

  const mutation = useMutation({
    mutationFn: () => {
      const validItems = items.filter((i) => i.productId && Number(i.quantity) > 0);
      if (validItems.length === 0) throw new Error("Add at least one item");
      return apiRequest("POST", "/api/stock-transfers", {
        fromBranchId: fromBranch ? Number(fromBranch) : null,
        toBranchId: toBranch ? Number(toBranch) : null,
        notes: notes || undefined,
        items: validItems.map((i) => ({
          productId: Number(i.productId),
          productName: products.find((p) => String(p.id) === i.productId)?.name ?? "Unknown",
          quantity: Number(i.quantity),
        })),
      });
    },
    onSuccess,
    onError: (_e: Error) => {},
  });

  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="w-[calc(100vw-24px)] max-w-lg sm:w-full rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-4 w-4" /> New Stock Transfer
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">From Branch ID</label>
              <Input
                className="mt-1"
                type="number"
                placeholder="Branch ID"
                value={fromBranch}
                onChange={(e) => setFromBranch(e.target.value)}
                data-testid="input-transfer-from"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">To Branch ID</label>
              <Input
                className="mt-1"
                type="number"
                placeholder="Branch ID"
                value={toBranch}
                onChange={(e) => setToBranch(e.target.value)}
                data-testid="input-transfer-to"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-muted-foreground">Items to Transfer</label>
              <button
                onClick={addItem}
                className="text-xs text-primary hover:underline flex items-center gap-0.5"
              >
                <Plus className="h-3 w-3" /> Add item
              </button>
            </div>
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <Select value={item.productId} onValueChange={(v) => setItem(i, "productId", v)}>
                    <SelectTrigger
                      className="flex-1 min-w-0"
                      data-testid={`select-transfer-product-${i}`}
                    >
                      <SelectValue placeholder="Select product..." />
                    </SelectTrigger>
                    <SelectContent>
                      {products
                        .filter((p) => p.trackStock)
                        .map((p) => (
                          <SelectItem key={p.id} value={String(p.id)}>
                            {p.name} ({p.stock ?? 0})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min="1"
                    className="w-16 shrink-0"
                    value={item.quantity}
                    onChange={(e) => setItem(i, "quantity", e.target.value)}
                    data-testid={`input-transfer-qty-${i}`}
                  />
                  {items.length > 1 && (
                    <button
                      onClick={() => removeItem(i)}
                      className="text-muted-foreground hover:text-destructive shrink-0"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
            <Textarea
              className="mt-1 resize-none"
              rows={2}
              placeholder="Reason for transfer..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              data-testid="input-transfer-notes"
            />
          </div>

          <div className="glass-card rounded-xl p-3 flex items-start gap-2 text-xs text-muted-foreground">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              Stock is deducted from source branch immediately. Destination branch stock updates
              when you mark the transfer as Received.
            </span>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending}
              data-testid="button-submit-transfer"
            >
              {mutation.isPending ? "Creating..." : "Create Transfer"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
