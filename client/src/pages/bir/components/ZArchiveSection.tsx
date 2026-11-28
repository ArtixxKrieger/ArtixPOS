import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  Archive,
  ExternalLink,
  FileText,
  XCircle,
  AlertTriangle,
  Hash,
  Printer,
} from "lucide-react";
import { Link } from "wouter";
import { PaymentIcon } from "./PaymentIcon";
import { SectionTitle } from "./SectionTitle";
import { StatCard } from "./StatCard";
import { DISCOUNT_LABEL, PAYMENT_LABEL } from "../constants";
import type { BirController } from "../hooks/use-bir-controller";

export function ZArchiveSection({ ctl }: { ctl: BirController }) {
  const {
    currency,
    taxRate,
    zReportShiftId,
    setZReportShiftId,
    closedShifts,
    zReport,
    zReportLoading,
    printZReport,
  } = ctl;

  return (
    <div className="glass-card rounded-2xl p-4">
      <SectionTitle
        icon={Archive}
        label="Z-Report Archive"
        sub="BIR-required end-of-shift reports — keep on file for 10 years"
      />
      {closedShifts.length === 0 ? (
        <div className="text-center py-5 text-muted-foreground/60">
          <Archive className="h-7 w-7 mx-auto mb-2" strokeWidth={1.2} />
          <p className="text-xs">
            No closed shifts yet — Z-Reports are generated when you close a shift
          </p>
          <Link href="/shifts">
            <Button variant="outline" size="sm" className="mt-3 rounded-xl text-xs gap-1.5">
              <ExternalLink className="h-3 w-3" /> Go to Shifts
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {closedShifts.map((shift) => (
            <div
              key={shift.id}
              className="flex items-center justify-between gap-3 bg-secondary/30 rounded-xl px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold">
                  {shift.openedAt ? format(new Date(shift.openedAt), "MMMM d, yyyy") : "—"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {shift.openedAt ? format(new Date(shift.openedAt), "h:mm a") : ""}
                  {shift.closedAt ? ` — ${format(new Date(shift.closedAt), "h:mm a")}` : ""}
                  {" · "}
                  {formatCurrency(shift.totalSales ?? "0", currency)} sales
                </p>
              </div>
              <button
                onClick={() => setZReportShiftId(shift.id)}
                className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 transition-colors shrink-0"
                data-testid={`button-bir-z-report-${shift.id}`}
              >
                <FileText className="h-3 w-3" /> Z-Report
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Z-Report modal */}
      {zReportShiftId && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm px-4 pb-4 sm:pb-0"
          onClick={() => setZReportShiftId(null)}
        >
          <div
            className="bg-background rounded-3xl w-full max-w-md max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-background/95 backdrop-blur border-b border-border/30 px-5 py-4 flex items-center justify-between rounded-t-3xl z-10">
              <div>
                <p className="font-bold text-sm">Z-Report</p>
                {zReport?.shift?.openedAt && (
                  <p className="text-[11px] text-muted-foreground">
                    {format(new Date(zReport.shift.openedAt), "MMM d, yyyy")}
                    {" · "}
                    {format(new Date(zReport.shift.openedAt), "h:mm a")}
                    {zReport.shift.closedAt &&
                      ` — ${format(new Date(zReport.shift.closedAt), "h:mm a")}`}
                  </p>
                )}
              </div>
              <button
                onClick={() => setZReportShiftId(null)}
                className="h-8 w-8 rounded-full bg-secondary/60 flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {zReport && !(zReport as any).shift && (
                <div className="text-center py-6 text-muted-foreground/60">
                  <AlertTriangle className="h-7 w-7 mx-auto mb-2 text-amber-500" />
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                    Could not load Z-Report
                  </p>
                  <p className="text-xs mt-1">{(zReport as any).message || "Please try again"}</p>
                </div>
              )}
              {!zReportLoading && zReport?.shift && (
                <>
                  {zReport.orFrom && (
                    <div className="bg-primary/8 border border-primary/20 rounded-xl px-3 py-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Hash className="h-3.5 w-3.5 text-primary" />
                        <p className="text-xs font-semibold">OR Range</p>
                      </div>
                      <p className="text-xs font-bold tabular-nums text-primary">
                        {zReport.orFrom} → {zReport.orTo}
                      </p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <StatCard
                      label="Transactions"
                      value={String(zReport.totalTransactions)}
                      color="text-primary"
                    />
                    <StatCard
                      label="Gross Sales"
                      value={formatCurrency(zReport.grossSales, currency)}
                      color="text-emerald-600 dark:text-emerald-400"
                    />
                    <StatCard
                      label="Total Discount"
                      value={formatCurrency(zReport.totalDiscount, currency)}
                      color="text-rose-500"
                    />
                    <StatCard
                      label="Output VAT"
                      value={formatCurrency(zReport.vatAmountTotal, currency)}
                      color="text-primary"
                    />
                  </div>
                  <div className="bg-secondary/30 rounded-xl px-3 py-2">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                      BIR VAT Breakdown
                    </p>
                    {[
                      { label: "VATable Sales", value: zReport.vatableSalesTotal },
                      {
                        label: `Output VAT (${taxRate}%)`,
                        value: zReport.vatAmountTotal,
                        primary: true,
                      },
                      { label: "VAT-Exempt Sales", value: zReport.vatExemptTotal },
                      { label: "Zero-Rated Sales", value: zReport.zeroRatedTotal },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between py-0.5">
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
                  {Object.keys(zReport.paymentBreakdown || {}).length > 0 && (
                    <div>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                        Payment Methods
                      </p>
                      <div className="space-y-1">
                        {Object.entries(zReport.paymentBreakdown || {}).map(([pm, v]) => (
                          <div
                            key={pm}
                            className="bg-secondary/30 rounded-lg px-2.5 py-1.5 flex items-center justify-between"
                          >
                            <div className="flex items-center gap-1.5">
                              <PaymentIcon method={pm} />
                              <span className="text-[10px] font-medium">
                                {PAYMENT_LABEL[pm] || pm}
                              </span>
                              <span className="text-[9px] text-muted-foreground">({v.count})</span>
                            </div>
                            <span className="text-[10px] font-bold tabular-nums">
                              {formatCurrency(v.total, currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {Object.entries(zReport.discountBreakdown || {}).filter(([, v]) => v.count > 0)
                    .length > 0 && (
                    <div>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                        Discount Breakdown
                      </p>
                      <div className="space-y-1">
                        {Object.entries(zReport.discountBreakdown || {})
                          .filter(([, v]) => v.count > 0)
                          .map(([dt, v]) => (
                            <div
                              key={dt}
                              className="bg-secondary/30 rounded-lg px-2.5 py-1.5 flex items-center justify-between"
                            >
                              <div>
                                <span className="text-[10px] font-medium">
                                  {DISCOUNT_LABEL[dt] || dt}
                                </span>
                                <span className="text-[9px] text-muted-foreground ml-1">
                                  ({v.count} txn)
                                </span>
                              </div>
                              <span className="text-[10px] font-bold tabular-nums text-rose-500">
                                -{formatCurrency(v.discount, currency)}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                  <Button
                    size="sm"
                    className="w-full rounded-xl text-xs gap-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold"
                    onClick={() => printZReport(zReport)}
                    data-testid="button-print-bir-z-report"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print Z-Report
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
