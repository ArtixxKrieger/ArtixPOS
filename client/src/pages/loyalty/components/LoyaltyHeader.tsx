import { Sparkles } from "lucide-react";

export function LoyaltyHeader() {
  return (
    <div className="flex items-center gap-3 pb-1">
      <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
        <Sparkles className="h-4 w-4 text-primary" />
      </div>
      <div>
        <h1 className="text-lg font-black leading-tight">Loyalty Program</h1>
        <p className="text-xs text-muted-foreground">Points · Tiers · Rewards · Stamps</p>
      </div>
    </div>
  );
}
