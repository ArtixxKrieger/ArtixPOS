import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/format";
import { Save } from "lucide-react";
import { Av } from "./Av";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function EntryEditDialog({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    currency,
    editingEntry,
    setEditingEntry,
    entryForm,
    setEntryForm,
    updateEntryMutation,
    computeEntryNet,
  } = ctl;

  return (
    <Dialog open={!!editingEntry} onOpenChange={(o) => !o && setEditingEntry(null)}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle className="text-sm">{t("payroll.entries.editEntry")}</DialogTitle>
        </DialogHeader>
        {editingEntry && (
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/40">
            <Av name={editingEntry.employeeName} id={editingEntry.employeeUserId} sm />
            <p className="text-xs font-semibold">{editingEntry.employeeName}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { key: "hoursWorked", label: t("payroll.entries.hours") },
            { key: "baseAmount", label: `${t("payroll.entries.base")} (${currency})` },
            {
              key: "commissionAmount",
              label: `${t("payroll.entries.commission")} (${currency})`,
            },
            { key: "tipAmount", label: `${t("payroll.entries.tips")} (${currency})` },
            { key: "bonusAmount", label: `${t("payroll.entries.bonus")} (${currency})` },
            { key: "deductionAmount", label: `${t("payroll.entries.deductions")} (${currency})` },
            { key: "advanceAmount", label: `${t("payroll.entries.advance")} (${currency})` },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                {label}
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={(entryForm as any)[key] ?? "0"}
                onChange={(e) => setEntryForm({ ...entryForm, [key]: e.target.value })}
                className="h-8 text-xs"
                data-testid={`input-entry-${key}`}
              />
            </div>
          ))}
        </div>
        <div className="mt-1">
          <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
            {t("payroll.entries.notes")}
          </label>
          <Textarea
            value={entryForm.notes ?? ""}
            onChange={(e) => setEntryForm({ ...entryForm, notes: e.target.value })}
            rows={2}
            className="text-xs resize-none"
            data-testid="input-entry-notes"
          />
        </div>
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3 py-2.5 flex justify-between items-center mt-1">
          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
            {t("payroll.paystub.netPay")}
          </span>
          <span className="text-base font-black tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCurrency(computeEntryNet(entryForm as any), currency)}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditingEntry(null)}
            className="flex-1 h-8 text-xs"
            data-testid="btn-cancel-entry"
          >
            {t("common.cancel")}
          </Button>
          <Button
            size="sm"
            onClick={() => {
              const net = computeEntryNet(entryForm as any);
              updateEntryMutation.mutate({
                id: editingEntry!.id,
                data: { ...entryForm, netAmount: net.toFixed(2) },
              });
            }}
            disabled={updateEntryMutation.isPending}
            className="flex-1 h-8 text-xs gap-1"
            data-testid="btn-save-entry"
          >
            <Save className="h-3 w-3" />
            {updateEntryMutation.isPending ? t("common.loading") : t("common.save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
