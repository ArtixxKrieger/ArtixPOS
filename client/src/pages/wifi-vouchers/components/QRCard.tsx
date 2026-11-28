import { WifiOff, QrCode, Check, Copy, Download } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useRef, useState } from "react";
import { DurationRing } from "./DurationRing";
import { SECURITY_TYPES } from "../constants";
import { type SecurityType } from "../types";
import { formatDuration, getDurationColor, getWifiQrString } from "../utils";

export function QRCard({
  ssid,
  password,
  securityType,
  duration,
  title,
  speedLabel,
  note,
  enabled,
}: {
  ssid: string;
  password: string;
  securityType: SecurityType;
  duration: number;
  title: string;
  speedLabel: string;
  note: string;
  enabled: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const qrValue = ssid ? getWifiQrString(ssid, password, securityType) : "WIFI:T:nopass;S:;;";
  const color = getDurationColor(duration);
  const { label: durationLabel } = formatDuration(duration);
  const sec = SECURITY_TYPES.find((s) => s.type === securityType);

  const downloadCard = () => {
    const card = cardRef.current;
    if (!card) return;
    const svgs = card.querySelectorAll("svg");
    const qrSvg = svgs[svgs.length - 1];
    if (!qrSvg) return;
    const lines = [
      `<!-- WiFi Voucher: ${title || "FREE WIFI"} -->`,
      `<!-- Network: ${ssid} | Security: ${securityType} | Valid: ${durationLabel} -->`,
      new XMLSerializer().serializeToString(qrSvg),
    ].join("\n");
    const blob = new Blob([lines], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wifi-qr-${ssid || "voucher"}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyQrString = () => {
    navigator.clipboard.writeText(qrValue).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!enabled || !ssid) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-10 opacity-40">
        <WifiOff className="h-8 w-8 text-muted-foreground" />
        <p className="text-[11px] text-muted-foreground">
          {!enabled ? "Voucher disabled" : "Enter an SSID to generate QR"}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={cardRef}
        className="flex flex-col items-center gap-3 bg-white rounded-2xl p-4 w-full"
      >
        <p className="text-[11px] font-black uppercase tracking-widest text-gray-800">
          {title || "FREE WIFI"}
        </p>
        {speedLabel && <p className="text-[9px] text-gray-400">{speedLabel}</p>}
        <div
          className="relative flex items-center justify-center"
          style={{ width: 160, height: 160 }}
        >
          <DurationRing minutes={duration} size={160} />
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ padding: "20px" }}
          >
            <div
              className="rounded-xl overflow-hidden bg-white p-1.5 shadow-md"
              style={{ boxShadow: `0 0 18px ${color.glow}` }}
            >
              <QRCodeSVG
                value={qrValue}
                size={90}
                bgColor="#ffffff"
                fgColor="#111111"
                level="M"
                includeMargin={false}
              />
            </div>
          </div>
        </div>
        <div className="w-full rounded-xl bg-gray-50 px-3 py-2.5 space-y-1 font-mono">
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-400">Network</span>
            <span className="font-semibold text-gray-800 truncate max-w-[60%]">{ssid}</span>
          </div>
          {securityType !== "Open" && password && (
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-400">Password</span>
              <span className="font-semibold text-gray-800">{password}</span>
            </div>
          )}
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-400">Security</span>
            <span className={`font-semibold ${sec?.color ?? ""}`}>{securityType}</span>
          </div>
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-400">Valid for</span>
            <span className={`font-bold ${color.text}`}>{durationLabel}</span>
          </div>
        </div>
        {note && <p className="text-[9px] text-gray-400 italic">{note}</p>}
      </div>

      <div className="flex items-center gap-2 bg-primary/5 border border-primary/10 rounded-xl px-3 py-2 w-full">
        <QrCode className="h-3.5 w-3.5 text-primary shrink-0" />
        <p className="text-[10px] text-muted-foreground">
          Scan with any camera to connect — no typing needed.
        </p>
      </div>

      <div className="flex gap-2 w-full">
        <button
          type="button"
          onClick={copyQrString}
          data-testid="button-copy-qr-string"
          className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl text-xs font-semibold bg-muted/50 hover:bg-muted transition-colors border border-border/30"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? "Copied!" : "Copy string"}
        </button>
        <button
          type="button"
          onClick={downloadCard}
          data-testid="button-download-qr"
          className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl text-xs font-semibold bg-muted/50 hover:bg-muted transition-colors border border-border/30"
        >
          <Download className="h-3.5 w-3.5" />
          Download
        </button>
      </div>
    </div>
  );
}
