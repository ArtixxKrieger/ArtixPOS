import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tag, Check, Plus, ChevronRight, CreditCard, Banknote, X } from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import type { SettingsController } from "../hooks/use-settings-controller";

export function SubscriptionSection({ ctl }: { ctl: SettingsController }) {
  const {
    isPro,
    isBusiness,
    setLocation,
    showPaymentManager,
    setShowPaymentManager,
    pmethods,
    newMethodName,
    setNewMethodName,
    newMethodIsCash,
    setNewMethodIsCash,
    savingMethods,
    isOwner,
    addPaymentMethod,
    deletePaymentMethod,
    togglePaymentCash,
  } = ctl;

  return (
    isOwner && (
      <>
        <SectionLabel icon={Tag}>Subscription</SectionLabel>
        <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
          {isPro ? (
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="h-7 w-7 rounded-md bg-violet-500/10 flex items-center justify-center shrink-0">
                <Check className="h-3.5 w-3.5 text-violet-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">
                  {isBusiness ? "Business Suite Active" : "Pro Plan Active"}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {isBusiness
                    ? "All features unlocked · up to 10 branches"
                    : "All features unlocked"}
                </p>
              </div>
              <span className="text-[10px] font-medium border border-violet-500/35 text-violet-500 dark:text-violet-400 px-2 py-0.5 rounded tracking-widest">
                ACTIVE
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setLocation("/billing?reason=pro_required")}
              className="w-full flex items-start gap-3 px-4 py-3.5 hover:bg-secondary/30 transition-colors text-left"
            >
              <div className="h-7 w-7 rounded-md bg-muted/50 flex items-center justify-center shrink-0">
                <Plus className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">Upgrade to Pro</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Unlock WiFi vouchers, advanced reports & more
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0 mt-1" />
            </button>
          )}
        </div>

        <SectionLabel icon={CreditCard}>Checkout</SectionLabel>
        <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
          <button
            onClick={() => setShowPaymentManager((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-muted/30 transition-colors"
            data-testid="button-open-payment-methods"
          >
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 rounded-lg bg-muted/60 flex items-center justify-center">
                <CreditCard className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium">Payment Methods</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {pmethods.length} method{pmethods.length !== 1 ? "s" : ""} configured
                </p>
              </div>
            </div>
            <ChevronRight
              className={[
                "h-4 w-4 text-muted-foreground/40 transition-transform duration-200",
                showPaymentManager ? "rotate-90" : "",
              ].join(" ")}
            />
          </button>

          {showPaymentManager && (
            <div className="border-t border-border/20 px-4 py-3 space-y-2">
              {pmethods.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center gap-2 bg-secondary/30 rounded-xl px-3 py-2"
                >
                  <span className="flex-1 text-sm font-medium">{m.label}</span>
                  <button
                    data-testid={`toggle-cash-${m.id}`}
                    onClick={() => togglePaymentCash(m.id)}
                    className={[
                      "flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors",
                      m.isCash
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-secondary text-muted-foreground",
                    ].join(" ")}
                  >
                    <Banknote className="h-3 w-3" />
                    {m.isCash ? "Cash" : "Digital"}
                  </button>
                  <button
                    data-testid={`button-delete-method-${m.id}`}
                    onClick={() => deletePaymentMethod(m.id)}
                    disabled={savingMethods}
                    className="h-6 w-6 flex items-center justify-center text-muted-foreground/40 hover:text-destructive rounded transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              <div className="flex gap-2 pt-1.5 border-t border-border/15">
                <Input
                  value={newMethodName}
                  onChange={(e) => setNewMethodName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPaymentMethod()}
                  placeholder="New method name..."
                  className="h-8 text-sm rounded-lg bg-secondary/60 border-none flex-1"
                  data-testid="input-new-payment-method"
                />
                <button
                  data-testid="toggle-new-method-cash"
                  onClick={() => setNewMethodIsCash((v) => !v)}
                  className={[
                    "flex items-center gap-1 px-2.5 rounded-lg text-[10px] font-bold border transition-colors shrink-0",
                    newMethodIsCash
                      ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/20"
                      : "bg-secondary text-muted-foreground border-border/40",
                  ].join(" ")}
                >
                  <Banknote className="h-3 w-3" />
                  {newMethodIsCash ? "Cash" : "Digital"}
                </button>
                <Button
                  onClick={addPaymentMethod}
                  disabled={!newMethodName.trim() || savingMethods}
                  size="sm"
                  className="h-8 px-2.5 rounded-lg"
                  data-testid="button-add-payment-method"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </>
    )
  );
}
