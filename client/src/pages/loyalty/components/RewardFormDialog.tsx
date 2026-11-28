import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { type LoyaltyReward, type Product } from "@shared/schema";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { REWARD_TYPE_OPTIONS } from "../constants";

export function RewardFormDialog({
  open,
  onClose,
  initial,
  onSave,
  products,
}: {
  open: boolean;
  onClose: () => void;
  initial?: LoyaltyReward | null;
  onSave: (data: any) => void;
  products: Product[];
}) {
  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
      type: "discount_fixed",
      pointsCost: 100,
      value: "0",
      isActive: true,
      maxRedemptions: "",
      expiresAt: "",
    },
  });
  const watchedType = form.watch("type");

  useEffect(() => {
    if (initial)
      form.reset({
        name: initial.name,
        description: initial.description ?? "",
        type: initial.type,
        pointsCost: initial.pointsCost,
        value: initial.value,
        isActive: initial.isActive ?? true,
        maxRedemptions: initial.maxRedemptions?.toString() ?? "",
        expiresAt: initial.expiresAt ?? "",
      });
    else
      form.reset({
        name: "",
        description: "",
        type: "discount_fixed",
        pointsCost: 100,
        value: "0",
        isActive: true,
        maxRedemptions: "",
        expiresAt: "",
      });
  }, [initial, open]);

  const valueLabel: Record<string, string> = {
    discount_fixed: "Discount Amount",
    discount_percent: "Discount Percent (%)",
    free_product: "Product ID",
    stamp_card: "Stamps required",
    custom: "Reward Description",
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm rounded-3xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-black">{initial ? "Edit Reward" : "New Reward"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSave)} className="space-y-3">
          <div>
            <label className="text-xs font-semibold mb-1 block">Reward Name</label>
            <Input
              {...form.register("name", { required: true })}
              placeholder="e.g. Free Coffee"
              className="rounded-xl"
            />
          </div>
          <div>
            <label className="text-xs font-semibold mb-1 block">Type</label>
            <select
              {...form.register("type")}
              className="w-full h-9 rounded-xl border border-input bg-background px-3 text-sm"
            >
              {REWARD_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold mb-1 block">Points Cost</label>
              <Input
                type="number"
                min="1"
                {...form.register("pointsCost", { valueAsNumber: true })}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">
                {valueLabel[watchedType] ?? "Value"}
              </label>
              {watchedType === "free_product" ? (
                <select
                  {...form.register("value")}
                  className="w-full h-9 rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="">Select product…</option>
                  {products.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}
                    </option>
                  ))}
                </select>
              ) : (
                <Input {...form.register("value")} placeholder="0" className="rounded-xl" />
              )}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold mb-1 block">Description (optional)</label>
            <Input
              {...form.register("description")}
              placeholder="Short description for customers"
              className="rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold mb-1 block">Max Redemptions</label>
              <Input
                type="number"
                min="1"
                {...form.register("maxRedemptions")}
                placeholder="Unlimited"
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">Expires At</label>
              <Input type="date" {...form.register("expiresAt")} className="rounded-xl" />
            </div>
          </div>
          <div className="flex items-center justify-between bg-muted/30 rounded-xl px-3 py-2.5">
            <label className="text-xs font-semibold">Active</label>
            <Switch
              checked={form.watch("isActive")}
              onCheckedChange={(v) => form.setValue("isActive", v)}
            />
          </div>
          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 rounded-2xl"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1 rounded-2xl">
              Save Reward
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
