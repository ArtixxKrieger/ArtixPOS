import { Package } from "lucide-react";

export function KpiCard({
  icon: Icon,
  label,
  value,
  color,
  urgent,
}: {
  icon: typeof Package;
  label: string;
  value: string;
  color: string;
  urgent?: boolean;
}) {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    red: "bg-red-500/10 text-red-600 dark:text-red-400",
    orange: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  };
  return (
    <div
      className={[
        "glass-card rounded-2xl p-3 sm:p-4 space-y-2",
        urgent ? "ring-1 ring-inset ring-amber-500/20" : "",
      ].join(" ")}
    >
      <div
        className={[
          "w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0",
          colorMap[color],
        ].join(" ")}
      >
        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </div>
      <p className="text-xl sm:text-2xl font-bold tabular-nums leading-none">{value}</p>
      <p className="text-[11px] sm:text-xs text-muted-foreground leading-tight">{label}</p>
    </div>
  );
}
