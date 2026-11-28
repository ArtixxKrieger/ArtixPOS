import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { type LoyaltyTier } from "@shared/schema";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export function TierFormDialog({
  open,
  onClose,
  initial,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  initial?: LoyaltyTier | null;
  onSave: (data: Partial<LoyaltyTier>) => void;
}) {
  const form = useForm({
    defaultValues: {
      name: "",
      minLifetimePoints: 0,
      multiplier: "1",
      color: "#CD7F32",
      perks: "",
      sortOrder: 0,
    },
  });
  useEffect(() => {
    if (initial)
      form.reset({
        name: initial.name,
        minLifetimePoints: initial.minLifetimePoints,
        multiplier: initial.multiplier,
        color: initial.color,
        perks: initial.perks ?? "",
        sortOrder: initial.sortOrder,
      });
    else
      form.reset({
        name: "",
        minLifetimePoints: 0,
        multiplier: "1",
        color: "#CD7F32",
        perks: "",
        sortOrder: 0,
      });
  }, [initial, open]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-black">{initial ? "Edit Tier" : "New Tier"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSave)} className="space-y-3">
          <div>
            <label className="text-xs font-semibold mb-1 block">Tier Name</label>
            <Input
              {...form.register("name", { required: true })}
              placeholder="e.g. Gold"
              className="rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold mb-1 block">Min Lifetime Points</label>
              <Input
                type="number"
                min="0"
                {...form.register("minLifetimePoints", { valueAsNumber: true })}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">Points Multiplier</label>
              <Input
                type="number"
                step="0.1"
                min="1"
                {...form.register("multiplier")}
                placeholder="1.5"
                className="rounded-xl"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold mb-1 block">Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  {...form.register("color")}
                  className="h-9 w-12 rounded-lg border border-border cursor-pointer"
                />
                <Input
                  {...form.register("color")}
                  placeholder="#CD7F32"
                  className="rounded-xl text-xs"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">Sort Order</label>
              <Input
                type="number"
                min="0"
                {...form.register("sortOrder", { valueAsNumber: true })}
                className="rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold mb-1 block">Perks Description</label>
            <Input
              {...form.register("perks")}
              placeholder="2× points · Birthday bonus"
              className="rounded-xl"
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
              Save Tier
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
