import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Clock, RefreshCw, ExternalLink, Printer } from "lucide-react";
import { Link } from "wouter";
import { PaymentIcon } from "./PaymentIcon";
import { SectionTitle } from "./SectionTitle";
import { StatCard } from "./StatCard";
import { DISCOUNT_LABEL, PAYMENT_LABEL } from "../constants";
import type { BirController } from "../hooks/use-bir-controller";

export function XReportSection({ ctl }: { ctl: BirController }) {
  const { currency, taxRate, xReport, xLoading, refetchX, printXReport } = ctl;

  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <SectionTitle
          icon={Clock}
          label="X-Report (Live Reading)"
          sub="Real-time view of current shift — does not close the shift"
        />
        <button
          onClick={() => refetchX()}
          className="h-7 w-7 rounded-lg bg-secondary/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          title="Refresh"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {(!xReport || !xReport.shift) && (
        <div className="text-center py-6 text-muted-foreground/60">
          <Clock className="h-8 w-8 mx-auto mb-2" strokeWidth={1.2} />
          <p className="text-sm font-medium">No active shift</p>
          <p className="text-xs mt-1">Open a shift in the Shifts page to see real-time data</p>
          <Link href="/shifts">
            <Button variant="outline" size="sm" className="mt-3 rounded-xl text-xs gap-1.5">
              <ExternalLink className="h-3 w-3" /> Go to Shifts
            </Button>
          </Link>
        </div>
      )}

      {!xLoading && xReport?.shift && (
        <>
          <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-xl px-3 py-2 mb-3 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Shift active since{" "}
              {xReport.shift.openedAt ? format(new Date(xReport.shift.openedAt), "h:mm a") : "--"}
            </p>
            {xReport.orFrom && (
              <p className="text-[10px] text-muted-foreground ml-auto">
                OR: {xReport.orFrom} → {xReport.orTo}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            <StatCard
              label="Transactions"
              value={String(xReport.totalTransactions)}
              color="text-primary"
            />
            <StatCard
              label="Gross Sales"
              value={formatCurrency(xReport.grossSales, currency)}
              color="text-emerald-600 dark:text-emerald-400"
            />
            <StatCard
              label="Output VAT"
              value={formatCurrency(xReport.vatAmountTotal, currency)}
              color="text-primary"
            />
            <StatCard
              label="Discounts"
              value={formatCurrency(xReport.totalDiscount, currency)}
              color="text-rose-500"
            />
          </div>

          {/* Payment breakdown */}
          {Object.keys(xReport.paymentBreakdown || {}).length > 0 && (
            <div className="mb-3">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Payment Methods
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {Object.entries(xReport.paymentBreakdown || {}).map(([pm, v]) => (
                  <div
                    key={pm}
                    className="bg-secondary/30 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5"
                  >
                    <PaymentIcon method={pm} />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold">{PAYMENT_LABEL[pm] || pm}</p>
                      <p className="text-[9px] text-muted-foreground">
                        {v.count} txn · {formatCurrency(v.total, currency)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Discount breakdown */}
          {Object.keys(xReport.discountBreakdown || {}).some(
            (k) => (xReport.discountBreakdown || {})[k]?.count > 0,
          ) && (
            <div className="mb-3">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Discount Breakdown
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {Object.entries(xReport.discountBreakdown || {})
                  .filter(([, v]) => v.count > 0)
                  .map(([dt, v]) => (
                    <div key={dt} className="bg-secondary/30 rounded-lg px-2.5 py-1.5">
                      <p className="text-[10px] font-semibold">{DISCOUNT_LABEL[dt] || dt}</p>
                      <p className="text-[9px] text-muted-foreground">
                        {v.count} txn · -{formatCurrency(v.discount, currency)}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* VAT breakdown */}
          <div className="bg-secondary/30 rounded-xl px-3 py-2 mb-3">
            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
              BIR VAT Breakdown (Running)
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {[
                { label: "VATable Sales", value: xReport.vatableSalesTotal },
                { label: `Output VAT (${taxRate}%)`, value: xReport.vatAmountTotal, primary: true },
                { label: "VAT-Exempt Sales", value: xReport.vatExemptTotal },
                { label: "Zero-Rated Sales", value: xReport.zeroRatedTotal },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <p
                    className={cn(
                      "text-[10px]",
                      row.primary ? "font-semibold text-primary" : "text-muted-foreground",
                    )}
                  >
                    {row.label}
                  </p>
                  <p
                    className={cn(
                      "text-[10px] font-bold tabular-nums",
                      row.primary ? "text-primary" : "",
                    )}
                  >
                    {formatCurrency(row.value, currency)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Button
            size="sm"
            className="rounded-xl text-xs gap-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold"
            onClick={() => printXReport(xReport)}
            data-testid="button-print-x-report"
          >
            <Printer className="h-3.5 w-3.5" /> Print X-Report
          </Button>
        </>
      )}
    </div>
  );
}
