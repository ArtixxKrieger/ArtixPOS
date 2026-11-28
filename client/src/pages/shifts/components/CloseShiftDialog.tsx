import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Square, X, Coins, Banknote } from "lucide-react";
import { DenomCounter } from "./DenomCounter";
import { VarianceBadge } from "./VarianceBadge";
import { denomTotal } from "../utils";
import type { ShiftsController } from "../hooks/use-shifts-controller";

export function CloseShiftDialog({ ctl }: { ctl: ShiftsController }) {
  const {
    currency,
    showClose,
    setShowClose,
    closeDenoms,
    setCloseDenoms,
    useCloseDenoms,
    setUseCloseDenoms,
    closeBalanceManual,
    setCloseBalanceManual,
    closeNotes,
    setCloseNotes,
    openingNum,
    totalSalesNum,
    totalExpensesNum,
    cashInNum,
    cashOutNum,
    expectedClosing,
    closingNum,
    variance,
    closeMutation,
  } = ctl;

  return (
    <Dialog open={showClose} onOpenChange={setShowClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border/40 shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Square className="h-5 w-5 text-rose-500" /> Close Shift
            </DialogTitle>
            <button
              onClick={() => setShowClose(false)}
              className="h-8 w-8 rounded-lg hover:bg-secondary flex items-center justify-center text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </DialogHeader>
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
          {}
          <div className="bg-secondary/40 rounded-xl p-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Opening Cash</span>
              <span className="font-medium tabular-nums">
                {formatCurrency(openingNum, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Net Sales</span>
              <span className="font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                +{formatCurrency(totalSalesNum, currency)}
              </span>
            </div>
            {cashInNum > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cash In (Adjustments)</span>
                <span className="font-medium tabular-nums text-blue-600 dark:text-blue-400">
                  +{formatCurrency(cashInNum, currency)}
                </span>
              </div>
            )}
            {cashOutNum > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cash Out (Adjustments)</span>
                <span className="font-medium tabular-nums text-rose-500">
                  -{formatCurrency(cashOutNum, currency)}
                </span>
              </div>
            )}
            {totalExpensesNum > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expenses</span>
                <span className="font-medium tabular-nums text-rose-500">
                  -{formatCurrency(totalExpensesNum, currency)}
                </span>
              </div>
            )}
            <div className="border-t border-border/40 pt-1.5 flex justify-between font-bold">
              <span>Expected Closing</span>
              <span className="text-primary tabular-nums">
                {formatCurrency(expectedClosing, currency)}
              </span>
            </div>
          </div>

          {}
          <div className="flex gap-1 p-1 bg-secondary/40 rounded-xl">
            <button
              onClick={() => setUseCloseDenoms(true)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg transition-all",
                useCloseDenoms
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Coins className="h-3.5 w-3.5" /> Count Bills &amp; Coins
            </button>
            <button
              onClick={() => setUseCloseDenoms(false)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg transition-all",
                !useCloseDenoms
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Banknote className="h-3.5 w-3.5" /> Manual Entry
            </button>
          </div>

          {useCloseDenoms ? (
            <DenomCounter value={closeDenoms} onChange={setCloseDenoms} currency={currency} />
          ) : (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-1.5">
                Actual Closing Balance
              </p>
              <Input
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={closeBalanceManual}
                onChange={(e) => setCloseBalanceManual(e.target.value)}
                className="rounded-xl"
              />
            </div>
          )}

          {}
          {(closingNum > 0 || (useCloseDenoms && denomTotal(closeDenoms) > 0)) && (
            <div className="space-y-2">
              <div className="bg-secondary/40 rounded-xl p-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Actual Closing</span>
                <span className="font-bold tabular-nums">
                  {formatCurrency(closingNum, currency)}
                </span>
              </div>
              <VarianceBadge variance={variance} currency={currency} />
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5">Notes (optional)</p>
            <Textarea
              placeholder="Closing notes..."
              value={closeNotes}
              onChange={(e) => setCloseNotes(e.target.value)}
              rows={2}
              className="resize-none rounded-xl text-sm"
            />
          </div>
        </div>
        <div className="px-5 pb-5 pt-3 border-t border-border/40 shrink-0">
          <Button
            variant="destructive"
            className="w-full rounded-xl"
            onClick={() => closeMutation.mutate()}
            disabled={closeMutation.isPending}
          >
            <Square className="h-4 w-4 mr-2" /> Close Shift
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
