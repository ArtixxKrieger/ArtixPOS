import { Input } from "@/components/ui/input";
import { Check } from "lucide-react";
import { useState, useEffect } from "react";
import { contrastColor } from "../color-utils";
import { BRANCH_COLORS } from "../constants";

export function ColorPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [hexInput, setHexInput] = useState(value || BRANCH_COLORS[0]);

  useEffect(() => {
    setHexInput(value || BRANCH_COLORS[0]);
  }, [value]);

  function handleHexInput(e: React.ChangeEvent<HTMLInputElement>) {
    let v = e.target.value;
    if (v && !v.startsWith("#")) v = "#" + v;
    setHexInput(v);
    if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v);
  }

  const displayColor = /^#[0-9a-fA-F]{6}$/.test(value) ? value : BRANCH_COLORS[0];
  const fg = contrastColor(displayColor);

  return (
    <div className="space-y-4">
      {}
      <div className="flex items-center gap-3">
        <div
          className="h-14 w-14 rounded-2xl shrink-0 shadow-lg border-2 border-white/20 flex items-center justify-center"
          style={{ backgroundColor: displayColor }}
        >
          <span className="text-lg font-black" style={{ color: fg }}>
            A
          </span>
        </div>
        <div className="flex-1">
          <p className="text-[11px] font-semibold text-muted-foreground mb-1.5">Custom hex code</p>
          <Input
            value={hexInput}
            onChange={handleHexInput}
            placeholder={BRANCH_COLORS[0]}
            className="font-mono text-sm h-9"
            maxLength={7}
            data-testid="input-color-hex"
          />
        </div>
      </div>

      {}
      <div>
        <p className="text-[11px] font-semibold text-muted-foreground mb-2">Presets</p>
        <div className="grid grid-cols-5 gap-2">
          {BRANCH_COLORS.map((c) => {
            const selected = value === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  onChange(c);
                  setHexInput(c);
                }}
                data-testid={`color-swatch-${c.replace("#", "")}`}
                className="h-11 rounded-xl transition-all duration-150 flex items-center justify-center"
                style={{
                  backgroundColor: c,
                  outline: selected ? `3px solid ${c}` : "none",
                  outlineOffset: selected ? "2px" : "0",
                  transform: selected ? "scale(1.08)" : "scale(1)",
                  boxShadow: selected ? `0 4px 14px ${c}66` : "0 1px 4px rgba(0,0,0,0.18)",
                }}
              >
                {selected && <Check className="h-4 w-4 text-white drop-shadow" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
