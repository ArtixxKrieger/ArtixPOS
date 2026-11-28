import { formatCurrency, parseNumeric } from "@/lib/format";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  FileText,
  Receipt,
  SlidersHorizontal,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AmountCell } from "./AmountCell";
import { ShiftDuration } from "./ShiftDuration";
import { VarianceBadge } from "./VarianceBadge";
import { PAGE_SIZE_OPTIONS } from "../constants";
import type { ShiftsController } from "../hooks/use-shifts-controller";

export function ClosedShiftsCard({ ctl }: { ctl: ShiftsController }) {
  const {
    currency,
    selectedMonth,
    pageSize,
    setPage,
    setZReportShiftId,
    closedShifts,
    availableMonths,
    filteredShifts,
    totalPages,
    safePage,
    pagedShifts,
    mostRecentClosed,
    handleMonthChange,
    handlePageSizeChange,
  } = ctl;

  return (
    closedShifts.length > 0 && (
      <div className="glass-card rounded-2xl overflow-hidden">
        {mostRecentClosed && (
          <div className="px-4 py-3 border-b border-border/40 bg-gradient-to-br from-primary/5 to-transparent">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="font-semibold text-sm">Day-End Summary</h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {format(new Date(mostRecentClosed.openedAt!), "MMMM d, yyyy")}
                  {" · "}
                  {format(new Date(mostRecentClosed.openedAt!), "h:mm a")}
                  {mostRecentClosed.closedAt &&
                    ` — ${format(new Date(mostRecentClosed.closedAt), "h:mm a")}`}
                </p>
              </div>
              <button
                onClick={() => setZReportShiftId(mostRecentClosed.id)}
                className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 transition-colors shrink-0"
                data-testid="button-open-z-report"
              >
                <FileText className="h-3.5 w-3.5" /> View Z-Report
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-2">
              <AmountCell
                label="Gross Sales"
                value={formatCurrency(
                  parseNumeric(mostRecentClosed.totalSales ?? "0") +
                    parseNumeric(mostRecentClosed.totalExpenses ?? "0"),
                  currency,
                )}
              />
              <AmountCell
                label="Net Sales"
                value={formatCurrency(mostRecentClosed.totalSales ?? "0", currency)}
                color="text-emerald-600 dark:text-emerald-400"
              />
              <AmountCell
                label="Expenses"
                value={formatCurrency(mostRecentClosed.totalExpenses ?? "0", currency)}
                color="text-rose-500"
              />
              <AmountCell
                label="Transactions"
                value={String(mostRecentClosed.salesCount ?? 0)}
                color="text-primary"
              />
            </div>
            {(mostRecentClosed as any).variance !== null &&
              (mostRecentClosed as any).variance !== undefined && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] text-muted-foreground">Variance:</span>
                  <VarianceBadge
                    variance={parseFloat((mostRecentClosed as any).variance || "0")}
                    currency={currency}
                  />
                </div>
              )}
          </div>
        )}

        {}
        <div className="px-4 py-3 border-b border-border/40 space-y-2.5">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-muted-foreground shrink-0" />
            <h3 className="font-semibold text-sm flex-1">Shift History</h3>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
              {filteredShifts.length} shift{filteredShifts.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <select
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              data-testid="select-shift-month"
              className="flex-1 min-w-0 h-8 rounded-lg bg-secondary/60 border border-border/40 text-xs font-medium px-2 appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/40"
            >
              <option value="all">All time</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {format(new Date(m + "-01"), "MMMM yyyy")}
                </option>
              ))}
            </select>
            <select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              data-testid="select-shift-page-size"
              className="w-[72px] shrink-0 h-8 rounded-lg bg-secondary/60 border border-border/40 text-xs font-medium px-2 appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/40"
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n} / pg
                </option>
              ))}
            </select>
          </div>
        </div>

        {}
        {pagedShifts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Receipt className="h-10 w-10 text-muted-foreground/20 mb-3" strokeWidth={1.2} />
            <p className="text-sm font-medium text-muted-foreground">No shifts for this period</p>
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {pagedShifts.map((shift) => {
              const net =
                parseNumeric(shift.totalSales ?? "0") - parseNumeric(shift.totalExpenses ?? "0");
              const netStr = (net >= 0 ? "+" : "") + formatCurrency(net, currency);
              const shAny = shift as any;
              const shVariance = shAny.variance != null ? parseFloat(shAny.variance) : null;
              return (
                <div key={shift.id} data-testid={`shift-row-${shift.id}`} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-semibold text-sm">
                        {format(new Date(shift.openedAt!), "MMM d, yyyy")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {format(new Date(shift.openedAt!), "h:mm a")}
                        {" — "}
                        {shift.closedAt ? format(new Date(shift.closedAt), "h:mm a") : ""}
                        {" · "}
                        <ShiftDuration openedAt={shift.openedAt!} closedAt={shift.closedAt} />
                      </p>
                    </div>
                    <button
                      onClick={() => setZReportShiftId(shift.id)}
                      className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 transition-colors shrink-0"
                      data-testid={`button-z-report-${shift.id}`}
                    >
                      <FileText className="h-3 w-3" /> Z-Report
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <div
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full",
                        net >= 0 ? "bg-emerald-500/10" : "bg-rose-500/10",
                      )}
                    >
                      <TrendingUp
                        className={cn(
                          "h-3 w-3 shrink-0",
                          net >= 0 ? "text-emerald-500" : "text-rose-500",
                        )}
                      />
                      <span
                        className={cn(
                          "font-black tabular-nums",
                          net >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500",
                        )}
                        style={{ fontSize: "clamp(11px, 3vw, 15px)", wordBreak: "break-all" }}
                      >
                        {netStr}
                      </span>
                    </div>
                    {shVariance !== null && (
                      <VarianceBadge variance={shVariance} currency={currency} />
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <AmountCell
                      label="Opening"
                      value={formatCurrency(shift.openingBalance, currency)}
                    />
                    <AmountCell
                      label="Closing"
                      value={formatCurrency(shift.closingBalance ?? "0", currency)}
                      color="text-primary"
                    />
                    <AmountCell
                      label="Sales"
                      value={formatCurrency(shift.totalSales ?? "0", currency)}
                      color="text-emerald-600 dark:text-emerald-400"
                    />
                    <AmountCell
                      label="Expenses"
                      value={formatCurrency(shift.totalExpenses ?? "0", currency)}
                      color="text-rose-500"
                    />
                  </div>
                  {shift.notes && (
                    <p className="text-xs text-muted-foreground/60 mt-2 italic">{shift.notes}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-border/40 flex items-center justify-between gap-3">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              data-testid="button-shift-prev-page"
              className="h-8 w-8 rounded-lg bg-secondary/60 flex items-center justify-center disabled:opacity-30 hover:bg-secondary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs text-muted-foreground tabular-nums">
              Page <span className="font-semibold text-foreground">{safePage}</span> of{" "}
              <span className="font-semibold text-foreground">{totalPages}</span>
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              data-testid="button-shift-next-page"
              className="h-8 w-8 rounded-lg bg-secondary/60 flex items-center justify-center disabled:opacity-30 hover:bg-secondary transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    )
  );
}
