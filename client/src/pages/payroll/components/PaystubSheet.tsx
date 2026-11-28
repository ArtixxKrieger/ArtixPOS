import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatCurrency } from "@/lib/format";
import { Receipt, Printer, FileDown } from "lucide-react";
import { Av } from "./Av";
import { StatusDot } from "./StatusDot";
import { fmtShort } from "../date-utils";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function PaystubSheet({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    currency,
    from,
    to,
    paystubTarget,
    setPaystubTarget,
    staffHistory,
    roleLabel,
    exportComputeCSV,
  } = ctl;

  return (
    <Sheet open={!!paystubTarget} onOpenChange={(o) => !o && setPaystubTarget(null)}>
      <SheetContent className="w-full sm:max-w-xs overflow-y-auto">
        {paystubTarget &&
          (() => {
            const { staff: s, entry } = paystubTarget;
            return (
              <>
                <SheetHeader className="mb-4">
                  <SheetTitle className="flex items-center gap-2 text-sm">
                    <Receipt className="h-3.5 w-3.5 text-primary" />
                    {t("payroll.paystub.title")}
                  </SheetTitle>
                </SheetHeader>
                <div className="flex items-center gap-2.5 mb-4 pb-4 border-b border-border/40">
                  <Av name={s.name || s.email || "?"} id={s.id} />
                  <div>
                    <p className="text-sm font-semibold">{s.name || s.email}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {roleLabel(s.role)} · {fmtShort(from)} {t("payroll.dateTo")} {fmtShort(to)}
                    </p>
                    {s.staffGroup && (
                      <p className="text-[9px] text-muted-foreground/60">{s.staffGroup}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-0.5 text-xs mb-4">
                  {[
                    {
                      label: t("payroll.paystub.hoursWorked"),
                      value:
                        entry.hoursWorked > 0
                          ? `${entry.hoursWorked.toFixed(2)} ${t("payroll.staff.hrs")}`
                          : null,
                    },
                    {
                      label: t("payroll.paystub.salesAmount"),
                      value:
                        entry.salesAmount > 0 ? formatCurrency(entry.salesAmount, currency) : null,
                    },
                    {
                      label: t("payroll.paystub.basePay"),
                      value: formatCurrency(entry.payout, currency),
                    },
                  ]
                    .filter((r) => r.value)
                    .map((row) => (
                      <div
                        key={row.label}
                        className="flex justify-between py-1.5 border-b border-border/20"
                      >
                        <span className="text-muted-foreground">{row.label}</span>
                        <span className="font-medium">{row.value}</span>
                      </div>
                    ))}
                </div>
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3.5 py-3 flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {t("payroll.paystub.netPay")}
                  </span>
                  <span className="text-lg font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(entry.payout, currency)}
                  </span>
                </div>
                <div className="flex gap-2 mb-5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs gap-1.5"
                    onClick={() => window.print()}
                    data-testid="btn-print-paystub"
                  >
                    <Printer className="h-3 w-3" />
                    {t("payroll.paystub.printStub")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs gap-1.5"
                    onClick={exportComputeCSV}
                    data-testid="btn-export-paystub"
                  >
                    <FileDown className="h-3 w-3" />
                    {t("payroll.export.exportCSV")}
                  </Button>
                </div>

                {}
                {staffHistory.length > 0 && (
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground mb-2">
                      Pay History
                    </p>
                    <div className="space-y-1.5">
                      {staffHistory.map((h) => (
                        <div
                          key={h.entryId}
                          className="rounded-lg bg-muted/30 px-2.5 py-2 flex items-center gap-2"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-semibold truncate">{h.periodName}</p>
                            <p className="text-[9px] text-muted-foreground">
                              {fmtShort(h.startDate)} → {fmtShort(h.endDate)}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                              {formatCurrency(h.netAmount, currency)}
                            </p>
                            <StatusDot status={h.status} t={t} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            );
          })()}
      </SheetContent>
    </Sheet>
  );
}
