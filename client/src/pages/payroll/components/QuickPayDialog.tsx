import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/format";
import { Zap, AlertCircle, CheckCircle2 } from "lucide-react";
import { Av } from "./Av";
import { fmtShort } from "../date-utils";
import { PAY_METHODS } from "../helpers";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function QuickPayDialog({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    user,
    currency,
    quickPayOpen,
    setQuickPayOpen,
    quickPayPreset,
    setQuickPayPreset,
    quickPayBranchId,
    setQuickPayBranchId,
    quickPayMethod,
    setQuickPayMethod,
    quickPayReference,
    setQuickPayReference,
    quickPayDuplicate,
    setQuickPayDuplicate,
    quickPayForce,
    setQuickPayForce,
    branches,
    staff,
    quickPayMutation,
    quickPayDates,
  } = ctl;

  return (
    <Dialog
      open={quickPayOpen}
      onOpenChange={(o) => {
        if (!o) {
          setQuickPayOpen(false);
          setQuickPayDuplicate(null);
          setQuickPayForce(false);
        }
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-emerald-500" />
            Pay Day
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {}
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Pay Period
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(["thisWeek", "lastWeek", "thisMonth", "lastMonth"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setQuickPayPreset(p);
                    setQuickPayDuplicate(null);
                    setQuickPayForce(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${quickPayPreset === p ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:text-foreground"}`}
                  data-testid={`btn-qp-preset-${p}`}
                >
                  {quickPayDates(p).label}
                </button>
              ))}
            </div>
          </div>

          {}
          {(branches as any[]).length > 1 && (
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                Branch (optional)
              </label>
              <Select
                value={quickPayBranchId === null ? "all" : String(quickPayBranchId)}
                onValueChange={(v) => setQuickPayBranchId(v === "all" ? null : Number(v))}
              >
                <SelectTrigger className="h-8 text-xs" data-testid="select-qp-branch">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  {(branches as any[]).map((b: any) => (
                    <SelectItem key={b.id} value={String(b.id)}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {}
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
              How are you paying?
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {PAY_METHODS.map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => setQuickPayMethod(m.id)}
                    className={`flex flex-col items-center gap-0.5 px-1 py-2 rounded-xl text-[10px] font-semibold border transition-all ${quickPayMethod === m.id ? "bg-primary/10 border-primary text-primary" : "border-border/40 text-muted-foreground hover:border-border"}`}
                    data-testid={`btn-qp-method-${m.id}`}
                  >
                    <Icon className="h-4 w-4" />
                    {m.label.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {}
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Reference / Note (optional)
            </label>
            <Input
              value={quickPayReference}
              onChange={(e) => setQuickPayReference(e.target.value)}
              placeholder={
                quickPayMethod === "card"
                  ? "e.g. Last 4 digits or receipt no."
                  : quickPayMethod === "ewallet"
                    ? "e.g. Ref #12345"
                    : "Optional note..."
              }
              className="h-8 text-xs"
              data-testid="input-qp-reference"
            />
          </div>

          {}
          {(() => {
            const { from: qFrom, to: qTo } = quickPayDates(quickPayPreset);
            const days = Math.max(
              1,
              (new Date(qTo).getTime() - new Date(qFrom).getTime()) / 86400000 + 1,
            );
            const workDays = Math.min(days, Math.round((days * 5) / 7));
            const eligible = staff.filter(
              (s) =>
                s.wageType &&
                s.wageType !== "none" &&
                (!quickPayBranchId || s.branchId === quickPayBranchId),
            );
            const total = eligible.reduce((sum, s) => {
              const rate = parseFloat(s.wageRate || "0") || 0;
              if (s.wageType === "monthly") return sum + rate;
              if (s.wageType === "hourly") return sum + rate * workDays * 8;
              return sum;
            }, 0);
            return (
              <div className="rounded-xl bg-muted/40 border border-border/30 overflow-hidden">
                <div className="px-3 py-1.5 border-b border-border/20 flex justify-between items-center bg-muted/20">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                    Payout Preview
                  </span>
                  <span className="text-[9px] text-muted-foreground">
                    {fmtShort(qFrom)} → {fmtShort(qTo)}
                  </span>
                </div>
                {eligible.length === 0 ? (
                  <p className="px-3 py-3 text-center text-[10px] text-muted-foreground">
                    No staff with wages configured
                  </p>
                ) : (
                  <div className="divide-y divide-border/15 max-h-32 overflow-y-auto">
                    {eligible.map((s) => {
                      const rate = parseFloat(s.wageRate || "0") || 0;
                      let est = 0;
                      let wageLabel = "";
                      if (s.wageType === "monthly") {
                        est = rate;
                        wageLabel = "Monthly";
                      } else if (s.wageType === "hourly") {
                        est = rate * workDays * 8;
                        wageLabel = "Hourly ~";
                      } else if (s.wageType === "commission") {
                        wageLabel = `${parseFloat(s.commissionPercent || "0")}% commission`;
                      }
                      return (
                        <div
                          key={s.id}
                          className="px-3 py-1.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Av name={s.name || s.email || "?"} id={s.id} sm />
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold truncate">
                                {s.name || s.email}
                              </p>
                              <p className="text-[9px] text-muted-foreground">{wageLabel}</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold tabular-nums text-emerald-600 dark:text-emerald-400 shrink-0">
                            {s.wageType === "commission"
                              ? "—"
                              : `~${formatCurrency(est, currency)}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
                {total > 0 && (
                  <div className="px-3 py-1.5 border-t border-border/20 flex justify-between items-center">
                    <span className="text-[10px] font-semibold">
                      {eligible.length} employee{eligible.length !== 1 ? "s" : ""}
                    </span>
                    <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                      ~{formatCurrency(total, currency)}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {}
          {quickPayDuplicate && !quickPayForce && (
            <div className="flex items-start gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 px-2.5 py-2">
              <AlertCircle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-[10px] text-amber-700 dark:text-amber-400">
                <span className="font-semibold">"{quickPayDuplicate.name}"</span> already covers{" "}
                {fmtShort(quickPayDuplicate.startDate)} → {fmtShort(quickPayDuplicate.endDate)}.{" "}
                <button
                  onClick={() => setQuickPayForce(true)}
                  className="underline font-semibold"
                  data-testid="btn-qp-force"
                >
                  Proceed anyway
                </button>
              </div>
            </div>
          )}

          {}
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <CheckCircle2 className="h-3 w-3 shrink-0" />
            Processed by{" "}
            <span className="font-semibold text-foreground">
              {user?.name || user?.email}
            </span> · {new Date().toLocaleDateString()}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuickPayOpen(false);
                setQuickPayDuplicate(null);
                setQuickPayForce(false);
              }}
              className="flex-1 h-8 text-xs"
            >
              {t("common.cancel")}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                const { from: qFrom, to: qTo, label } = quickPayDates(quickPayPreset);
                quickPayMutation.mutate({
                  name: `${label} Pay Run`,
                  from: qFrom,
                  to: qTo,
                  branchId: quickPayBranchId,
                  paymentMethod: quickPayMethod,
                  paymentReference: quickPayReference || undefined,
                  force: quickPayForce,
                });
              }}
              disabled={quickPayMutation.isPending || (!!quickPayDuplicate && !quickPayForce)}
              className="flex-1 h-8 text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
              data-testid="btn-confirm-quick-pay"
            >
              <Zap className="h-3 w-3" />
              {quickPayMutation.isPending ? "Processing..." : "Confirm Pay Day"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
