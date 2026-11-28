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
import { Save } from "lucide-react";
import { Av } from "./Av";
import { type WageType } from "../types";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function WageDialog({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    currency,
    editingWage,
    setEditingWage,
    wageForm,
    setWageForm,
    updateWageMutation,
    roleLabel,
  } = ctl;

  return (
    <Dialog open={!!editingWage} onOpenChange={(o) => !o && setEditingWage(null)}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle className="text-sm">{t("payroll.wage.settings")}</DialogTitle>
        </DialogHeader>
        {editingWage && (
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/40">
            <Av name={editingWage.name || editingWage.email || "?"} id={editingWage.id} sm />
            <div>
              <p className="text-xs font-semibold">{editingWage.name || editingWage.email}</p>
              <p className="text-[10px] text-muted-foreground">{roleLabel(editingWage.role)}</p>
            </div>
          </div>
        )}
        <div className="space-y-3">
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              {t("payroll.wage.type")}
            </label>
            <Select
              value={wageForm.wageType}
              onValueChange={(v) => setWageForm({ ...wageForm, wageType: v as WageType })}
            >
              <SelectTrigger className="h-8 text-xs" data-testid="select-wage-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("payroll.wage.noWage")}</SelectItem>
                <SelectItem value="hourly">{t("payroll.staff.hourly")}</SelectItem>
                <SelectItem value="monthly">{t("payroll.staff.monthlySalary")}</SelectItem>
                <SelectItem value="commission">{t("payroll.staff.commission")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {(wageForm.wageType === "hourly" || wageForm.wageType === "monthly") && (
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                {wageForm.wageType === "hourly"
                  ? t("payroll.wage.ratePerHour")
                  : t("payroll.wage.monthlyAmount")}{" "}
                ({currency})
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={wageForm.wageRate}
                onChange={(e) => setWageForm({ ...wageForm, wageRate: e.target.value })}
                className="h-8 text-xs"
                data-testid="input-wage-rate"
              />
            </div>
          )}
          {wageForm.wageType === "commission" && (
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                {t("payroll.wage.commissionPercent")} (%)
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={wageForm.commissionPercent}
                onChange={(e) => setWageForm({ ...wageForm, commissionPercent: e.target.value })}
                className="h-8 text-xs"
                data-testid="input-commission-percent"
              />
              <p className="text-[9px] text-muted-foreground mt-1">
                {t("payroll.wage.commissionHint")}
              </p>
            </div>
          )}
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Department / Category
            </label>
            <Input
              value={wageForm.staffGroup}
              onChange={(e) => setWageForm({ ...wageForm, staffGroup: e.target.value })}
              placeholder="e.g. Kitchen, Floor, Management"
              className="h-8 text-xs"
              data-testid="input-staff-group"
            />
            <p className="text-[9px] text-muted-foreground mt-1">
              Groups employees together on the payroll list.
            </p>
          </div>
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditingWage(null)}
              className="flex-1 h-8 text-xs"
              data-testid="btn-cancel-wage"
            >
              {t("common.cancel")}
            </Button>
            <Button
              size="sm"
              onClick={() => updateWageMutation.mutate({ id: editingWage!.id, data: wageForm })}
              disabled={updateWageMutation.isPending}
              className="flex-1 h-8 text-xs gap-1"
              data-testid="btn-save-wage"
            >
              <Save className="h-3 w-3" />
              {updateWageMutation.isPending ? t("payroll.wage.saving") : t("payroll.wage.save")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
