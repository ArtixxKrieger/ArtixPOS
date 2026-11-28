import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { TabsContent } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import {
  Search,
  FileDown,
  Users,
  Building2,
  ChevronRight,
  ChevronDown,
  Tag,
  ChevronUp,
  Clock,
  Receipt,
  Pencil,
} from "lucide-react";
import { Av } from "./Av";
import { type WageType } from "../types";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function ComputeTab({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    currency,
    from,
    setFrom,
    to,
    setTo,
    preset,
    setPreset,
    staffSearch,
    setStaffSearch,
    wageFilter,
    setWageFilter,
    setPaystubTarget,
    setEditingWage,
    setWageForm,
    collapsedGroups,
    staffFetching,
    payrollFetching,
    entriesByUser,
    filteredStaff,
    staffGroups,
    toggleCollapse,
    applyPreset,
    roleLabel,
    exportComputeCSV,
  } = ctl;

  return (
    <TabsContent value="compute" className="space-y-3 mt-3">
      <div className="rounded-xl bg-card border border-border/40 p-3 space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {(["thisWeek", "lastWeek", "thisMonth", "lastMonth", "last30"] as const).map((p) => (
            <button
              key={p}
              onClick={() => applyPreset(p)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${preset === p ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:text-foreground"}`}
              data-testid={`btn-preset-${p}`}
            >
              {t(`payroll.presets.${p}`)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              {t("payroll.periods.startDate")}
            </label>
            <Input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPreset("custom");
              }}
              className="h-8 text-xs"
              data-testid="input-payroll-from"
            />
          </div>
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              {t("payroll.periods.endDate")}
            </label>
            <Input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPreset("custom");
              }}
              className="h-8 text-xs"
              data-testid="input-payroll-to"
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border/40 overflow-hidden">
        <div className="px-3 py-2.5 border-b border-border/30 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <Input
              value={staffSearch}
              onChange={(e) => setStaffSearch(e.target.value)}
              placeholder={t("payroll.staff.searchPlaceholder")}
              className="h-7 pl-6 text-[11px] bg-muted/40 border-0"
              data-testid="input-staff-search"
            />
          </div>
          <Select value={wageFilter} onValueChange={setWageFilter}>
            <SelectTrigger
              className="h-7 text-[11px] w-28 bg-muted/40 border-0"
              data-testid="select-wage-filter"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("payroll.staff.allWageTypes")}</SelectItem>
              <SelectItem value="none">{t("payroll.wage.noWage")}</SelectItem>
              <SelectItem value="hourly">{t("payroll.staff.hourly")}</SelectItem>
              <SelectItem value="monthly">{t("payroll.staff.monthlySalary")}</SelectItem>
              <SelectItem value="commission">{t("payroll.staff.commission")}</SelectItem>
            </SelectContent>
          </Select>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 shrink-0"
            onClick={exportComputeCSV}
            data-testid="btn-export-csv"
            title={t("payroll.export.exportCSV")}
          >
            <FileDown className="h-3.5 w-3.5" />
          </Button>
        </div>

        {filteredStaff.length === 0 && !staffFetching && !payrollFetching ? (
          <div className="py-10 text-center text-xs text-muted-foreground space-y-1">
            <Users className="h-7 w-7 mx-auto text-muted-foreground/30 mb-2" />
            {staffSearch || wageFilter !== "all" ? (
              t("payroll.staff.noMatch")
            ) : (
              <>
                <p>{t("payroll.staff.noStaffYet")}</p>
                <p className="text-muted-foreground/50">{t("payroll.staff.noStaffHint")}</p>
              </>
            )}
          </div>
        ) : (
          <div>
            {staffGroups.map((branchGroup) => {
              const bKey = `b:${branchGroup.branchId ?? "none"}`;
              const isBranchCollapsed = collapsedGroups.has(bKey);
              const allBranchStaff = branchGroup.departments.flatMap(([, m]) => m);
              const branchTotal = allBranchStaff.reduce(
                (s, m) => s + (entriesByUser.get(m.id)?.payout ?? 0),
                0,
              );
              const showBranchHeader = staffGroups.length > 1 || branchGroup.branchId !== null;
              return (
                <div key={bKey} className="border-b border-border/15 last:border-0">
                  {showBranchHeader && (
                    <button
                      onClick={() => toggleCollapse(bKey)}
                      className="w-full flex items-center gap-2 px-3 py-2 bg-primary/5 hover:bg-primary/10 transition-colors"
                      data-testid={`btn-branch-${bKey}`}
                    >
                      <Building2 className="h-3 w-3 text-primary/60 shrink-0" />
                      <span className="text-[10px] font-black uppercase tracking-wider flex-1 text-left text-foreground/80">
                        {branchGroup.branchName}
                      </span>
                      <span className="text-[10px] font-semibold text-muted-foreground">
                        {allBranchStaff.length} staff · {formatCurrency(branchTotal, currency)}
                      </span>
                      {isBranchCollapsed ? (
                        <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
                      )}
                    </button>
                  )}
                  {!isBranchCollapsed &&
                    branchGroup.departments.map(([dept, members]) => {
                      const dKey = `d:${branchGroup.branchId ?? "none"}:${dept}`;
                      const isDeptCollapsed = collapsedGroups.has(dKey);
                      const deptTotal = members.reduce(
                        (s, m) => s + (entriesByUser.get(m.id)?.payout ?? 0),
                        0,
                      );
                      return (
                        <div key={dKey} className="border-b border-border/10 last:border-0">
                          {dept && (
                            <button
                              onClick={() => toggleCollapse(dKey)}
                              className={`w-full flex items-center gap-2 py-1.5 bg-muted/25 hover:bg-muted/45 transition-colors ${showBranchHeader ? "pl-6 pr-3" : "pl-3 pr-3"}`}
                              data-testid={`btn-dept-${dKey}`}
                            >
                              <Tag className="h-2.5 w-2.5 text-muted-foreground/50 shrink-0" />
                              <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground flex-1 text-left">
                                {dept}
                              </span>
                              <span className="text-[9px] text-muted-foreground/60">
                                {members.length} · {formatCurrency(deptTotal, currency)}
                              </span>
                              {isDeptCollapsed ? (
                                <ChevronRight className="h-2.5 w-2.5 text-muted-foreground/60 shrink-0" />
                              ) : (
                                <ChevronUp className="h-2.5 w-2.5 text-muted-foreground/60 shrink-0" />
                              )}
                            </button>
                          )}
                          {!isDeptCollapsed && (
                            <div className="divide-y divide-border/20">
                              {members.map((s) => {
                                const entry = entriesByUser.get(s.id);
                                const wt = s.wageType ?? "none";
                                const wageLabel =
                                  wt === "hourly"
                                    ? `${formatCurrency(s.wageRate || "0", currency)}/hr`
                                    : wt === "monthly"
                                      ? `${formatCurrency(s.wageRate || "0", currency)}/mo`
                                      : wt === "commission"
                                        ? `${parseFloat(s.commissionPercent || "0").toFixed(1)}%`
                                        : null;
                                const overtimeHrs =
                                  entry && wt === "hourly" && entry.hoursWorked > 40
                                    ? entry.hoursWorked - 40
                                    : 0;
                                return (
                                  <div
                                    key={s.id}
                                    className={`py-2.5 flex items-center gap-2.5 ${showBranchHeader ? (dept ? "pl-8 pr-3" : "pl-6 pr-3") : "px-3"}`}
                                    data-testid={`row-payroll-${s.id}`}
                                  >
                                    <Av name={s.name || s.email || "?"} id={s.id} />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <p className="text-xs font-semibold truncate">
                                          {s.name || s.email}
                                        </p>
                                        <span className="text-[9px] text-muted-foreground/60 font-medium shrink-0">
                                          {roleLabel(s.role)}
                                        </span>
                                        {overtimeHrs > 0 && (
                                          <span
                                            className="text-[9px] font-bold text-amber-500 shrink-0 flex items-center gap-0.5 bg-amber-50 dark:bg-amber-950/40 px-1 py-0.5 rounded"
                                            title={`${overtimeHrs.toFixed(1)} hrs overtime`}
                                          >
                                            <Clock className="h-2 w-2" />
                                            OT
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 mt-0.5">
                                        {wageLabel && (
                                          <span className="text-[10px] text-muted-foreground">
                                            {t(
                                              `payroll.staff.${wt === "monthly" ? "monthlySalary" : wt}`,
                                            ) || wt}{" "}
                                            · {wageLabel}
                                          </span>
                                        )}
                                        {entry && entry.hoursWorked > 0 && (
                                          <span className="text-[10px] text-muted-foreground">
                                            {entry.hoursWorked.toFixed(1)}
                                            {t("payroll.staff.hrs")}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <div className="text-right shrink-0 flex items-center gap-1">
                                      <p
                                        className={`text-sm font-bold tabular-nums ${(entry?.payout ?? 0) > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground/40"}`}
                                      >
                                        {formatCurrency(entry?.payout ?? 0, currency)}
                                      </p>
                                      <div className="flex">
                                        {entry && (entry.payout ?? 0) > 0 && (
                                          <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() => setPaystubTarget({ staff: s, entry })}
                                            className="h-7 w-7 text-muted-foreground"
                                            data-testid={`btn-paystub-${s.id}`}
                                          >
                                            <Receipt className="h-3 w-3" />
                                          </Button>
                                        )}
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          onClick={() => {
                                            setWageForm({
                                              wageType: (s.wageType ?? "none") as WageType,
                                              wageRate: s.wageRate ?? "0",
                                              commissionPercent: s.commissionPercent ?? "0",
                                              staffGroup: s.staffGroup ?? "",
                                            });
                                            setEditingWage(s);
                                          }}
                                          className="h-7 w-7 text-muted-foreground"
                                          data-testid={`btn-edit-wage-${s.id}`}
                                        >
                                          <Pencil className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </TabsContent>
  );
}
