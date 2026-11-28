import { WifiOff, Wifi } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { SECURITY_TYPES } from "../constants";
import { type SecurityType } from "../types";
import { formatDuration, getWifiQrString } from "../utils";

export function ReceiptPreview({
  enabled,
  title,
  ssid,
  password,
  securityType,
  duration,
  speedLabel,
  note,
  showPassword,
  showQr,
}: {
  enabled: boolean;
  title: string;
  ssid: string;
  password: string;
  securityType: SecurityType;
  duration: number;
  speedLabel: string;
  note: string;
  showPassword: boolean;
  showQr: boolean;
}) {
  const sec = SECURITY_TYPES.find((s) => s.type === securityType);
  const qrValue = ssid ? getWifiQrString(ssid, password, securityType) : "WIFI:T:nopass;S:;;";
  const { label: durationLabel } = formatDuration(duration);
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-border/30 p-4 font-mono text-center shadow-inner">
      <p className="text-[9px] text-muted-foreground/60 uppercase tracking-wider">
        — — — — — — — — — —
      </p>
      {!enabled ? (
        <div className="flex flex-col items-center gap-1 py-2 opacity-40">
          <WifiOff className="h-5 w-5 text-muted-foreground" />
          <p className="text-[10px] text-muted-foreground">WiFi voucher disabled</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-center gap-1.5 my-2">
            <Wifi
              className={`h-3.5 w-3.5 ${ssid ? "text-emerald-500" : "text-muted-foreground"}`}
            />
            <p className="text-[11px] font-black uppercase tracking-widest">
              {title || "FREE WIFI"}
            </p>
          </div>
          {speedLabel && <p className="text-[9px] text-muted-foreground mb-1">{speedLabel}</p>}
          {showQr && ssid && (
            <div className="flex justify-center py-2">
              <div className="bg-white p-1.5 rounded-lg inline-block">
                <QRCodeSVG
                  value={qrValue}
                  size={72}
                  bgColor="#ffffff"
                  fgColor="#111111"
                  level="M"
                  includeMargin={false}
                />
              </div>
            </div>
          )}
          <div className="space-y-0.5 pt-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-muted-foreground">Network</span>
              <span className="font-semibold">{ssid || "—"}</span>
            </div>
            {securityType !== "Open" && (
              <div className="flex justify-between text-[10px]">
                <span className="text-muted-foreground">Password</span>
                <span className="font-semibold">
                  {password ? (showPassword ? password : "••••••••") : "—"}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[10px]">
              <span className="text-muted-foreground">Security</span>
              <span className={`font-semibold ${sec?.color}`}>{securityType}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-muted-foreground">Valid for</span>
              <span className="font-semibold">{durationLabel}</span>
            </div>
          </div>
          {note && <p className="text-[9px] text-muted-foreground mt-1 italic">{note}</p>}
        </>
      )}
      <p className="text-[9px] text-muted-foreground/60 uppercase tracking-wider pt-1">
        — — — — — — — — — —
      </p>
    </div>
  );
}
