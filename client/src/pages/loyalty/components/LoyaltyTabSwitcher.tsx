import type { LoyaltyController } from "../hooks/use-loyalty-controller";

export function LoyaltyTabSwitcher({ ctl }: { ctl: LoyaltyController }) {
  const { tab, setTab, TABS } = ctl;

  return (
    <div className="flex gap-1 bg-muted/40 rounded-2xl p-1">
      {TABS.map((t) => (
        <button
          key={t.key}
          onClick={() => setTab(t.key)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl transition-colors ${tab === t.key ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          <t.icon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.label}</span>
        </button>
      ))}
    </div>
  );
}
