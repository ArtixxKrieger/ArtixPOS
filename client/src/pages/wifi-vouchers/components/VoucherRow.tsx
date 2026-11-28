import { type WifiVoucher } from "@shared/schema";
import { Ticket, Timer, Users, Check, Copy } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "./StatusBadge";
import { formatDuration } from "../utils";

export function VoucherRow({ v }: { v: WifiVoucher }) {
  const [copied, setCopied] = useState(false);
  const { label } = formatDuration(v.durationMinutes);
  const copy = () => {
    navigator.clipboard.writeText(v.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  const createdAt = v.createdAt
    ? new Date(v.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : "";
  const expiresAt = v.expiresAt
    ? new Date(v.expiresAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 border-b border-border/15 last:border-0"
      data-testid={`row-voucher-${v.id}`}
    >
      <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
        <Ticket className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-sm font-bold tracking-wider">{v.code}</span>
          <StatusBadge status={v.status} />
        </div>
        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1">
            <Timer className="h-2.5 w-2.5" />
            {label}
          </span>
          {v.customerName && (
            <span className="flex items-center gap-1">
              <Users className="h-2.5 w-2.5" />
              {v.customerName}
            </span>
          )}
          {expiresAt && v.status === "active" && <span>expires {expiresAt}</span>}
          {createdAt && <span>{createdAt}</span>}
        </div>
      </div>
      <button
        type="button"
        onClick={copy}
        data-testid={`button-copy-voucher-${v.id}`}
        className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors shrink-0"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}
