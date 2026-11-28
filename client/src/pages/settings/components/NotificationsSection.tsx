import { Bell, BellOff, ChevronRight } from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import { SettingRow } from "./SettingRow";
import type { SettingsController } from "../hooks/use-settings-controller";

export function NotificationsSection({ ctl }: { ctl: SettingsController }) {
  const {
    setLocation,
    pushSupported,
    pushSubscribed,
    pushPermission,
    pushLoading,
    pushError,
    pushSubscribe,
    pushUnsubscribe,
  } = ctl;

  return (
    <>
      <SectionLabel icon={Bell}>Notifications</SectionLabel>
      <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden px-4 py-1">
        {pushSupported ? (
          <SettingRow
            label="Push Notifications"
            hint={
              pushError
                ? pushError
                : pushPermission === "denied"
                  ? "Blocked by your browser — update site permissions to enable"
                  : pushSubscribed
                    ? "You'll be alerted for new orders and low stock, even when the app is closed"
                    : "Get alerted for new orders and low stock, even when the app is closed"
            }
            icon={pushSubscribed ? Bell : BellOff}
            iconColor={pushSubscribed ? "bg-violet-100 dark:bg-violet-900/30" : "bg-muted/60"}
          >
            <button
              data-testid="toggle-push-notifications"
              onClick={() => {
                if (pushSubscribed) {
                  pushUnsubscribe();
                } else {
                  pushSubscribe();
                }
              }}
              disabled={pushLoading || pushPermission === "denied"}
              className={[
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent",
                "transition-colors duration-200 ease-in-out focus:outline-none",
                "disabled:opacity-40 disabled:cursor-not-allowed",
                pushSubscribed
                  ? "bg-violet-600 dark:bg-violet-500"
                  : "bg-slate-200 dark:bg-white/10",
              ].join(" ")}
              role="switch"
              aria-checked={pushSubscribed}
            >
              <span
                className={[
                  "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm",
                  "transform transition duration-200 ease-in-out",
                  pushSubscribed ? "translate-x-5" : "translate-x-0",
                ].join(" ")}
              />
            </button>
          </SettingRow>
        ) : (
          <div className="py-3 flex items-center gap-3">
            <div className="h-7 w-7 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
              <BellOff className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Push notifications are not supported in this browser or environment.
            </p>
          </div>
        )}
        <button
          onClick={() => setLocation("/settings/notifications")}
          data-testid="button-notification-preferences"
          className="w-full flex items-center gap-3 py-3 text-sm hover:bg-muted/30 transition-colors -mx-4 px-4"
        >
          <div className="h-7 w-7 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
            <Bell className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="text-left flex-1">
            <p className="text-sm font-medium">Notification Preferences</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Choose which alert categories you receive
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
        </button>
      </div>
      );
    </>
  );
}
