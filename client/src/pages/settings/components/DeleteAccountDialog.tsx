import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SettingsController } from "../hooks/use-settings-controller";

export function DeleteAccountDialog({ ctl }: { ctl: SettingsController }) {
  const {
    showDeleteConfirm,
    setShowDeleteConfirm,
    isDeleting,
    deleteConfirmText,
    setDeleteConfirmText,
    handleDeleteAccount,
  } = ctl;

  return (
    <AlertDialog
      open={showDeleteConfirm}
      onOpenChange={(open) => {
        if (!open) setDeleteConfirmText("");
        setShowDeleteConfirm(open);
      }}
    >
      <AlertDialogContent className="rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes your account and <strong>all your data</strong> — products,
            sales, orders, and settings. Cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="px-1 pb-1">
          <p className="text-sm text-muted-foreground mb-2">
            Type <span className="font-mono font-bold text-destructive">DELETE</span> to confirm:
          </p>
          <Input
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder="Type DELETE"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="h-10 rounded-xl font-mono"
            data-testid="input-delete-confirm"
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting} onClick={() => setDeleteConfirmText("")}>
            Cancel
          </AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleDeleteAccount}
            disabled={isDeleting || deleteConfirmText !== "DELETE"}
            data-testid="button-confirm-delete-account"
          >
            {isDeleting ? "Deleting…" : "Yes, delete everything"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
