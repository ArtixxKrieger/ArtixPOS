import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatCurrency, parseNumeric } from "@/lib/format";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  FileText,
  Printer,
  X,
  Hash,
  BarChart3,
  CreditCard,
  Tag,
  Receipt,
  Coins,
  ArrowDownCircle,
  ArrowUpCircle,
  AlertTriangle,
  ShoppingBag,
} from "lucide-react";
import { DenomBreakdown } from "./DenomBreakdown";
import { PaymentIcon } from "./PaymentIcon";
import { SectionHeading } from "./SectionHeading";
import { VarianceBadge } from "./VarianceBadge";
import { DISCOUNT_LABEL, PAYMENT_LABEL } from "../constants";
import { type CashAdj } from "../types";
import { parseAdjs } from "../utils";
import type { ShiftsController } from "../hooks/use-shifts-controller";

export function ZReportDialog({ ctl }: { ctl: ShiftsController }) {
  const {
    currency,
    storeName,
    tin,
    ptuNumber,
    accreditationNumber,
    machineSerialNumber,
    taxRate,
    zReportShiftId,
    setZReportShiftId,
    zReport,
    zReportLoading,
    printZReportFromData,
  } = ctl;

  return (
    <Dialog
      open={!!zReportShiftId}
      onOpenChange={(open) => {
        if (!open) setZReportShiftId(null);
      }}
    >
      <DialogContent className="max-w-md max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border/40 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-amber-500/15 flex items-center justify-center">
                <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <DialogTitle className="text-base">Z-Report</DialogTitle>
                {zReport && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {format(new Date(zReport.shift.openedAt!), "MMM d, yyyy")}
                    {" · "}
                    {format(new Date(zReport.shift.openedAt!), "h:mm a")}
                    {zReport.shift.closedAt &&
                      ` — ${format(new Date(zReport.shift.closedAt), "h:mm a")}`}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {zReport && (
                <button
                  onClick={() => printZReportFromData(zReport)}
                  className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/15 transition-colors"
                >
                  <Printer className="h-3.5 w-3.5" /> Print
                </button>
              )}
              <button
                onClick={() => setZReportShiftId(null)}
                className="h-8 w-8 rounded-lg hover:bg-secondary flex items-center justify-center text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </DialogHeader>

        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">
          {zReport &&
            !zReportLoading &&
            (() => {
              const shAny = zReport.shift as any;
              const adjList: CashAdj[] = parseAdjs(shAny.cashAdjustments);
              const shVariance = shAny.variance != null ? parseFloat(shAny.variance) : null;
              return (
                <>
                  {}
                  <div className="bg-secondary/30 rounded-xl p-3 text-center space-y-0.5">
                    <p className="font-bold text-sm">{storeName}</p>
                    {tin && <p className="text-[10px] text-muted-foreground">TIN: {tin}</p>}
                    {ptuNumber && (
                      <p className="text-[10px] text-muted-foreground">PTU No.: {ptuNumber}</p>
                    )}
                    {accreditationNumber && (
                      <p className="text-[10px] text-muted-foreground">
                        Accreditation No.: {accreditationNumber}
                      </p>
                    )}
                    {machineSerialNumber && (
                      <p className="text-[10px] text-muted-foreground">
                        Machine S/N: {machineSerialNumber}
                      </p>
                    )}
                  </div>

                  {}
                  {zReport.orFrom && (
                    <div className="bg-primary/8 border border-primary/20 rounded-xl p-3">
                      <SectionHeading icon={Hash} label="Official Receipt Range" />
                      <div className="flex items-center justify-between">
                        <div className="text-center flex-1">
                          <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">
                            First OR
                          </p>
                          <p className="font-bold text-sm tabular-nums text-primary">
                            {zReport.orFrom}
                          </p>
                        </div>
                        <div className="text-muted-foreground/40 text-xs font-bold">→</div>
                        <div className="text-center flex-1">
                          <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">
                            Last OR
                          </p>
                          <p className="font-bold text-sm tabular-nums text-primary">
                            {zReport.orTo}
                          </p>
                        </div>
                        <div className="text-center flex-1">
                          <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">
                            Count
                          </p>
                          <p className="font-bold text-sm tabular-nums">
                            {zReport.totalTransactions}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {}
                  <div>
                    <SectionHeading icon={BarChart3} label="Sales Summary" />
                    <div className="space-y-1.5">
                      {[
                        { label: "Gross Sales", value: zReport.grossSales, bold: false, color: "" },
                        {
                          label: "Total Discount",
                          value: -zReport.totalDiscount,
                          bold: false,
                          color: "text-rose-500",
                        },
                        {
                          label: "Loyalty Discount",
                          value: -zReport.totalLoyaltyDiscount,
                          bold: false,
                          color: "text-rose-400",
                        },
                        {
                          label: "Total VAT",
                          value: zReport.vatAmountTotal,
                          bold: false,
                          color: "",
                        },
                        {
                          label: "Net Sales",
                          value: zReport.netSales,
                          bold: true,
                          color: "text-emerald-600 dark:text-emerald-400",
                        },
                      ]
                        .filter((r) => r.value !== 0)
                        .map((row) => (
                          <div
                            key={row.label}
                            className={cn(
                              "flex items-center justify-between px-3 py-1.5 rounded-lg",
                              row.bold
                                ? "bg-emerald-500/8 border border-emerald-500/15"
                                : "bg-secondary/30",
                            )}
                          >
                            <span
                              className={cn(
                                "text-xs",
                                row.bold ? "font-bold" : "text-muted-foreground",
                              )}
                            >
                              {row.label}
                            </span>
                            <span className={cn("text-xs font-bold tabular-nums", row.color)}>
                              {row.value < 0
                                ? `-${formatCurrency(-row.value, currency)}`
                                : formatCurrency(row.value, currency)}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {}
                  {Object.keys(zReport.paymentBreakdown).length > 0 && (
                    <div>
                      <SectionHeading icon={CreditCard} label="Payment Methods" />
                      <div className="space-y-1.5">
                        {Object.entries(zReport.paymentBreakdown)
                          .sort(([, a], [, b]) => b.total - a.total)
                          .map(([pm, v]) => {
                            const pct =
                              zReport.grossSales > 0 ? (v.total / zReport.grossSales) * 100 : 0;
                            return (
                              <div key={pm} className="bg-secondary/30 rounded-lg px-3 py-2">
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center gap-1.5">
                                    <PaymentIcon method={pm} />
                                    <span className="text-xs font-medium">
                                      {PAYMENT_LABEL[pm] || pm.toUpperCase()}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground">
                                      ({v.count} txn{v.count !== 1 ? "s" : ""})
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
                                  {pct.toFixed(1)}%
                                </p>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {}
                  {Object.keys(zReport.discountBreakdown).length > 0 && (
                    <div>
                      <SectionHeading icon={Tag} label="Discount Breakdown" />
                      <div className="space-y-1.5">
                        {Object.entries(zReport.discountBreakdown)
                          .sort(([, a], [, b]) => b.count - a.count)
                          .map(([dt, v]) => (
                            <div
                              key={dt}
                              className={cn(
                                "flex items-center justify-between px-3 py-2 rounded-lg",
                                dt !== "regular"
                                  ? "bg-amber-500/8 border border-amber-500/15"
                                  : "bg-secondary/30",
                              )}
                            >
                              <div>
                                <p className="text-xs font-medium">{DISCOUNT_LABEL[dt] || dt}</p>
                                <p className="text-[10px] text-muted-foreground">
                                  {v.count} transaction{v.count !== 1 ? "s" : ""}
                                </p>
                              </div>
                              <div className="text-right">
                                {v.discount > 0 && (
                                  <p className="text-xs font-bold text-rose-500 tabular-nums">
                                    -{formatCurrency(v.discount, currency)}
                                  </p>
                                )}
                                <p className="text-[10px] text-muted-foreground tabular-nums">
                                  {formatCurrency(v.total, currency)} sales
                                </p>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {}
                  <div>
                    <SectionHeading icon={Receipt} label="BIR VAT Breakdown" />
                    <div className="bg-secondary/30 rounded-xl overflow-hidden divide-y divide-border/30">
                      {[
                        {
                          label: "VATable Sales",
                          value: zReport.vatableSalesTotal,
                          sub: "Taxable portion of sales",
                        },
                        {
                          label: `VAT Amount (${taxRate}%)`,
                          value: zReport.vatAmountTotal,
                          sub: "Output VAT collected",
                          highlight: true,
                        },
                        {
                          label: "VAT-Exempt Sales",
                          value: zReport.vatExemptTotal,
                          sub: "SC/PWD and other exemptions",
                        },
                        {
                          label: "Zero-Rated Sales",
                          value: zReport.zeroRatedTotal,
                          sub: "Applicable zero-rated sales",
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className={cn(
                            "flex items-center justify-between px-3 py-2",
                            row.highlight ? "bg-primary/5" : "",
                          )}
                        >
                          <div>
                            <p
                              className={cn(
                                "text-xs font-medium",
                                row.highlight ? "text-primary" : "",
                              )}
                            >
                              {row.label}
                            </p>
                            <p className="text-[9px] text-muted-foreground">{row.sub}</p>
                          </div>
                          <p
                            className={cn(
                              "text-xs font-bold tabular-nums",
                              row.highlight ? "text-primary" : "",
                            )}
                          >
                            {formatCurrency(row.value, currency)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {}
                  {adjList.length > 0 && (
                    <div>
                      <SectionHeading icon={Coins} label="Cash Adjustments" />
                      <div className="space-y-1.5">
                        {adjList.map((adj, i) => (
                          <div
                            key={i}
                            className={cn(
                              "flex items-center justify-between px-3 py-2 rounded-lg border text-xs",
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
                              <div className="min-w-0">
                                <span
                                  className={cn(
                                    "font-medium",
                                    adj.type === "in"
                                      ? "text-blue-600 dark:text-blue-400"
                                      : "text-rose-500",
                                  )}
                                >
                                  {adj.type === "in" ? "Cash In" : "Cash Out"}
                                </span>
                                {adj.reason && (
                                  <p className="text-[10px] text-muted-foreground truncate">
                                    {adj.reason}
                                  </p>
                                )}
                              </div>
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
                        <div className="grid grid-cols-2 gap-1.5">
                          {parseFloat(shAny.cashIn || "0") > 0 && (
                            <div className="bg-blue-500/8 border border-blue-500/20 rounded-lg px-3 py-2 text-center">
                              <p className="text-[9px] text-muted-foreground">Total Cash In</p>
                              <p className="text-xs font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                                +{formatCurrency(parseFloat(shAny.cashIn), currency)}
                              </p>
                            </div>
                          )}
                          {parseFloat(shAny.cashOut || "0") > 0 && (
                            <div className="bg-rose-500/8 border border-rose-500/20 rounded-lg px-3 py-2 text-center">
                              <p className="text-[9px] text-muted-foreground">Total Cash Out</p>
                              <p className="text-xs font-bold text-rose-500 tabular-nums">
                                -{formatCurrency(parseFloat(shAny.cashOut), currency)}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {}
                  {(shAny.denominationOpen || shAny.denominationClose) && (
                    <div>
                      <SectionHeading icon={Coins} label="Cash Denomination" />
                      <div className="space-y-3">
                        {shAny.denominationOpen && (
                          <div>
                            <p className="text-[10px] font-semibold text-muted-foreground mb-1.5">
                              Opening Breakdown
                            </p>
                            <DenomBreakdown json={shAny.denominationOpen} currency={currency} />
                          </div>
                        )}
                        {shAny.denominationClose && (
                          <div>
                            <p className="text-[10px] font-semibold text-muted-foreground mb-1.5">
                              Closing Breakdown
                            </p>
                            <DenomBreakdown json={shAny.denominationClose} currency={currency} />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {}
                  {shVariance !== null && (
                    <div>
                      <SectionHeading icon={AlertTriangle} label="Cash Variance" />
                      <VarianceBadge variance={shVariance} currency={currency} />
                    </div>
                  )}

                  {}
                  {zReport.topItems.length > 0 && (
                    <div>
                      <SectionHeading icon={ShoppingBag} label="Top Items This Shift" />
                      <div className="space-y-1.5">
                        {zReport.topItems.map((item, i) => {
                          const maxQty = zReport.topItems[0]?.qty || 1;
                          const pct = (item.qty / maxQty) * 100;
                          return (
                            <div key={i} className="bg-secondary/30 rounded-lg px-3 py-2">
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-[10px] font-bold text-muted-foreground w-4 shrink-0">
                                    #{i + 1}
                                  </span>
                                  <span className="text-xs font-medium truncate">{item.name}</span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-[10px] text-muted-foreground">
                                    x{item.qty}
                                  </span>
                                  <span className="text-xs font-bold tabular-nums">
                                    {formatCurrency(item.total, currency)}
                                  </span>
                                </div>
                              </div>
                              <div className="h-1 bg-secondary rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-amber-500/60 rounded-full"
                                  style={{ width: `${pct.toFixed(1)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
