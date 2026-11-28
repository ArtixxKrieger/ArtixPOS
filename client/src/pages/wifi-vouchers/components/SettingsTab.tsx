import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Wifi,
  WifiOff,
  Signal,
  Pencil,
  Trash2,
  Plus,
  Settings2,
  EyeOff,
  Eye,
  Clock,
  Receipt,
  QrCode,
  Info,
} from "lucide-react";
import { QRCard } from "./QRCard";
import { ReceiptPreview } from "./ReceiptPreview";
import { SectionLabel } from "./SectionLabel";
import { SettingRow } from "./SettingRow";
import { Toggle } from "./Toggle";
import { DURATION_PRESETS, SECURITY_TYPES } from "../constants";
import type { WifiController } from "../hooks/use-wifi-controller";

export function SettingsTab({ ctl }: { ctl: WifiController }) {
  const {
    activeTab,
    enabled,
    setEnabled,
    ssid,
    setSsid,
    password,
    setPassword,
    duration,
    setDuration,
    showPassword,
    setShowPassword,
    securityType,
    setSecurityType,
    voucherTitle,
    setVoucherTitle,
    speedLabel,
    setSpeedLabel,
    note,
    setNote,
    showQr,
    setShowQr,
    profiles,
    activeProfileId,
    editingProfileId,
    setEditingProfileId,
    newProfileName,
    setNewProfileName,
    previewTab,
    setPreviewTab,
    addProfile,
    updateProfile,
    removeProfile,
    activateProfile,
  } = ctl;

  return (
    activeTab === "settings" && (
      <div className="px-4 pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
          {/* Left: config */}
          <div className="space-y-4">
            {/* Master switch */}
            <div className="bg-card rounded-2xl border border-border/25 px-4 shadow-sm">
              <div className="flex items-center justify-between py-3.5">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "h-8 w-8 rounded-xl flex items-center justify-center",
                      enabled ? "bg-emerald-500/15" : "bg-muted/60",
                    )}
                  >
                    {enabled ? (
                      <Wifi className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <WifiOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      {enabled ? "Print WiFi info on receipts" : "Not printing on receipts"}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {enabled ? "QR code & credentials on every sale" : "Toggle to enable"}
                    </p>
                  </div>
                </div>
                <Toggle
                  on={enabled}
                  onToggle={() => setEnabled((v) => !v)}
                  testId="toggle-wifi-enabled"
                />
              </div>
            </div>

            {/* Network Profiles */}
            <SectionLabel icon={Signal}>Network Profiles</SectionLabel>
            <div className="space-y-2">
              {profiles.map((profile) => (
                <div
                  key={profile.id}
                  className={cn(
                    "bg-card rounded-2xl border shadow-sm overflow-hidden transition-all",
                    activeProfileId === profile.id
                      ? "border-violet-500/40 shadow-violet-500/10"
                      : "border-border/25",
                  )}
                >
                  <div className="flex items-center gap-3 px-4 py-3">
                    <div
                      className={cn(
                        "h-7 w-7 rounded-lg flex items-center justify-center shrink-0",
                        activeProfileId === profile.id ? "bg-violet-500/15" : "bg-muted/50",
                      )}
                    >
                      <Wifi
                        className={cn(
                          "h-3.5 w-3.5",
                          activeProfileId === profile.id
                            ? "text-violet-500"
                            : "text-muted-foreground",
                        )}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      {editingProfileId === profile.id ? (
                        <Input
                          value={profile.name}
                          onChange={(e) => updateProfile(profile.id, "name", e.target.value)}
                          className="h-7 text-sm rounded-lg bg-secondary/60 border-none px-2"
                          autoFocus
                          onBlur={() => setEditingProfileId(null)}
                          onKeyDown={(e) => e.key === "Enter" && setEditingProfileId(null)}
                        />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold truncate">{profile.name}</p>
                          {activeProfileId === profile.id && (
                            <span className="text-[9px] font-bold text-violet-600 dark:text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded-full">
                              ACTIVE
                            </span>
                          )}
                        </div>
                      )}
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                        {profile.ssid || "No SSID set"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingProfileId(profile.id)}
                        className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      {activeProfileId !== profile.id && (
                        <button
                          type="button"
                          onClick={() => activateProfile(profile)}
                          className="h-7 px-2 rounded-lg text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:bg-violet-500/10 transition-colors"
                          data-testid={`button-activate-profile-${profile.id}`}
                        >
                          Use
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeProfile(profile.id)}
                        className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        data-testid={`button-remove-profile-${profile.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-border/20 px-4 pb-3 space-y-2 pt-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[10px] font-semibold text-muted-foreground mb-1">SSID</p>
                        <Input
                          value={profile.ssid}
                          onChange={(e) => updateProfile(profile.id, "ssid", e.target.value)}
                          placeholder="Network name"
                          className="h-7 text-xs rounded-lg bg-secondary/60 border-none"
                          data-testid={`input-profile-ssid-${profile.id}`}
                        />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-muted-foreground mb-1">
                          Password
                        </p>
                        <Input
                          type="password"
                          value={profile.password}
                          onChange={(e) => updateProfile(profile.id, "password", e.target.value)}
                          placeholder="Optional"
                          className="h-7 text-xs rounded-lg bg-secondary/60 border-none"
                          data-testid={`input-profile-password-${profile.id}`}
                        />
                      </div>
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {SECURITY_TYPES.map((s) => (
                        <button
                          key={s.type}
                          type="button"
                          onClick={() => updateProfile(profile.id, "securityType", s.type)}
                          className={cn(
                            "px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors",
                            profile.securityType === s.type
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-muted text-muted-foreground border-transparent hover:border-border",
                          )}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {profiles.length < 5 && (
                <div className="flex gap-2">
                  <Input
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    placeholder="Profile name (e.g. Guest, VIP, Staff)"
                    className="h-9 text-sm rounded-xl bg-card border border-border/25"
                    onKeyDown={(e) => e.key === "Enter" && addProfile()}
                    data-testid="input-new-profile-name"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addProfile}
                    disabled={!newProfileName.trim()}
                    className="h-9 px-3 rounded-xl shrink-0"
                    data-testid="button-add-profile"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Active Network */}
            <SectionLabel icon={Settings2}>Active Network</SectionLabel>
            <div className="bg-card rounded-2xl border border-border/25 px-4 shadow-sm">
              <SettingRow label="Network name (SSID)" hint="Printed on the receipt">
                <Input
                  value={ssid}
                  onChange={(e) => setSsid(e.target.value)}
                  placeholder="e.g. CafeGuest-WiFi"
                  className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-40 sm:w-44"
                  data-testid="input-wifi-ssid"
                />
              </SettingRow>
              <SettingRow
                label="Password"
                hint={
                  securityType === "Open" ? "Not used for open networks" : "Leave blank if open"
                }
              >
                <div className="relative w-40 sm:w-44">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={securityType === "Open" ? "N/A" : "Password"}
                    disabled={securityType === "Open"}
                    className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-8 disabled:opacity-40"
                    data-testid="input-wifi-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </SettingRow>
              <SettingRow label="Security Type" hint="Encryption used by your router">
                <div className="flex gap-1 flex-wrap justify-end">
                  {SECURITY_TYPES.map((s) => (
                    <button
                      key={s.type}
                      type="button"
                      onClick={() => setSecurityType(s.type)}
                      data-testid={`button-security-${s.type}`}
                      className={cn(
                        "flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors",
                        securityType === s.type
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted text-muted-foreground border-transparent hover:border-border",
                      )}
                    >
                      <s.icon className="h-2.5 w-2.5" />
                      {s.label}
                    </button>
                  ))}
                </div>
              </SettingRow>
            </div>

            {/* Session Duration */}
            <SectionLabel icon={Clock}>Session Duration</SectionLabel>
            <div className="bg-card rounded-2xl border border-border/25 px-4 shadow-sm">
              <div className="py-3 border-b border-border/20">
                <div className="flex flex-wrap gap-1.5">
                  {DURATION_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setDuration(p.value)}
                      data-testid={`button-duration-${p.label}`}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-xs font-bold border transition-all",
                        duration === p.value
                          ? "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20"
                          : "bg-muted text-muted-foreground border-transparent hover:border-border",
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <SettingRow label="Custom duration" hint="Set any duration in minutes">
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="1"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-24"
                    data-testid="input-wifi-duration"
                  />
                  <span className="text-[11px] text-muted-foreground shrink-0">min</span>
                </div>
              </SettingRow>
            </div>

            {/* Appearance */}
            <SectionLabel icon={Receipt}>Voucher Appearance</SectionLabel>
            <div className="bg-card rounded-2xl border border-border/25 px-4 shadow-sm">
              <SettingRow label="Voucher title" hint='Shown on receipt (e.g. "FREE WIFI")'>
                <Input
                  value={voucherTitle}
                  onChange={(e) => setVoucherTitle(e.target.value)}
                  placeholder="FREE WIFI"
                  maxLength={30}
                  className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-40 sm:w-44"
                  data-testid="input-voucher-title"
                />
              </SettingRow>
              <SettingRow label="Speed label" hint='Optional, e.g. "Up to 20 Mbps"'>
                <Input
                  value={speedLabel}
                  onChange={(e) => setSpeedLabel(e.target.value)}
                  placeholder="Up to 20 Mbps"
                  maxLength={30}
                  className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-40 sm:w-44"
                  data-testid="input-speed-label"
                />
              </SettingRow>
              <SettingRow label="Footer note" hint="Printed below credentials">
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional message"
                  maxLength={60}
                  className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3 w-40 sm:w-44"
                  data-testid="input-voucher-note"
                />
              </SettingRow>
              <SettingRow label="Print QR code" hint="Scan to connect — no typing">
                <Toggle on={showQr} onToggle={() => setShowQr((v) => !v)} testId="toggle-show-qr" />
              </SettingRow>
            </div>
          </div>

          {/* Right: live preview (desktop sticky, mobile inline) */}
          <div className="lg:sticky lg:top-[108px] space-y-3">
            <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
              <div className="flex border-b border-border/20">
                {[
                  { id: "qr" as const, label: "QR Card", icon: QrCode },
                  { id: "receipt" as const, label: "On Receipt", icon: Receipt },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewTab(tab.id)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors",
                      previewTab === tab.id
                        ? "text-foreground border-b-2 border-primary -mb-px"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <tab.icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="p-4">
                {previewTab === "qr" ? (
                  <QRCard
                    ssid={ssid}
                    password={password}
                    securityType={securityType}
                    duration={duration}
                    title={voucherTitle}
                    speedLabel={speedLabel}
                    note={note}
                    enabled={enabled}
                  />
                ) : (
                  <ReceiptPreview
                    enabled={enabled}
                    title={voucherTitle}
                    ssid={ssid}
                    password={password}
                    securityType={securityType}
                    duration={duration}
                    speedLabel={speedLabel}
                    note={note}
                    showPassword={showPassword}
                    showQr={showQr}
                  />
                )}
              </div>
            </div>

            <div className="bg-primary/5 border border-primary/15 rounded-2xl px-4 py-3 space-y-2">
              <div className="flex items-center gap-2">
                <Info className="h-3.5 w-3.5 text-primary shrink-0" />
                <p className="text-[11px] font-bold text-primary">Tips</p>
              </div>
              <ul className="space-y-1 pl-4">
                {[
                  "Ring color: amber ≤30m, green ≤2h, violet ≤8h, indigo = full day.",
                  "Use a dedicated guest network — keep your main network private.",
                  "Short sessions (1–2h) encourage repeat visits.",
                  "Profiles let you switch networks quickly.",
                ].map((tip, i) => (
                  <li
                    key={i}
                    className="text-[11px] text-muted-foreground leading-relaxed list-disc"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    )
  );
}
