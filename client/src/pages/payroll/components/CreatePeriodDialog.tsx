import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function CreatePeriodDialog({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    createPeriodOpen,
    setCreatePeriodOpen,
    periodForm,
    setPeriodForm,
    createPeriodMutation,
  } = ctl;

  return (
    <Dialog open={createPeriodOpen} onOpenChange={(o) => !o && setCreatePeriodOpen(false)}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle className="text-sm">{t("payroll.periods.newPeriod")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              {t("payroll.periods.name")}
            </label>
            <Input
              value={periodForm.name}
              onChange={(e) => setPeriodForm({ ...periodForm, name: e.target.value })}
              placeholder={t("payroll.periods.namePlaceholder")}
              className="h-8 text-xs"
              data-testid="input-period-name"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                {t("payroll.periods.startDate")}
              </label>
              <Input
                type="date"
                value={periodForm.startDate}
                onChange={(e) => setPeriodForm({ ...periodForm, startDate: e.target.value })}
                className="h-8 text-xs"
                data-testid="input-period-start"
              />
            </div>
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                {t("payroll.periods.endDate")}
              </label>
              <Input
                type="date"
                value={periodForm.endDate}
                onChange={(e) => setPeriodForm({ ...periodForm, endDate: e.target.value })}
                className="h-8 text-xs"
                data-testid="input-period-end"
              />
            </div>
          </div>
          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              {t("payroll.entries.notes")}
            </label>
            <Textarea
              value={periodForm.notes}
              onChange={(e) => setPeriodForm({ ...periodForm, notes: e.target.value })}
              rows={2}
              className="text-xs resize-none"
              placeholder="Optional period notes..."
              data-testid="input-period-notes"
            />
          </div>
          <div className="rounded-lg bg-muted/30 border border-border/30 p-2.5">
            <p className="text-[10px] text-muted-foreground">{t("payroll.periods.draftNote")}</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCreatePeriodOpen(false)}
              className="flex-1 h-8 text-xs"
            >
              {t("common.cancel")}
            </Button>
            <Button
              size="sm"
              onClick={() => createPeriodMutation.mutate(periodForm)}
              disabled={createPeriodMutation.isPending || !periodForm.name}
              className="flex-1 h-8 text-xs gap-1"
              data-testid="btn-save-period"
            >
              <Save className="h-3 w-3" />
              {createPeriodMutation.isPending
                ? t("common.loading")
                : t("payroll.periods.createPeriod")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
