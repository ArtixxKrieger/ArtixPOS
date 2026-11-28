import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { Plus, ArrowRightLeft, TrendingDown, XCircle, CheckCircle2 } from "lucide-react";
import { STATUS_CONFIG } from "../constants";
import { type Transfer } from "../types";
import { safeFormatDate } from "../utils";

export function TransfersTab({
  transfers,
  isLoading: _isLoading,
  onAdd,
}: {
  transfers: Transfer[];
  isLoading: boolean;
  onAdd: () => void;
}) {
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/stock-transfers/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stock-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
    },
    onError: () => {},
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {transfers.length} transfer{transfers.length !== 1 ? "s" : ""}
        </p>
        <Button onClick={onAdd} size="sm" className="shrink-0" data-testid="button-create-transfer">
          <Plus className="h-4 w-4 mr-1" /> New Transfer
        </Button>
      </div>

      <div className="space-y-3">
        {transfers.length === 0 && (
          <div className="glass-card rounded-2xl p-8 text-center">
            <ArrowRightLeft className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No stock transfers yet.</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Move inventory between branches with a full audit trail.
            </p>
          </div>
        )}
        {transfers.map((t) => {
          const cfg = STATUS_CONFIG[t.status] ?? { label: t.status, color: "bg-secondary" };
          return (
            <div key={t.id} className="glass-card rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm">Transfer #{t.id}</p>
                    <span
                      className={[
                        "text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0",
                        cfg.color,
                      ].join(" ")}
                    >
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Branch {t.fromBranchId ?? "?"} → Branch {t.toBranchId ?? "?"} ·{" "}
                    {safeFormatDate(t.createdAt)}
                  </p>
                  {t.notes && (
                    <p className="text-xs text-muted-foreground/70 mt-0.5 italic truncate">
                      {t.notes}
                    </p>
                  )}
                </div>
              </div>

              {(t.status === "pending" || t.status === "in_transit") && (
                <div className="flex gap-2">
                  {t.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 sm:flex-none h-8 text-xs"
                        data-testid={`button-transit-transfer-${t.id}`}
                        onClick={() => statusMutation.mutate({ id: t.id, status: "in_transit" })}
                      >
                        <TrendingDown className="h-3 w-3 mr-1" /> Ship
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 sm:flex-none h-8 text-xs text-red-500 border-red-500/30 hover:bg-red-500/10"
                        data-testid={`button-reject-transfer-${t.id}`}
                        onClick={() => statusMutation.mutate({ id: t.id, status: "rejected" })}
                      >
                        <XCircle className="h-3 w-3 mr-1" /> Reject
                      </Button>
                    </>
                  )}
                  {t.status === "in_transit" && (
                    <Button
                      size="sm"
                      className="flex-1 sm:flex-none h-8 text-xs bg-green-600 hover:bg-green-700"
                      data-testid={`button-receive-transfer-${t.id}`}
                      onClick={() => statusMutation.mutate({ id: t.id, status: "received" })}
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Mark Received
                    </Button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {(t.items ?? []).map((item) => (
                  <span key={item.id} className="text-[11px] bg-muted px-2 py-0.5 rounded-full">
                    {item.productName} × {item.quantity}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
