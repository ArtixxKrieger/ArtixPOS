import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import {
  BarChart3,
  Hash,
  Users,
  Printer,
  Download,
  Archive,
  BookOpen,
  Receipt,
} from "lucide-react";
import { PaymentIcon } from "./PaymentIcon";
import { SectionTitle } from "./SectionTitle";
import { StatCard } from "./StatCard";
import { PAYMENT_LABEL } from "../constants";
import type { BirController } from "../hooks/use-bir-controller";

export function MonthlyReportsSection({ ctl }: { ctl: BirController }) {
  const {
    currency,
    selectedMonth,
    setSelectedMonth,
    setShow2550M,
    setInputTax,
    monthOptions,
    monthlySummary,
    monthlyLoading,
    downloadEjournal,
    downloadEsales,
    printVatSummary,
  } = ctl;

  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <SectionTitle
          icon={BarChart3}
          label="Monthly VAT Report"
          sub="For BIR Form 2550M/Q filing reference"
        />
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="h-8 rounded-xl bg-secondary/60 border border-border/40 text-xs font-medium px-2 appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/40 shrink-0"
          data-testid="select-bir-month"
        >
          {monthOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {monthlySummary && (
        <>
          {/* OR Range */}
          {monthlySummary.orFrom && (
            <div className="bg-primary/8 border border-primary/20 rounded-xl px-3 py-2 mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Hash className="h-3.5 w-3.5 text-primary" />
                <p className="text-xs font-semibold">
                  OR Range for {format(new Date(monthlySummary.month + "-01"), "MMMM yyyy")}
                </p>
              </div>
              <p className="text-xs font-bold tabular-nums text-primary">
                {monthlySummary.orFrom} → {monthlySummary.orTo}
              </p>
            </div>
          )}

          {/* Summary grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
            <StatCard
              label="Transactions"
              value={String(monthlySummary.totalTransactions)}
              color="text-primary"
            />
            <StatCard
              label="Gross Sales"
              value={formatCurrency(monthlySummary.grossSales, currency)}
              color="text-emerald-600 dark:text-emerald-400"
            />
            <StatCard
              label="Output VAT"
              value={formatCurrency(monthlySummary.outputVat, currency)}
              color="text-primary"
            />
            <StatCard
              label="VATable Sales"
              value={formatCurrency(monthlySummary.vatableSales, currency)}
            />
            <StatCard
              label="VAT-Exempt"
              value={formatCurrency(monthlySummary.vatExemptSales, currency)}
            />
            <StatCard
              label="Zero-Rated"
              value={formatCurrency(monthlySummary.zeroRatedSales, currency)}
            />
          </div>

          {/* Discount summary */}
          <div className="bg-secondary/30 rounded-xl px-3 py-2 mb-3">
            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
              Discount Summary
            </p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium">Total Discounts</p>
                <p className="text-[10px] text-muted-foreground">All discount types</p>
              </div>
              <p className="text-sm font-bold tabular-nums text-rose-500">
                {formatCurrency(monthlySummary.totalDiscount, currency)}
              </p>
            </div>
            {monthlySummary.scPwdCount > 0 && (
              <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-border/30">
                <div className="flex items-center gap-1.5">
                  <Users className="h-3 w-3 text-amber-500" />
                  <div>
                    <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                      SC/PWD Discounts
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {monthlySummary.scPwdCount} transaction
                      {monthlySummary.scPwdCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-bold tabular-nums text-amber-600 dark:text-amber-400">
                  {formatCurrency(monthlySummary.scPwdDiscount, currency)}
                </p>
              </div>
            )}
          </div>

          {/* Payment breakdown */}
          {Object.keys(monthlySummary.paymentBreakdown || {}).length > 0 && (
            <div className="mb-3">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Payment Method Breakdown
              </p>
              <div className="space-y-1.5">
                {Object.entries(monthlySummary.paymentBreakdown || {})
                  .sort(([, a], [, b]) => b.total - a.total)
                  .map(([pm, v]) => {
                    const pct =
                      monthlySummary.grossSales > 0
                        ? (v.total / monthlySummary.grossSales) * 100
                        : 0;
                    return (
                      <div key={pm} className="bg-secondary/30 rounded-lg px-3 py-2">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1.5">
                            <PaymentIcon method={pm} />
                            <span className="text-xs font-medium">
                              {PAYMENT_LABEL[pm] || pm.toUpperCase()}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              ({v.count} txns)
                            </span>
                          </div>
                          <span className="text-xs font-bold tabular-nums">
                            {formatCurrency(v.total, currency)}
                          </span>
                        </div>
                        <div className="h-1 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary/60 rounded-full"
                            style={{ width: `${pct.toFixed(1)}%` }}
                          />
                        </div>
                        <p className="text-[9px] text-muted-foreground mt-0.5 text-right">
                          {pct.toFixed(1)}% of gross
                        </p>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl text-xs gap-1.5 h-10"
              onClick={printVatSummary}
              data-testid="button-print-vat-summary"
            >
              <Printer className="h-3.5 w-3.5" /> Print VAT Summary
            </Button>
            <Button
              size="sm"
              className="rounded-xl text-xs gap-1.5 h-10 font-bold"
              onClick={downloadEsales}
              data-testid="button-download-esales"
            >
              <Download className="h-3.5 w-3.5" /> Download eSales CSV
            </Button>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="w-full rounded-xl text-xs gap-1.5 h-10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/8 font-semibold mt-1"
            onClick={downloadEjournal}
            data-testid="button-download-ejournal"
          >
            <Archive className="h-3.5 w-3.5" /> Download E-Journal (.txt)
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="w-full rounded-xl text-xs gap-1.5 h-10 border-primary/30 text-primary hover:bg-primary/8 font-semibold mt-1"
            onClick={() => {
              setInputTax("0");
              setShow2550M(true);
            }}
            data-testid="button-open-2550m"
          >
            <BookOpen className="h-3.5 w-3.5" /> Pre-fill BIR Form 2550M
          </Button>
        </>
      )}

      {!monthlyLoading && monthlySummary && monthlySummary.totalTransactions === 0 && (
        <div className="text-center py-4 text-muted-foreground/60 mt-2">
          <Receipt className="h-7 w-7 mx-auto mb-1.5" strokeWidth={1.2} />
          <p className="text-xs">
            No sales recorded for {format(new Date(selectedMonth + "-01"), "MMMM yyyy")}
          </p>
        </div>
      )}
    </div>
  );
}
