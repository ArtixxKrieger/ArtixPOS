import { cn } from "@/lib/utils";

export function AmountCell({
  label,
  value,
  color = "text-foreground",
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="bg-secondary/40 rounded-xl p-2.5 flex flex-col items-center min-w-0">
      <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1 whitespace-nowrap">
        {label}
      </p>
      <p
        className={cn("font-bold tabular-nums text-center w-full min-w-0", color)}
        style={{ fontSize: "clamp(10px, 2.5vw, 13px)", wordBreak: "break-all" }}
      >
        {value}
      </p>
    </div>
  );
}
