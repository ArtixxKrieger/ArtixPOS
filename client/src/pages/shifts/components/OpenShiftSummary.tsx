import { Button } from "@/components/ui/button";
import { formatCurrency, parseNumeric } from "@/lib/format";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Clock, ArrowDownCircle, ArrowUpCircle, Square, Play } from "lucide-react";
import { AmountCell } from "./AmountCell";
import { ShiftDuration } from "./ShiftDuration";
import { emptyDenoms } from "../utils";
import type { ShiftsController } from "../hooks/use-shifts-controller";

export function OpenShiftSummary({ ctl }: { ctl: ShiftsController }) {
  const {
    openShift,
    currency,
    setShowOpen,
    setOpenDenoms,
    setOpenBalanceManual,
    setOpenNotes,
    setShowClose,
    setCloseDenoms,
    setCloseBalanceManual,
    setCloseNotes,
    setShowAdj,
    setAdjType,
    setAdjAmount,
    setAdjReason,
    totalSalesNum,
    totalExpensesNum,
    cashInNum,
    cashOutNum,
    expectedClosing,
    cashAdjs,
  } = ctl;

  return openShift ? (
    <div className="glass-card rounded-3xl p-5 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent border-emerald-500/20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl -z-10" />

      {}
      <div className="flex items-center gap-2 mb-4">
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">Shift Active</p>
        <span className="ml-auto text-xs text-muted-foreground flex items-center gap-1 shrink-0">
          <Clock className="h-3.5 w-3.5" />
          <ShiftDuration openedAt={openShift.openedAt!} />
        </span>
      </div>

      {}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        <AmountCell
          label="Opening Cash"
          value={formatCurrency(openShift.openingBalance, currency)}
        />
        <AmountCell
          label="Sales"
          value={formatCurrency(totalSalesNum, currency)}
          color="text-emerald-600 dark:text-emerald-400"
        />
        {cashInNum > 0 || cashOutNum > 0 ? (
          <>
            <AmountCell
              label="Cash In"
              value={formatCurrency(cashInNum, currency)}
              color="text-blue-600 dark:text-blue-400"
            />
            <AmountCell
              label="Cash Out"
              value={formatCurrency(cashOutNum, currency)}
              color="text-rose-500"
            />
          </>
        ) : (
          <>
            <AmountCell
              label="Expenses"
              value={formatCurrency(totalExpensesNum, currency)}
              color="text-rose-500"
            />
            <AmountCell
              label="Expected Closing"
              value={formatCurrency(expectedClosing, currency)}
              color="text-primary"
            />
          </>
        )}
      </div>

      {}
      {(cashInNum > 0 || cashOutNum > 0) && (
        <div className="bg-primary/8 border border-primary/15 rounded-xl px-3 py-2 flex items-center justify-between mb-3">
          <span className="text-xs text-muted-foreground">Expected Closing Balance</span>
          <span className="text-sm font-bold tabular-nums text-primary">
            {formatCurrency(expectedClosing, currency)}
          </span>
        </div>
      )}

      {}
      {cashAdjs.length > 0 && (
        <div className="mb-3 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            Cash Adjustments
          </p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {cashAdjs.map((adj, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs border",
                  adj.type === "in"
                    ? "bg-blue-500/8 border-blue-500/20"
                    : "bg-rose-500/8 border-rose-500/20",
                )}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {adj.type === "in" ? (
                    <ArrowDownCircle className="h-3 w-3 text-blue-500 shrink-0" />
                  ) : (
                    <ArrowUpCircle className="h-3 w-3 text-rose-500 shrink-0" />
                  )}
                  <span
                    className={cn(
                      "font-medium",
                      adj.type === "in" ? "text-blue-600 dark:text-blue-400" : "text-rose-500",
                    )}
                  >
                    {adj.type === "in" ? "Cash In" : "Cash Out"}
                  </span>
                  {adj.reason && (
                    <span className="text-muted-foreground truncate">· {adj.reason}</span>
                  )}
                </div>
                <div className="text-right shrink-0 ml-2">
                  <span className="font-bold tabular-nums">
                    {formatCurrency(parseNumeric(adj.amount), currency)}
                  </span>
                  <p className="text-[9px] text-muted-foreground">
                    {format(new Date(adj.timestamp), "h:mm a")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 rounded-xl gap-1.5 border-blue-400/40 text-blue-600 hover:bg-blue-500/10 dark:text-blue-400"
          onClick={() => {
            setAdjType("in");
            setAdjAmount("");
            setAdjReason("");
            setShowAdj(true);
          }}
        >
          <ArrowDownCircle className="h-4 w-4" /> Cash In
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 rounded-xl gap-1.5 border-rose-400/40 text-rose-500 hover:bg-rose-500/10"
          onClick={() => {
            setAdjType("out");
            setAdjAmount("");
            setAdjReason("");
            setShowAdj(true);
          }}
        >
          <ArrowUpCircle className="h-4 w-4" /> Cash Out
        </Button>
        <Button
          size="sm"
          className="flex-1 rounded-xl font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20 gap-1.5"
          onClick={() => {
            setCloseDenoms(emptyDenoms());
            setCloseBalanceManual("");
            setCloseNotes("");
            setShowClose(true);
          }}
          data-testid="button-close-shift"
        >
          <Square className="h-4 w-4" /> Close
        </Button>
      </div>
    </div>
  ) : (
    <div className="glass-card rounded-2xl p-5 text-center">
      <div className="h-12 w-12 rounded-2xl bg-muted/40 flex items-center justify-center mx-auto mb-3">
        <Clock className="h-6 w-6 text-muted-foreground/40" />
      </div>
      <p className="font-semibold mb-1">No active shift</p>
      <p className="text-sm text-muted-foreground/70 mb-4">
        Open a shift to start tracking sales and cash
      </p>
      <Button
        onClick={() => {
          setOpenDenoms(emptyDenoms());
          setOpenBalanceManual("");
          setOpenNotes("");
          setShowOpen(true);
        }}
        className="rounded-xl"
        data-testid="button-open-shift"
      >
        <Play className="h-4 w-4 mr-2" /> Open Shift
      </Button>
    </div>
  );
}
