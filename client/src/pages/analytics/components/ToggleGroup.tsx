import { cn } from "@/lib/utils";

export function ToggleGroup<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="flex bg-secondary/60 dark:bg-white/5 rounded-xl p-0.5 gap-0.5 border border-border/30">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "px-2.5 py-1 rounded-[10px] text-[10px] font-semibold transition-all duration-200",
            value === opt.value
              ? "bg-card dark:bg-white/10 text-foreground shadow-sm"
              : "text-muted-foreground dark:text-white/45 hover:text-foreground dark:hover:text-white/80",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
