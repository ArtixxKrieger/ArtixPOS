import { type SecurityType } from "./types";

export function getWifiQrString(
  ssid: string,
  password: string,
  securityType: SecurityType,
): string {
  const escape = (s: string) => s.replace(/[\\;,":]/g, (c) => `\\${c}`);
  if (securityType === "Open") return `WIFI:T:nopass;S:${escape(ssid)};;`;
  const type = securityType === "WEP" ? "WEP" : "WPA";
  return `WIFI:T:${type};S:${escape(ssid)};P:${escape(password)};;`;
}

export function formatDuration(minutes: number): { label: string; shortLabel: string } {
  if (minutes >= 1440) {
    const d = Math.round(minutes / 1440);
    return { label: `${d} day${d !== 1 ? "s" : ""}`, shortLabel: `${d}d` };
  }
  if (minutes >= 60) {
    const h = minutes / 60;
    const label = Number.isInteger(h) ? `${h} hour${h !== 1 ? "s" : ""}` : `${h.toFixed(1)}h`;
    return { label, shortLabel: `${h % 1 === 0 ? h : h.toFixed(1)}h` };
  }
  return { label: `${minutes} min`, shortLabel: `${minutes}m` };
}

export function getDurationColor(minutes: number) {
  if (minutes <= 30)
    return {
      ring: "#f59e0b",
      text: "text-amber-500",
      glow: "rgba(245,158,11,0.35)",
      bg: "bg-amber-500/10",
    };
  if (minutes <= 120)
    return {
      ring: "#10b981",
      text: "text-emerald-500",
      glow: "rgba(16,185,129,0.35)",
      bg: "bg-emerald-500/10",
    };
  if (minutes <= 480)
    return {
      ring: "#8b5cf6",
      text: "text-violet-500",
      glow: "rgba(139,92,246,0.35)",
      bg: "bg-violet-500/10",
    };
  return {
    ring: "#6366f1",
    text: "text-indigo-500",
    glow: "rgba(99,102,241,0.35)",
    bg: "bg-indigo-500/10",
  };
}
