import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { Banknote, CheckCircle2 } from "lucide-react";
import { PAY_METHODS } from "../helpers";
import type { PayrollController } from "../hooks/use-payroll-controller";

export function MarkPaidDialog({ ctl }: { ctl: PayrollController }) {
  const {
    t,
    user,
    currency,
    markPaidDialog,
    setMarkPaidDialog,
    markPaidMethod,
    setMarkPaidMethod,
    markPaidRef,
    setMarkPaidRef,
    markPaidMutation,
  } = ctl;

  return (
    <Dialog open={!!markPaidDialog} onOpenChange={(o) => !o && setMarkPaidDialog(null)}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle className="text-sm flex items-center gap-1.5">
            <Banknote className="h-3.5 w-3.5 text-emerald-500" />
            Mark as Paid
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Confirming payment for{" "}
            <span className="font-semibold text-foreground">{markPaidDialog?.name}</span>
            {markPaidDialog?.totalAmount && parseFloat(markPaidDialog.totalAmount) > 0 && (
              <>
                {" "}
                —{" "}
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(markPaidDialog.totalAmount, currency)}
                </span>
              </>
            )}
            .
          </p>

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
                    onClick={() => setMarkPaidMethod(m.id)}
                    className={`flex flex-col items-center gap-0.5 px-1 py-2 rounded-xl text-[10px] font-semibold border transition-all ${markPaidMethod === m.id ? "bg-primary/10 border-primary text-primary" : "border-border/40 text-muted-foreground hover:border-border"}`}
                    data-testid={`btn-mp-method-${m.id}`}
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
              value={markPaidRef}
              onChange={(e) => setMarkPaidRef(e.target.value)}
              placeholder={
                markPaidMethod === "card"
                  ? "e.g. Last 4 digits or receipt no."
                  : markPaidMethod === "ewallet"
                    ? "e.g. Ref #12345"
                    : "Optional note..."
              }
              className="h-8 text-xs"
              data-testid="input-mp-reference"
            />
          </div>

          {}
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <CheckCircle2 className="h-3 w-3 shrink-0" />
            Processed by{" "}
            <span className="font-semibold text-foreground">{user?.name || user?.email}</span>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMarkPaidDialog(null)}
              className="flex-1 h-8 text-xs"
            >
              {t("common.cancel")}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (!markPaidDialog) return;
                markPaidMutation.mutate({
                  id: markPaidDialog.periodId,
                  paymentMethod: markPaidMethod,
                  paymentReference: markPaidRef || undefined,
                });
              }}
              disabled={markPaidMutation.isPending}
              className="flex-1 h-8 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              data-testid="btn-confirm-mark-paid"
            >
              <Banknote className="h-3 w-3" />
              {markPaidMutation.isPending ? "Saving..." : "Confirm Payment"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
