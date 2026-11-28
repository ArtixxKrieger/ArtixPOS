import { Loader2, Save, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useWifiController } from "./hooks/use-wifi-controller";
import { ProGateNotice } from "./components/ProGateNotice";
import { VouchersTab } from "./components/VouchersTab";
import { SettingsTab } from "./components/SettingsTab";
import { RouterTab } from "./components/RouterTab";

export default function WifiVouchersPage() {
  const ctl = useWifiController();
  const {
    isPro,
    settingsLoading,
    enabled,
    ssid,
    handleSave,
    updateSettings,
    TABS,
    activeTab,
    setActiveTab,
    vouchers,
    routerEnabled,
    routerTestStatus,
  } = ctl;

  if (!isPro) {
    return <ProGateNotice ctl={ctl} />;
  }

  if (settingsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur border-b border-border/20">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={cn(
                "h-8 w-8 rounded-xl flex items-center justify-center shrink-0",
                enabled ? "bg-emerald-500/15" : "bg-muted/60",
              )}
            >
              {enabled ? (
                <Wifi className="h-4 w-4 text-emerald-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm truncate">WiFi Vouchers</p>
              <p className="text-[10px] text-muted-foreground hidden sm:block">
                {ssid ? ssid : "No network configured"}
              </p>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={updateSettings.isPending}
            size="sm"
            className="h-8 px-3 rounded-xl font-semibold text-xs shrink-0"
            data-testid="button-save-wifi-settings"
          >
            <Save className="h-3.5 w-3.5 mr-1.5" />
            {updateSettings.isPending ? "Saving…" : "Save"}
          </Button>
        </div>

        {/* Tab bar */}
        <div className="px-4 flex gap-0 border-t border-border/10">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              data-testid={`tab-${tab.id}`}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold transition-colors border-b-2 -mb-px",
                activeTab === tab.id
                  ? "text-foreground border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground",
              )}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
              {tab.id === "vouchers" && vouchers.length > 0 && (
                <span className="text-[9px] font-bold bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full ml-0.5">
                  {vouchers.length}
                </span>
              )}
              {tab.id === "router" && routerEnabled && (
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full ml-0.5",
                    routerTestStatus === "ok"
                      ? "bg-emerald-500"
                      : routerTestStatus === "error"
                        ? "bg-destructive"
                        : "bg-amber-500",
                  )}
                />
              )}
            </button>
          ))}
        </div>
      </div>
      <VouchersTab ctl={ctl} />
      <SettingsTab ctl={ctl} />
      <RouterTab ctl={ctl} />
    </div>
  );
}
