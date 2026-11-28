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
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/format";
import { UserPlus, Save } from "lucide-react";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function EntryAddDialog({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    currency,
    expandedPeriod,
    addEntryOpen,
    setAddEntryOpen,
    addEntryForm,
    setAddEntryForm,
    staff,
    addEntryMutation,
    staffNotInPeriod,
    computeEntryNet,
  } = ctl;

  return (
    <Dialog open={addEntryOpen} onOpenChange={(o) => !o && setAddEntryOpen(false)}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle className="text-sm flex items-center gap-1.5">
            <UserPlus className="h-3.5 w-3.5 text-primary" />
            Add Employee to Period
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Employee
            </label>
            <Select
              value={addEntryForm.employeeUserId}
              onValueChange={(v) => {
                const s = staff.find((s) => s.id === v);
                if (!s) {
                  setAddEntryForm({ ...addEntryForm, employeeUserId: v });
                  return;
                }
                const wt = s.wageType ?? "none";
                const wageRate = parseFloat(s.wageRate || "0") || 0;
                setAddEntryForm({
                  ...addEntryForm,
                  employeeUserId: v,
                  baseAmount: wt === "monthly" ? String(wageRate) : "0",
                });
              }}
            >
              <SelectTrigger className="h-8 text-xs" data-testid="select-add-entry-employee">
                <SelectValue placeholder="Select employee..." />
              </SelectTrigger>
              <SelectContent>
                {staffNotInPeriod.length === 0 ? (
                  <div className="px-2 py-3 text-center text-xs text-muted-foreground">
                    All employees already in this period
                  </div>
                ) : (
                  staffNotInPeriod.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name || s.email || s.id}
                      {s.wageType && s.wageType !== "none" && (
                        <span className="text-muted-foreground ml-1 text-[10px]">
                          · {s.wageType}
                        </span>
                      )}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: "hoursWorked", label: "Hours" },
              { key: "baseAmount", label: `Base (${currency})` },
              { key: "commissionAmount", label: `Commission (${currency})` },
              { key: "tipAmount", label: `Tips (${currency})` },
              { key: "bonusAmount", label: `Bonus (${currency})` },
              { key: "deductionAmount", label: `Deductions (${currency})` },
              { key: "advanceAmount", label: `Advance (${currency})` },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  {label}
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={(addEntryForm as any)[key]}
                  onChange={(e) => setAddEntryForm({ ...addEntryForm, [key]: e.target.value })}
                  className="h-8 text-xs"
                  data-testid={`input-add-entry-${key}`}
                />
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3 py-2 flex justify-between items-center">
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
              Net Pay
            </span>
            <span className="text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatCurrency(computeEntryNet(addEntryForm), currency)}
            </span>
          </div>
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Notes
            </label>
            <Textarea
              value={addEntryForm.notes}
              onChange={(e) => setAddEntryForm({ ...addEntryForm, notes: e.target.value })}
              rows={2}
              className="text-xs resize-none"
              placeholder="Optional..."
              data-testid="input-add-entry-notes"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAddEntryOpen(false)}
              className="flex-1 h-8 text-xs"
            >
              {t("common.cancel")}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (!addEntryForm.employeeUserId || !expandedPeriod) return;
                const s = staff.find((s) => s.id === addEntryForm.employeeUserId);
                const net = computeEntryNet(addEntryForm);
                addEntryMutation.mutate({
                  periodId: expandedPeriod,
                  data: {
                    ...addEntryForm,
                    employeeName: s?.name || s?.email || addEntryForm.employeeUserId,
                    wageType: s?.wageType || "none",
                    wageRate: s?.wageRate || "0",
                    netAmount: net.toFixed(2),
                  },
                });
              }}
              disabled={addEntryMutation.isPending || !addEntryForm.employeeUserId}
              className="flex-1 h-8 text-xs gap-1"
              data-testid="btn-save-add-entry"
            >
              <Save className="h-3 w-3" />
              {addEntryMutation.isPending ? "Adding..." : "Add Employee"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
