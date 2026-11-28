import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Router,
  EyeOff,
  Eye,
  Loader2,
  Server,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Info,
} from "lucide-react";
import { SettingRow } from "./SettingRow";
import { Toggle } from "./Toggle";
import { ROUTER_VENDORS } from "../constants";
import type { WifiController } from "../hooks/use-wifi-controller";

export function RouterTab({ ctl }: { ctl: WifiController }) {
  const {
    activeTab,
    routerType,
    routerEnabled,
    setRouterEnabled,
    routerHost,
    setRouterHost,
    routerPort,
    setRouterPort,
    routerUser,
    setRouterUser,
    routerPassword,
    setRouterPassword,
    routerSsl,
    setRouterSsl,
    routerShowPassword,
    setRouterShowPassword,
    routerTestStatus,
    routerTestMsg,
    routerExtra,
    setRouterExtra,
    activeVendor,
    syncMutation,
    handleTestConnection,
    selectVendor,
  } = ctl;

  return (
    activeTab === "router" && (
      <div className="px-4 pt-5 space-y-4 max-w-3xl">
        {/* Vendor Selector */}
        <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-border/20">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={cn(
                  "h-8 w-8 rounded-xl flex items-center justify-center shrink-0",
                  routerEnabled ? "bg-blue-500/10" : "bg-muted/50",
                )}
              >
                <Router
                  className={cn(
                    "h-4 w-4",
                    routerEnabled ? "text-blue-500" : "text-muted-foreground",
                  )}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold">Router Integration</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Push vouchers to your hotspot router
                </p>
              </div>
            </div>
            <Toggle
              on={routerEnabled}
              onToggle={() => setRouterEnabled((v) => !v)}
              testId="toggle-router-enabled"
            />
          </div>

          {!routerEnabled ? (
            <div className="px-4 py-4">
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                When enabled, every voucher you issue is automatically pushed to your router as a
                hotspot user. Customers connect via the captive portal with the voucher code — time
                limits are enforced by the router. Supports MikroTik, UniFi, Omada, Cisco, OpenWrt,
                and generic RADIUS.
              </p>
            </div>
          ) : (
            <div className="px-4 pb-4 space-y-0">
              {/* Vendor type selector */}
              <div className="py-3 border-b border-border/20">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  Router Brand
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {ROUTER_VENDORS.map((vendor) => (
                    <button
                      key={vendor.type}
                      type="button"
                      onClick={() => selectVendor(vendor.type)}
                      data-testid={`button-vendor-${vendor.type}`}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left",
                        routerType === vendor.type
                          ? "bg-primary/10 border-primary/40 text-primary dark:text-primary-foreground"
                          : "bg-muted/50 border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                      )}
                    >
                      <vendor.icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{vendor.label}</span>
                    </button>
                  ))}
                </div>
                {activeVendor && (
                  <p className="text-[10px] text-muted-foreground mt-2 px-1">
                    {activeVendor.description}
                  </p>
                )}
              </div>

              <SettingRow label="Host / IP" hint={`e.g. 192.168.1.1`}>
                <Input
                  value={routerHost}
                  onChange={(e) => setRouterHost(e.target.value)}
                  placeholder="192.168.1.1"
                  className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-40 sm:w-44"
                  data-testid="input-router-host"
                />
              </SettingRow>
              <SettingRow label="Port" hint={`Default ${activeVendor?.defaultPort ?? 80}`}>
                <Input
                  value={routerPort}
                  onChange={(e) => setRouterPort(e.target.value)}
                  placeholder={String(activeVendor?.defaultPort ?? 80)}
                  className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-24"
                  data-testid="input-router-port"
                />
              </SettingRow>
              <SettingRow label="Username" hint="Admin or API user">
                <Input
                  value={routerUser}
                  onChange={(e) => setRouterUser(e.target.value)}
                  placeholder={activeVendor?.defaultUsername ?? "admin"}
                  className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-36"
                  data-testid="input-router-user"
                />
              </SettingRow>
              <SettingRow label="Password" hint="Admin or API password">
                <div className="relative w-36">
                  <Input
                    type={routerShowPassword ? "text" : "password"}
                    value={routerPassword}
                    onChange={(e) => setRouterPassword(e.target.value)}
                    placeholder="••••••"
                    className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-8"
                    data-testid="input-router-password"
                  />
                  <button
                    type="button"
                    onClick={() => setRouterShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {routerShowPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </SettingRow>
              <SettingRow label="Use HTTPS" hint="Enable if router uses SSL">
                <Toggle
                  on={routerSsl}
                  onToggle={() => setRouterSsl((v) => !v)}
                  testId="toggle-router-ssl"
                />
              </SettingRow>

              {/* Vendor-specific extra fields */}
              {activeVendor?.extraFields?.map((ef) => (
                <SettingRow key={ef.key} label={ef.label} hint={ef.placeholder}>
                  <Input
                    value={routerExtra[ef.key] || ""}
                    onChange={(e) =>
                      setRouterExtra((prev) => ({ ...prev, [ef.key]: e.target.value }))
                    }
                    placeholder={ef.placeholder}
                    className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-36"
                    data-testid={`input-router-extra-${ef.key}`}
                  />
                </SettingRow>
              ))}

              {/* Test + status */}
              <div className="pt-3 space-y-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={routerTestStatus === "testing"}
                  data-testid="button-test-router"
                  className="flex items-center justify-center gap-2 w-full h-9 rounded-xl text-xs font-semibold border border-border/40 bg-muted/50 hover:bg-muted transition-colors disabled:opacity-50"
                >
                  {routerTestStatus === "testing" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Server className="h-3.5 w-3.5" />
                  )}
                  {routerTestStatus === "testing"
                    ? "Testing…"
                    : `Test ${activeVendor?.label ?? "Router"} Connection`}
                </button>
                {routerTestStatus !== "idle" && routerTestStatus !== "testing" && (
                  <div
                    className={cn(
                      "flex items-start gap-2 px-3 py-2 rounded-xl text-[11px]",
                      routerTestStatus === "ok"
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {routerTestStatus === "ok" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    )}
                    <span>
                      {routerTestMsg ||
                        (routerTestStatus === "ok"
                          ? "Connected successfully"
                          : "Connection failed")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sync card */}
        <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
          <div className="px-4 py-3.5 border-b border-border/20">
            <p className="text-sm font-semibold">Expire & Sync</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Mark overdue active vouchers as expired and remove them from the router.
            </p>
          </div>
          <div className="px-4 py-3">
            <button
              type="button"
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              data-testid="button-sync-router"
              className="flex items-center justify-center gap-2 w-full h-9 rounded-xl text-xs font-semibold border border-border/40 bg-muted/50 hover:bg-muted transition-colors disabled:opacity-50"
            >
              {syncMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              {syncMutation.isPending ? "Syncing…" : "Run Sync"}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="bg-muted/40 rounded-2xl border border-border/20 px-4 py-3 space-y-2">
          <div className="flex items-center gap-2">
            <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <p className="text-[11px] font-bold text-muted-foreground">Requirements</p>
          </div>
          <ul className="space-y-1 pl-4">
            {routerType === "mikrotik" && (
              <>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  MikroTik router running RouterOS v7 or later.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  REST API enabled: IP → Hotspot → Server settings.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  The API user must have hotspot write permissions.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  Router must be reachable from the server.
                </li>
              </>
            )}
            {routerType === "unifi" && (
              <>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  UniFi Controller or Dream Machine with Hotspot Portal enabled.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  Local admin account with Hotspot Manager permissions.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  Controller must be reachable from the server (port 8443 by default).
                </li>
              </>
            )}
            {routerType === "omada" && (
              <>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  TP-Link Omada SDN Controller with Portal enabled.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  Cloud or local controller access with admin credentials.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  Omada API uses port 8043 by default.
                </li>
              </>
            )}
            {routerType !== "mikrotik" && routerType !== "unifi" && routerType !== "omada" && (
              <>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  Check the vendor documentation for API access requirements.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  The API user must have sufficient privileges for hotspot management.
                </li>
                <li className="text-[11px] text-muted-foreground leading-relaxed list-disc">
                  Router must be reachable from the server (same LAN or VPN).
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    )
  );
}
