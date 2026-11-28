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
import type { SuppliersController } from "../hooks/use-suppliers-controller";

export function DeleteSupplierDialog({ ctl }: { ctl: SuppliersController }) {
  const { t, deleteTarget, setDeleteTarget, deleteMutation } = ctl;

  return (
    <AlertDialog
      open={!!deleteTarget}
      onOpenChange={(open) => !open && !deleteMutation.isPending && setDeleteTarget(null)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("suppliers.deleteConfirm")}</AlertDialogTitle>
          <AlertDialogDescription>
            {deleteTarget && (
              <>
                <strong>{deleteTarget.name}</strong> {t("suppliers.deleteDesc")}
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            {t("common.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
            }}
            disabled={deleteMutation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            data-testid="button-confirm-delete-supplier"
          >
            {deleteMutation.isPending ? t("common.delete") + "…" : t("common.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
