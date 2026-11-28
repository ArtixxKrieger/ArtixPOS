import { AlertCircle, BarChart2, Calendar, Clock, TrendingUp, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import { fmtShort } from "./date-utils";
import { usePayrollController } from "./hooks/use-payroll-controller";
import { ComputeTab } from "./components/ComputeTab";
import { PeriodsTab } from "./components/PeriodsTab";
import { AnalyticsTab } from "./components/AnalyticsTab";
import { PaystubSheet } from "./components/PaystubSheet";
import { WageDialog } from "./components/WageDialog";
import { EntryEditDialog } from "./components/EntryEditDialog";
import { EntryAddDialog } from "./components/EntryAddDialog";
import { QuickPayDialog } from "./components/QuickPayDialog";
import { MarkPaidDialog } from "./components/MarkPaidDialog";
import { ConfirmActionDialog } from "./components/ConfirmActionDialog";
import { CreatePeriodDialog } from "./components/CreatePeriodDialog";

export default function PayrollPage() {
  const ctl = usePayrollController();
  const { t, isOwner, from, to, totals, currency, setQuickPayOpen, periods } = ctl;

  if (!isOwner) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-2 text-center">
        <AlertCircle className="h-6 w-6 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{t("payroll.ownerOnly")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 page-enter">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <h1 className="text-lg font-bold truncate">{t("payroll.title")}</h1>
          <p className="text-xs text-muted-foreground">
            {fmtShort(from)} {t("payroll.dateTo")} {fmtShort(to)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            onClick={() => setQuickPayOpen(true)}
            className="h-8 text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md"
            data-testid="btn-pay-day"
          >
            <Zap className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Pay Day</span>
            <span className="xs:hidden">Pay</span>
          </Button>
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
              {t("payroll.stats.totalPayout")}
            </p>
            <p className="text-base sm:text-xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totals.totalPayout, currency)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          {
            label: t("payroll.stats.totalHours"),
            value: `${totals.totalHours.toFixed(1)} ${t("payroll.staff.hrs")}`,
            icon: Clock,
          },
          {
            label: t("payroll.stats.commissionSales"),
            value: formatCurrency(totals.totalCommissionable, currency),
            icon: TrendingUp,
          },
          {
            label: t("payroll.stats.staffCount"),
            value: `${totals.staffCount} ${t("payroll.stats.onPayroll")}`,
            icon: Users,
          },
        ].map(({ label, value, icon: _Icon }) => (
          <div key={label} className="rounded-xl bg-muted/40 border border-border/40 px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
              {label}
            </p>
            <p className="text-xs font-bold truncate">{value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="compute">
        <TabsList className="w-full h-9 rounded-lg p-0.5 bg-muted/50 grid grid-cols-3">
          <TabsTrigger
            value="compute"
            className="h-8 rounded-md text-xs font-semibold px-1"
            data-testid="tab-quick-compute"
          >
            <TrendingUp className="h-3 w-3 shrink-0" />
            <span className="ml-1 hidden sm:inline truncate">{t("payroll.tabs.quickCompute")}</span>
            <span className="ml-1 sm:hidden">Compute</span>
          </TabsTrigger>
          <TabsTrigger
            value="periods"
            className="h-8 rounded-md text-xs font-semibold px-1"
            data-testid="tab-pay-periods"
          >
            <Calendar className="h-3 w-3 shrink-0" />
            <span className="ml-1 hidden sm:inline truncate">{t("payroll.tabs.payPeriods")}</span>
            <span className="ml-1 sm:hidden">Periods</span>
            {periods.length > 0 && (
              <span className="ml-1 h-4 min-w-4 rounded-full bg-primary text-primary-foreground text-[9px] font-black px-1 flex items-center justify-center shrink-0">
                {periods.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="analytics"
            className="h-8 rounded-md text-xs font-semibold px-1"
            data-testid="tab-analytics"
          >
            <BarChart2 className="h-3 w-3 shrink-0" />
            <span className="ml-1 truncate">Analytics</span>
          </TabsTrigger>
        </TabsList>

        <ComputeTab ctl={ctl} />
        <PeriodsTab ctl={ctl} />
        <AnalyticsTab ctl={ctl} />
      </Tabs>

      <PaystubSheet ctl={ctl} />
      <WageDialog ctl={ctl} />
      <EntryEditDialog ctl={ctl} />
      <EntryAddDialog ctl={ctl} />
      <QuickPayDialog ctl={ctl} />
      <MarkPaidDialog ctl={ctl} />
      <ConfirmActionDialog ctl={ctl} />
      <CreatePeriodDialog ctl={ctl} />
    </div>
  );
}
