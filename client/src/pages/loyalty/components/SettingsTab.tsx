import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Calculator, Save } from "lucide-react";
import type { LoyaltyController } from "../hooks/use-loyalty-controller";

export function SettingsTab({ ctl }: { ctl: LoyaltyController }) {
  const {
    updateSettings,
    isOwner,
    currency,
    tab,
    settingsForm,
    pointsPerUnit,
    redemptionRate,
    onSaveSettings,
  } = ctl;

  return (
    tab === "settings" && (
      <div className="space-y-4">
        <form onSubmit={settingsForm.handleSubmit(onSaveSettings)} className="space-y-4">
          {}
          <div className="bg-card rounded-2xl border border-border/40 p-4 space-y-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Point Earning
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold mb-1.5 block">
                  Points per {currency}1 spent
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  {...settingsForm.register("loyaltyPointsPerUnit")}
                  className="rounded-xl h-9"
                  data-testid="input-points-per-unit"
                />
                <p className="text-[10px] text-muted-foreground/60 mt-1">
                  e.g. 1 = 1 pt per {currency}1, 0.1 = 1 pt per {currency}10
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold mb-1.5 block">
                  Points for {currency}1 off
                </label>
                <Input
                  type="number"
                  step="1"
                  min="1"
                  {...settingsForm.register("loyaltyRedemptionRate")}
                  className="rounded-xl h-9"
                  data-testid="input-redemption-rate"
                />
                <p className="text-[10px] text-muted-foreground/60 mt-1">
                  e.g. 100 = 100 pts = {currency}1 discount
                </p>
              </div>
            </div>

            {}
            <div className="rounded-xl bg-violet-50 dark:bg-violet-950/20 border border-violet-200/40 dark:border-violet-500/20 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Calculator className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300">
                  Live Example
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <p className="text-muted-foreground">{currency}1,000 spent</p>
                  <p className="font-bold">{Math.floor(1000 * pointsPerUnit)} pts</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Worth</p>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">
                    {currency}
                    {(Math.floor(1000 * pointsPerUnit) / Math.max(redemptionRate, 1)).toFixed(
                      2,
                    )}{" "}
                    off
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Effective</p>
                  <p className="font-bold">
                    {(Math.floor(1000 * pointsPerUnit) / Math.max(redemptionRate, 1) / 10).toFixed(
                      1,
                    )}
                    % back
                  </p>
                </div>
              </div>
            </div>
          </div>

          {}
          <div className="bg-card rounded-2xl border border-border/40 p-4 space-y-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Bonus Points
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold mb-1.5 block">Birthday Bonus (pts)</label>
                <Input
                  type="number"
                  min="0"
                  {...settingsForm.register("loyaltyBirthdayBonus")}
                  className="rounded-xl h-9"
                  data-testid="input-birthday-bonus"
                />
                <p className="text-[10px] text-muted-foreground/60 mt-1">0 = disabled</p>
              </div>
              <div>
                <label className="text-xs font-semibold mb-1.5 block">Referral Bonus (pts)</label>
                <Input
                  type="number"
                  min="0"
                  {...settingsForm.register("loyaltyReferralBonus")}
                  className="rounded-xl h-9"
                  data-testid="input-referral-bonus"
                />
                <p className="text-[10px] text-muted-foreground/60 mt-1">
                  Awarded to referrer when someone joins
                </p>
              </div>
            </div>
          </div>

          {}
          <div className="bg-card rounded-2xl border border-border/40 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Stamp Card
              </p>
              <Switch
                checked={settingsForm.watch("loyaltyStampEnabled")}
                onCheckedChange={(v) => settingsForm.setValue("loyaltyStampEnabled", v)}
                data-testid="switch-stamp-enabled"
              />
            </div>
            {settingsForm.watch("loyaltyStampEnabled") && (
              <div>
                <label className="text-xs font-semibold mb-1.5 block">
                  Stamps needed for reward
                </label>
                <Input
                  type="number"
                  min="2"
                  max="50"
                  {...settingsForm.register("loyaltyStampTarget")}
                  className="rounded-xl h-9 w-32"
                  data-testid="input-stamp-target"
                />
                <p className="text-[10px] text-muted-foreground/60 mt-1">
                  Each purchase = 1 stamp. Configure the stamp reward in the Rewards catalog above
                  (type: Stamp Card).
                </p>
              </div>
            )}
          </div>

          {}
          <div className="bg-card rounded-2xl border border-border/40 p-4 space-y-3 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Points Expiry
            </p>
            <div>
              <label className="text-xs font-semibold mb-1.5 block">
                Expire points after (days)
              </label>
              <Input
                type="number"
                min="0"
                {...settingsForm.register("loyaltyExpiryDays")}
                className="rounded-xl h-9 w-32"
                data-testid="input-expiry-days"
              />
              <p className="text-[10px] text-muted-foreground/60 mt-1">0 = points never expire</p>
            </div>
          </div>

          {isOwner && (
            <Button
              type="submit"
              className="w-full rounded-2xl"
              disabled={updateSettings.isPending}
              data-testid="button-save-loyalty-settings"
            >
              <Save className="h-3.5 w-3.5 mr-2" />
              {updateSettings.isPending ? "Saving…" : "Save Loyalty Settings"}
            </Button>
          )}
        </form>
      </div>
    )
  );
}
