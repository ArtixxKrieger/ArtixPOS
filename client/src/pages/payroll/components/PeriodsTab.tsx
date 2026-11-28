import { Button } from "@/components/ui/button";
import { TabsContent } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import {
  Plus,
  Calendar,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  UserPlus,
  Banknote,
  FileDown,
  Trash2,
  Pencil,
} from "lucide-react";
import { Av } from "./Av";
import { PayMethodIcon } from "./PayMethodIcon";
import { StatusDot } from "./StatusDot";
import { fmtShort } from "../date-utils";
import { payMethodLabel } from "../helpers";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function PeriodsTab({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    currency,
    setMarkPaidDialog,
    setMarkPaidMethod,
    setMarkPaidRef,
    expandedPeriod,
    setExpandedPeriod,
    setCreatePeriodOpen,
    setEditingEntry,
    setEntryForm,
    setConfirmAction,
    statusFilter,
    setStatusFilter,
    setAddEntryOpen,
    periods,
    periodsFetching,
    periodEntries,
    deleteEntryMutation,
    filteredPeriods,
    exportPeriodCSV,
  } = ctl;

  return (
    <TabsContent value="periods" className="space-y-3 mt-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground">{t("payroll.periods.title")}</p>
        <Button
          size="sm"
          className="h-7 text-xs gap-1 px-3"
          onClick={() => setCreatePeriodOpen(true)}
          data-testid="btn-new-period"
        >
          <Plus className="h-3 w-3" />
          {t("payroll.periods.newPeriod")}
        </Button>
      </div>

      {}
      <div className="flex gap-1.5 flex-wrap">
        {(["all", "draft", "finalized", "paid"] as const).map((s) => {
          const count = s === "all" ? periods.length : periods.filter((p) => p.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 ${statusFilter === s ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:text-foreground"}`}
              data-testid={`btn-status-filter-${s}`}
            >
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              {count > 0 && (
                <span
                  className={`h-3.5 min-w-3.5 rounded-full text-[9px] font-black px-0.5 flex items-center justify-center ${statusFilter === s ? "bg-white/20 text-inherit" : "bg-muted text-muted-foreground"}`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {filteredPeriods.length === 0 && !periodsFetching ? (
        <div className="rounded-xl border border-dashed border-border py-10 text-center space-y-2">
          <Calendar className="h-7 w-7 mx-auto text-muted-foreground/30" />
          <p className="text-xs text-muted-foreground">
            {statusFilter !== "all" ? `No ${statusFilter} periods` : t("payroll.periods.noPeriods")}
          </p>
          {statusFilter === "all" && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1"
              onClick={() => setCreatePeriodOpen(true)}
            >
              <Plus className="h-3 w-3" />
              {t("payroll.periods.newPeriod")}
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredPeriods.map((period) => {
            const isExp = expandedPeriod === period.id;
            const entrySummary =
              isExp && periodEntries.length > 0
                ? {
                    base: periodEntries.reduce((s, e) => s + (parseFloat(e.baseAmount) || 0), 0),
                    commission: periodEntries.reduce(
                      (s, e) => s + (parseFloat(e.commissionAmount || "0") || 0),
                      0,
                    ),
                    bonus: periodEntries.reduce(
                      (s, e) => s + (parseFloat(e.bonusAmount || "0") || 0),
                      0,
                    ),
                    tips: periodEntries.reduce(
                      (s, e) => s + (parseFloat(e.tipAmount || "0") || 0),
                      0,
                    ),
                    deductions: periodEntries.reduce(
                      (s, e) => s + (parseFloat(e.deductionAmount || "0") || 0),
                      0,
                    ),
                    advance: periodEntries.reduce(
                      (s, e) => s + (parseFloat(e.advanceAmount || "0") || 0),
                      0,
                    ),
                  }
                : null;

            return (
              <div
                key={period.id}
                className="rounded-xl bg-card border border-border/40 overflow-hidden"
                data-testid={`card-period-${period.id}`}
              >
                <button
                  className="w-full text-left px-3.5 py-3 flex items-center gap-3 hover:bg-muted/30 transition-colors"
                  onClick={() => setExpandedPeriod(isExp ? null : period.id)}
                  data-testid={`btn-expand-period-${period.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-xs font-semibold truncate">{period.name}</p>
                      <StatusDot status={period.status} t={t} />
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {fmtShort(period.startDate)} → {fmtShort(period.endDate)}
                      {period.status === "paid" && period.paymentMethod && (
                        <>
                          {" "}
                          ·{" "}
                          <PayMethodIcon
                            method={period.paymentMethod}
                            className="h-2.5 w-2.5 inline-block align-middle"
                          />{" "}
                          {payMethodLabel(period.paymentMethod)}
                          {period.paymentReference ? ` · ${period.paymentReference}` : ""}
                        </>
                      )}
                    </p>
                  </div>
                  <p className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400 shrink-0">
                    {formatCurrency(period.totalAmount || "0", currency)}
                  </p>
                  {isExp ? (
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  )}
                </button>

                {isExp && (
                  <div className="border-t border-border/20">
                    {}
                    <div className="px-3.5 py-2 flex items-center gap-1.5 flex-wrap bg-muted/20 border-b border-border/15">
                      {period.status === "draft" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 text-[11px] px-2.5 gap-1"
                            onClick={() =>
                              setConfirmAction({
                                type: "finalize",
                                periodId: period.id,
                                name: period.name,
                              })
                            }
                            data-testid={`btn-finalize-${period.id}`}
                          >
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            {t("payroll.periods.finalize")}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 text-[11px] px-2.5 gap-1 text-sky-600 border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-950/40"
                            onClick={() => setAddEntryOpen(true)}
                            data-testid={`btn-add-entry-${period.id}`}
                          >
                            <UserPlus className="h-2.5 w-2.5" />
                            Add Employee
                          </Button>
                        </>
                      )}
                      {period.status === "finalized" && (
                        <Button
                          size="sm"
                          className="h-6 text-[11px] px-2.5 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => {
                            setMarkPaidDialog({
                              periodId: period.id,
                              name: period.name,
                              totalAmount: period.totalAmount || "0",
                            });
                            setMarkPaidMethod("cash");
                            setMarkPaidRef("");
                          }}
                          data-testid={`btn-mark-paid-${period.id}`}
                        >
                          <Banknote className="h-2.5 w-2.5" />
                          {t("payroll.periods.markPaid")}
                        </Button>
                      )}
                      {period.status === "paid" && (
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          {t("payroll.periods.statusPaid")}
                          {period.paymentMethod && (
                            <span className="ml-1 opacity-70 flex items-center gap-0.5">
                              <PayMethodIcon
                                method={period.paymentMethod}
                                className="h-2.5 w-2.5"
                              />{" "}
                              {payMethodLabel(period.paymentMethod)}
                            </span>
                          )}
                        </span>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 text-[11px] px-2 gap-1 text-muted-foreground"
                        onClick={exportPeriodCSV}
                        data-testid={`btn-export-period-${period.id}`}
                      >
                        <FileDown className="h-2.5 w-2.5" />
                        {t("payroll.export.exportCSV")}
                      </Button>
                      {period.status === "draft" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[11px] px-2 gap-1 text-destructive ml-auto"
                          onClick={() =>
                            setConfirmAction({
                              type: "delete",
                              periodId: period.id,
                              name: period.name,
                            })
                          }
                          data-testid={`btn-delete-period-${period.id}`}
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                          {t("payroll.periods.deletePeriod")}
                        </Button>
                      )}
                    </div>

                    {}
                    {periodEntries.length === 0 ? (
                      <p className="px-3.5 py-5 text-center text-xs text-muted-foreground">
                        {t("payroll.entries.noEntries")}
                      </p>
                    ) : (
                      <>
                        <div className="divide-y divide-border/15">
                          {periodEntries.map((entry) => {
                            const net = parseFloat(entry.netAmount);
                            return (
                              <div
                                key={entry.id}
                                className="px-3.5 py-2.5 flex items-center gap-2.5"
                                data-testid={`row-entry-${entry.id}`}
                              >
                                <Av name={entry.employeeName} id={entry.employeeUserId} sm />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold truncate">
                                    {entry.employeeName}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground flex-wrap">
                                    <span className="capitalize">{entry.wageType}</span>
                                    {parseFloat(entry.hoursWorked || "0") > 0 && (
                                      <span>
                                        {parseFloat(entry.hoursWorked || "0").toFixed(1)}
                                        {t("payroll.staff.hrs")}
                                      </span>
                                    )}
                                    {parseFloat(entry.commissionAmount || "0") > 0 && (
                                      <span className="text-violet-500">
                                        {formatCurrency(entry.commissionAmount || "0", currency)}{" "}
                                        comm
                                      </span>
                                    )}
                                    {parseFloat(entry.bonusAmount || "0") > 0 && (
                                      <span className="text-sky-500">
                                        +{formatCurrency(entry.bonusAmount || "0", currency)} bonus
                                      </span>
                                    )}
                                    {parseFloat(entry.tipAmount || "0") > 0 && (
                                      <span className="text-amber-500">
                                        +{formatCurrency(entry.tipAmount || "0", currency)} tips
                                      </span>
                                    )}
                                    {parseFloat(entry.deductionAmount || "0") > 0 && (
                                      <span className="text-rose-500">
                                        -{formatCurrency(entry.deductionAmount || "0", currency)}{" "}
                                        deduct
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <p className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                                    {formatCurrency(net, currency)}
                                  </p>
                                  {period.status === "draft" && (
                                    <>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 text-muted-foreground"
                                        onClick={() => {
                                          setEntryForm({ ...entry });
                                          setEditingEntry(entry);
                                        }}
                                        data-testid={`btn-edit-entry-${entry.id}`}
                                      >
                                        <Pencil className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                        onClick={() => deleteEntryMutation.mutate(entry.id)}
                                        disabled={deleteEntryMutation.isPending}
                                        data-testid={`btn-delete-entry-${entry.id}`}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {}
                        {entrySummary && (
                          <div className="px-3.5 py-2 bg-muted/15 border-t border-border/15 flex flex-wrap gap-x-4 gap-y-0.5">
                            <span className="text-[9px] text-muted-foreground/50 font-bold uppercase tracking-wider w-full mb-0.5">
                              Breakdown
                            </span>
                            {entrySummary.base > 0 && (
                              <span className="text-[10px] text-muted-foreground">
                                Base{" "}
                                <strong className="text-foreground">
                                  {formatCurrency(entrySummary.base, currency)}
                                </strong>
                              </span>
                            )}
                            {entrySummary.commission > 0 && (
                              <span className="text-[10px] text-violet-500">
                                Comm{" "}
                                <strong>{formatCurrency(entrySummary.commission, currency)}</strong>
                              </span>
                            )}
                            {entrySummary.bonus > 0 && (
                              <span className="text-[10px] text-sky-500">
                                Bonus{" "}
                                <strong>{formatCurrency(entrySummary.bonus, currency)}</strong>
                              </span>
                            )}
                            {entrySummary.tips > 0 && (
                              <span className="text-[10px] text-amber-500">
                                Tips <strong>{formatCurrency(entrySummary.tips, currency)}</strong>
                              </span>
                            )}
                            {entrySummary.deductions > 0 && (
                              <span className="text-[10px] text-rose-500">
                                Deduct{" "}
                                <strong>
                                  -{formatCurrency(entrySummary.deductions, currency)}
                                </strong>
                              </span>
                            )}
                            {entrySummary.advance > 0 && (
                              <span className="text-[10px] text-rose-400">
                                Advance{" "}
                                <strong>-{formatCurrency(entrySummary.advance, currency)}</strong>
                              </span>
                            )}
                          </div>
                        )}
                      </>
                    )}
                    {period.notes && (
                      <p className="px-3.5 py-2 text-[10px] text-muted-foreground italic border-t border-border/15">
                        "{period.notes}"
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </TabsContent>
  );
}
