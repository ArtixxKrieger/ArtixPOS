import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function ConfirmActionDialog({ ctl }: { ctl: PayrollController }) {
  const { t, confirmAction, setConfirmAction, finalizeMutation, deletePeriodMutation } = ctl;

  return (
    <AlertDialog open={!!confirmAction} onOpenChange={(o) => !o && setConfirmAction(null)}>
      <AlertDialogContent className="max-w-xs">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-sm">
            {confirmAction?.type === "finalize"
              ? t("payroll.periods.finalize")
              : t("payroll.periods.deletePeriod")}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs">
            {confirmAction?.type === "finalize"
              ? t("payroll.periods.finalizeConfirm", { name: confirmAction?.name })
              : t("payroll.periods.deleteConfirm", { name: confirmAction?.name })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel className="h-8 text-xs">{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            className={`h-8 text-xs ${confirmAction?.type === "delete" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}`}
            onClick={() => {
              if (!confirmAction) return;
              if (confirmAction.type === "finalize")
                finalizeMutation.mutate(confirmAction.periodId);
              else if (confirmAction.type === "delete")
                deletePeriodMutation.mutate(confirmAction.periodId);
            }}
          >
            {confirmAction?.type === "delete"
              ? t("payroll.periods.deletePeriod")
              : t("payroll.periods.finalize")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
