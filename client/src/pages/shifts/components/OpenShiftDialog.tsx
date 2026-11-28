import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseNumeric, formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Play, X, Coins, Banknote } from "lucide-react";
import { DenomCounter } from "./DenomCounter";
import type { ShiftsController } from "../hooks/use-shifts-controller";

export function OpenShiftDialog({ ctl }: { ctl: ShiftsController }) {
  const {
    currency,
    showOpen,
    setShowOpen,
    openDenoms,
    setOpenDenoms,
    useOpenDenoms,
    setUseOpenDenoms,
    openBalanceManual,
    setOpenBalanceManual,
    openNotes,
    setOpenNotes,
    openingBalance,
    openMutation,
  } = ctl;

  return (
    <Dialog open={showOpen} onOpenChange={setShowOpen}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border/40 shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Play className="h-5 w-5 text-emerald-500" /> Open Shift
            </DialogTitle>
            <button
              onClick={() => setShowOpen(false)}
              className="h-8 w-8 rounded-lg hover:bg-secondary flex items-center justify-center text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </DialogHeader>
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
          {}
          <div className="flex gap-1 p-1 bg-secondary/40 rounded-xl">
            <button
              onClick={() => setUseOpenDenoms(true)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg transition-all",
                useOpenDenoms
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Coins className="h-3.5 w-3.5" /> Count Bills &amp; Coins
            </button>
            <button
              onClick={() => setUseOpenDenoms(false)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg transition-all",
                !useOpenDenoms
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Banknote className="h-3.5 w-3.5" /> Manual Entry
            </button>
          </div>

          {useOpenDenoms ? (
            <DenomCounter value={openDenoms} onChange={setOpenDenoms} currency={currency} />
          ) : (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-1.5">Opening Balance</p>
              <Input
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={openBalanceManual}
                onChange={(e) => setOpenBalanceManual(e.target.value)}
                className="rounded-xl"
              />
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5">Notes (optional)</p>
            <Textarea
              placeholder="Shift notes..."
              value={openNotes}
              onChange={(e) => setOpenNotes(e.target.value)}
              rows={2}
              className="resize-none rounded-xl text-sm"
            />
          </div>
        </div>
        <div className="px-5 pb-5 pt-3 border-t border-border/40 shrink-0">
          <Button
            className="w-full rounded-xl"
            onClick={() => openMutation.mutate()}
            disabled={openMutation.isPending || parseNumeric(openingBalance) < 0}
          >
            <Play className="h-4 w-4 mr-2" />
            Open Shift with {formatCurrency(parseNumeric(openingBalance || "0"), currency)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
