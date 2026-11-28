import { ChevronRight, QrCode, Router, Sparkles, Ticket, Wifi } from "lucide-react";
import type { WifiController } from "../hooks/use-wifi-controller";

export function ProGateNotice({ ctl }: { ctl: WifiController }) {
  const { setLocation } = ctl;

  return (
    <div className="px-4 pt-6 pb-24 md:pb-8 space-y-3">
      <div className="bg-card rounded-2xl border border-border/25 p-4 shadow-sm space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          How it works
        </p>
        {[
          {
            icon: QrCode,
            color: "text-violet-500",
            bg: "bg-violet-500/10",
            title: "QR code on every receipt",
            desc: "Guests scan the QR with any camera to connect — no typing required.",
          },
          {
            icon: Wifi,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
            title: "Dynamic session timer",
            desc: "The ring color changes by session length so guests know what they're getting.",
          },
          {
            icon: Ticket,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            title: "Track issued vouchers",
            desc: "See every voucher issued — status, who used it, when it expires.",
          },
          {
            icon: Router,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            title: "Router integration",
            desc: "Push vouchers directly to your router — time limits enforced at the network layer.",
          },
        ].map((s, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className={`h-8 w-8 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">{s.title}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setLocation("/billing?reason=pro_required")}
        data-testid="button-upgrade-wifi"
        className="w-full text-left bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-amber-500/10 border border-violet-500/30 rounded-2xl px-4 py-4 shadow-sm hover:from-violet-500/15 transition-all"
      >
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shrink-0 shadow-md shadow-violet-500/30">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold">WiFi vouchers is a Pro feature</p>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
              QR codes, voucher tracking, router integration and more. Tap to upgrade.
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
        </div>
      </button>
    </div>
  );
}
