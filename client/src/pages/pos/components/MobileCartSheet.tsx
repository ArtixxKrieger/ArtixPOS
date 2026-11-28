import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ShoppingCart } from "lucide-react";
import { CartPanel } from "./CartPanel";
import type { PosController } from "../hooks/use-pos-controller";

export function MobileCartSheet({ ctl }: { ctl: PosController }) {
  const { cartLabel, cartCount, cartOpen, setCartOpen } = ctl;

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="bottom"
        className="h-[92dvh] border-t-0 p-0 flex flex-col rounded-t-[2rem] overflow-hidden"
        data-testid="sheet-cart"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/20" />
        </div>
        <SheetHeader className="px-4 pb-2 pt-1 border-b border-border/40 shrink-0">
          <SheetTitle className="text-base font-black flex items-center gap-2">
            <ShoppingCart className="text-primary h-4 w-4" /> {cartLabel}
            {cartCount > 0 && (
              <span className="ml-auto bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {cartCount}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 min-h-0 px-4 pt-2 pb-3 flex flex-col overflow-hidden">
          <CartPanel ctl={ctl} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
