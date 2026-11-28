import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Plus, Loader2, Zap, Ticket } from "lucide-react";
import { VoucherRow } from "./VoucherRow";
import { DURATION_PRESETS } from "../constants";
import type { WifiController } from "../hooks/use-wifi-controller";

export function VouchersTab({ ctl }: { ctl: WifiController }) {
  const {
    activeTab,
    issueCustomer,
    setIssueCustomer,
    issueDuration,
    setIssueDuration,
    redeemCode,
    setRedeemCode,
    voucherFilter,
    setVoucherFilter,
    vouchersLoading,
    issueMutation,
    redeemMutation,
    filteredVouchers,
    voucherCounts,
  } = ctl;

  return (
    activeTab === "vouchers" && (
      <div className="px-4 pt-5 space-y-4 max-w-3xl">
        {/* Issue new voucher */}
        <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-border/20 flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">Issue Voucher</p>
          </div>
          <div className="px-4 py-3 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {DURATION_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setIssueDuration(p.value)}
                  data-testid={`button-issue-duration-${p.label}`}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-bold border transition-all",
                    issueDuration === p.value
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-muted text-muted-foreground border-transparent hover:border-border",
                  )}
                >
                  {p.label}
                </button>
              ))}
              <div className="flex items-center gap-1.5 bg-muted/50 rounded-xl px-2 border border-border/20">
                <Input
                  type="number"
                  min="1"
                  value={issueDuration}
                  onChange={(e) => setIssueDuration(Number(e.target.value))}
                  className="h-7 w-14 text-xs rounded-lg bg-transparent border-none p-0 text-center"
                  data-testid="input-issue-duration-custom"
                />
                <span className="text-[10px] text-muted-foreground">min</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Input
                value={issueCustomer}
                onChange={(e) => setIssueCustomer(e.target.value)}
                placeholder="Customer name (optional)"
                className="h-9 text-sm rounded-xl bg-secondary/60 border-none flex-1"
                data-testid="input-issue-customer"
              />
              <Button
                type="button"
                onClick={() =>
                  issueMutation.mutate({
                    durationMinutes: issueDuration,
                    customerName: issueCustomer.trim() || undefined,
                  })
                }
                disabled={issueMutation.isPending}
                className="h-9 px-4 rounded-xl font-semibold text-sm shrink-0"
                data-testid="button-issue-voucher"
              >
                {issueMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Issue"}
              </Button>
            </div>
          </div>
        </div>

        {/* Redeem voucher */}
        <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-border/20 flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500" />
            <p className="text-sm font-semibold">Redeem by Code</p>
          </div>
          <div className="px-4 py-3 flex gap-2">
            <Input
              value={redeemCode}
              onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
              placeholder="Enter voucher code (e.g. A1B2C3)"
              className="h-9 text-sm font-mono rounded-xl bg-secondary/60 border-none flex-1 uppercase"
              data-testid="input-redeem-code"
              onKeyDown={(e) =>
                e.key === "Enter" && redeemCode.trim() && redeemMutation.mutate(redeemCode.trim())
              }
            />
            <Button
              type="button"
              onClick={() => redeemMutation.mutate(redeemCode.trim())}
              disabled={!redeemCode.trim() || redeemMutation.isPending}
              variant="outline"
              className="h-9 px-4 rounded-xl font-semibold text-sm shrink-0"
              data-testid="button-redeem-voucher"
            >
              {redeemMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Redeem"}
            </Button>
          </div>
        </div>

        {/* Voucher list */}
        <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">Voucher History</p>
            <div className="flex gap-1 overflow-x-auto pb-1 -mb-1">
              {(["all", "unused", "active", "expired"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setVoucherFilter(f)}
                  data-testid={`filter-${f}`}
                  className={cn(
                    "px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors capitalize whitespace-nowrap",
                    voucherFilter === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted text-muted-foreground border-transparent hover:border-border",
                  )}
                >
                  {f}
                  {f !== "all" && voucherCounts[f] > 0 ? ` (${voucherCounts[f]})` : ""}
                </button>
              ))}
            </div>
          </div>
          {vouchersLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : filteredVouchers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2 opacity-50">
              <Ticket className="h-7 w-7 text-muted-foreground" />
              <p className="text-[11px] text-muted-foreground">
                {voucherFilter === "all"
                  ? "No vouchers issued yet"
                  : `No ${voucherFilter} vouchers`}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/10">
              {filteredVouchers.map((v) => (
                <VoucherRow key={v.id} v={v} />
              ))}
            </div>
          )}
        </div>
      </div>
    )
  );
}
