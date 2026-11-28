import { ShoppingCart, Trash2 } from "lucide-react";
import { CartPanel } from "./CartPanel";
import type { PosController } from "../hooks/use-pos-controller";

export function DesktopCartSidebar({ ctl }: { ctl: PosController }) {
  const { pendingCount, setLocation, t, cartCount, clearCart } = ctl;

  return (
    <div className="hidden md:flex w-[380px] flex-col bg-card rounded-3xl shadow-xl border border-border/30 px-5 pt-5 pb-4 overflow-hidden relative shrink-0">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -z-10" />
      <div className="flex items-center gap-2.5 mb-4 shrink-0">
        <div className="h-9 w-9 rounded-2xl bg-primary/10 flex items-center justify-center">
          <ShoppingCart className="text-primary h-4.5 w-4.5" />
        </div>
        <h2 className="text-xl font-black">{t("pos.currentOrder")}</h2>
        {pendingCount > 0 && (
          <button
            onClick={() => setLocation("/pending")}
            className="ml-auto flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold px-2.5 py-1 rounded-full transition-colors"
            title={`${pendingCount} active order${pendingCount !== 1 ? "s" : ""} waiting`}
          >
            <span className="tabular-nums">{pendingCount > 99 ? "99+" : pendingCount}</span>
            <span className="hidden sm:inline">active</span>
          </button>
        )}
        {cartCount > 0 && (
          <div className="ml-auto flex items-center gap-2">
            <span
              className="bg-primary text-white text-xs font-bold px-2.5 py-0.5 rounded-full animate-badge-pop"
              key={cartCount}
            >
              {cartCount}
            </span>
            <button
              onClick={clearCart}
              className="h-7 w-7 rounded-full bg-destructive/8 hover:bg-destructive/15 flex items-center justify-center text-destructive/60 hover:text-destructive transition-all shrink-0"
              title={t("pos.clearCart")}
              data-testid="button-clear-cart"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        <CartPanel ctl={ctl} />
      </div>
    </div>
  );
}
