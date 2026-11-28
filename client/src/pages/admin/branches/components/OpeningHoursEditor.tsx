import { Switch } from "@/components/ui/switch";
import { DAYS } from "../constants";

export function OpeningHoursEditor({
  value,
  onChange,
}: {
  value: Record<string, { open: string; close: string; closed: boolean }>;
  onChange: (v: Record<string, { open: string; close: string; closed: boolean }>) => void;
}) {
  function update(key: string, field: "open" | "close" | "closed", val: string | boolean) {
    onChange({ ...value, [key]: { ...value[key], [field]: val } });
  }

  function copyMonToAll() {
    const mon = value["mon"];
    if (!mon) return;
    const updated = { ...value };
    DAYS.forEach(({ key }) => {
      if (key !== "mon") updated[key] = { ...mon };
    });
    onChange(updated);
  }

  return (
    <div className="space-y-2">
      {DAYS.map(({ key, label }) => {
        const day = value[key] ?? { open: "09:00", close: "18:00", closed: false };
        return (
          <div key={key} className="flex items-center gap-2 rounded-xl bg-secondary/30 px-3 py-2">
            <span className="w-8 text-xs font-bold text-muted-foreground">{label}</span>
            <Switch
              data-testid={`switch-hours-${key}`}
              checked={!day.closed}
              onCheckedChange={(v) => update(key, "closed", !v)}
              className="scale-75"
            />
            {!day.closed ? (
              <>
                <input
                  data-testid={`input-hours-open-${key}`}
                  type="time"
                  value={day.open}
                  onChange={(e) => update(key, "open", e.target.value)}
                  className="flex-1 bg-background border border-border/40 rounded-lg px-2 py-1 text-xs"
                />
                <span className="text-xs text-muted-foreground">–</span>
                <input
                  data-testid={`input-hours-close-${key}`}
                  type="time"
                  value={day.close}
                  onChange={(e) => update(key, "close", e.target.value)}
                  className="flex-1 bg-background border border-border/40 rounded-lg px-2 py-1 text-xs"
                />
              </>
            ) : (
              <span className="flex-1 text-xs text-muted-foreground italic">Closed</span>
            )}
          </div>
        );
      })}
      <button
        type="button"
        onClick={copyMonToAll}
        className="text-[11px] text-primary font-semibold hover:underline"
      >
        Copy Mon hours to all days
      </button>
    </div>
  );
}
