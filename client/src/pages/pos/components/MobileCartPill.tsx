import { createPortal } from "react-dom";
import { formatCurrency } from "@/lib/format";
import { ShoppingCart, ChevronRight } from "lucide-react";
import { useFullscreen } from "@/hooks/use-fullscreen";
import type { PosController } from "../hooks/use-pos-controller";

export function MobileCartPill({ ctl }: { ctl: PosController }) {
  const { t, cart, cartCount, setCartOpen, pillBouncing, setPillBouncing, currency, total } = ctl;
  // 63px clears the bottom nav; with the nav hidden there is nothing to clear.
  const { isImmersiveMode } = useFullscreen();

  if (cart.length === 0) return null;

  // Portaled to body: `.page-enter` sets `contain: layout`, which makes it the
  // containing block for fixed children and pins this bar mid-screen on phones.
  return createPortal(
    <div
      className="md:hidden fixed left-3 right-3 z-40 pointer-events-none"
      style={{
        bottom: isImmersiveMode
          ? "calc(max(env(safe-area-inset-bottom, 0px), 6px) + 8px)"
          : "calc(max(env(safe-area-inset-bottom, 0px), 6px) + 63px)",
      }}
    >
      <button
        data-testid="button-open-cart"
        onClick={() => setCartOpen(true)}
        onAnimationEnd={() => setPillBouncing(false)}
        className={`w-full pointer-events-auto glass-cart-bar rounded-2xl px-4 py-3 flex items-center gap-3 active:scale-[0.98] transition-all${pillBouncing ? " animate-cart-pill-bounce" : ""}`}
      >
        <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-md shadow-primary/30 relative">
          <ShoppingCart className="h-4 w-4 text-white" />
          <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] font-black w-[16px] h-[16px] rounded-full flex items-center justify-center border-2 border-background">
            {cartCount > 9 ? "9+" : cartCount}
          </span>
        </div>
        <div className="flex-1 text-left">
          <p className="text-xs font-semibold text-muted-foreground leading-none mb-0.5">
            {cartCount} {cartCount !== 1 ? t("pos.items") : t("pos.item")}
          </p>
          <p className="text-sm font-black tabular-nums">{formatCurrency(total, currency)}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-sm font-bold text-primary">{t("pos.review")}</span>
          <ChevronRight className="h-4 w-4 text-primary" />
        </div>
      </button>
    </div>,
    document.body,
  );
}
