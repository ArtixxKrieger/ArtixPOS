import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatCurrency, parseNumeric } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import type { ShiftsController } from "../hooks/use-shifts-controller";

export function AdjustCashDialog({ ctl }: { ctl: ShiftsController }) {
  const {
    currency,
    showAdj,
    setShowAdj,
    adjType,
    setAdjType,
    adjAmount,
    setAdjAmount,
    adjReason,
    setAdjReason,
    adjMutation,
  } = ctl;

  return (
    <Dialog open={showAdj} onOpenChange={setShowAdj}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {adjType === "in" ? (
              <>
                <ArrowDownCircle className="h-5 w-5 text-blue-500" /> Cash In
              </>
            ) : (
              <>
                <ArrowUpCircle className="h-5 w-5 text-rose-500" /> Cash Out
              </>
            )}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          <div className="flex gap-1 p-1 bg-secondary/40 rounded-xl">
            <button
              onClick={() => setAdjType("in")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg transition-all",
                adjType === "in"
                  ? "bg-background shadow-sm text-blue-600 dark:text-blue-400"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <ArrowDownCircle className="h-3.5 w-3.5" /> Cash In
            </button>
            <button
              onClick={() => setAdjType("out")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg transition-all",
                adjType === "out"
                  ? "bg-background shadow-sm text-rose-500"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <ArrowUpCircle className="h-3.5 w-3.5" /> Cash Out
            </button>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5">Amount</p>
            <Input
              type="number"
              inputMode="decimal"
              placeholder="0.00"
              value={adjAmount}
              onChange={(e) => setAdjAmount(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5">Reason (optional)</p>
            <Input
              placeholder={
                adjType === "in" ? "e.g. Petty cash replenishment" : "e.g. Expense reimbursement"
              }
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <Button
            className={cn(
              "w-full rounded-xl",
              adjType === "in" ? "bg-blue-600 hover:bg-blue-700" : "bg-rose-500 hover:bg-rose-600",
            )}
            onClick={() => adjMutation.mutate()}
            disabled={adjMutation.isPending || !adjAmount || parseFloat(adjAmount) <= 0}
          >
            {adjType === "in" ? (
              <ArrowDownCircle className="h-4 w-4 mr-2" />
            ) : (
              <ArrowUpCircle className="h-4 w-4 mr-2" />
            )}
            Record {adjType === "in" ? "Cash In" : "Cash Out"} —{" "}
            {formatCurrency(parseNumeric(adjAmount || "0"), currency)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
