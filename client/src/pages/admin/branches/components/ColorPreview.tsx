import { ShoppingCart, TrendingUp } from "lucide-react";
import { alphaHex, contrastColor } from "../color-utils";

export function ColorPreview({ color, name }: { color: string; name: string }) {
  const displayColor = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#8b5cf6";
  const fg = contrastColor(displayColor);
  const bg12 = alphaHex(displayColor, 0.12);
  const bg20 = alphaHex(displayColor, 0.2);
  const branchLabel = name || "Branch Name";

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{ borderColor: alphaHex(displayColor, 0.3) }}
      data-testid="color-preview-panel"
    >
      {}
      <div className="flex items-center gap-3 px-4 py-3" style={{ backgroundColor: displayColor }}>
        <div
          className="h-8 w-8 rounded-xl flex items-center justify-center text-sm font-black"
          style={{ backgroundColor: "rgba(255,255,255,0.22)", color: fg }}
        >
          {branchLabel.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate" style={{ color: fg }}>
            {branchLabel}
          </p>
          <p className="text-[10px] opacity-75" style={{ color: fg }}>
            Live preview
          </p>
        </div>
        {}
        <span
          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: "rgba(255,255,255,0.22)", color: fg }}
        >
          Active
        </span>
      </div>

      {}
      <div className="px-4 py-3 space-y-3" style={{ backgroundColor: bg12 }}>
        {}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-bold shadow-sm transition-opacity"
            style={{ backgroundColor: displayColor, color: fg }}
          >
            <ShoppingCart className="h-3 w-3" />
            New Sale
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-bold border"
            style={{
              borderColor: alphaHex(displayColor, 0.5),
              color: displayColor,
              backgroundColor: bg20,
            }}
          >
            <TrendingUp className="h-3 w-3" />
            Analytics
          </button>
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: bg20, color: displayColor }}
          >
            Open Now
          </span>
        </div>

        {}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Today", value: "$0.00" },
            { label: "Orders", value: "0" },
            { label: "Staff", value: "0" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl p-2 text-center space-y-0.5"
              style={{
                backgroundColor: "rgba(255,255,255,0.08)",
                border: `1px solid ${alphaHex(displayColor, 0.18)}`,
              }}
            >
              <p className="text-xs font-black" style={{ color: displayColor }}>
                {s.value}
              </p>
              <p className="text-[9px] text-muted-foreground font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        {}
        <div
          className="flex items-center gap-2 rounded-xl px-2.5 py-1.5"
          style={{ backgroundColor: bg20 }}
        >
          <div className="h-3.5 w-3.5 rounded" style={{ backgroundColor: displayColor }} />
          <span className="text-[10px] font-semibold" style={{ color: displayColor }}>
            Sidebar & nav use this color
          </span>
        </div>
      </div>
    </div>
  );
}
