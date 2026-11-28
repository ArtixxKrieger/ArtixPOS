import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

export function StatusRow({
  ok,
  warn,
  label,
  value,
  hint,
}: {
  ok?: boolean;
  warn?: boolean;
  label: string;
  value?: string;
  hint?: string;
}) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-border/30 last:border-0">
      <div className="shrink-0">
        {ok ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : warn ? (
          <AlertTriangle className="h-4 w-4 text-amber-500" />
        ) : (
          <XCircle className="h-4 w-4 text-rose-500" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-xs font-medium",
            ok
              ? "text-foreground"
              : warn
                ? "text-amber-700 dark:text-amber-400"
                : "text-rose-600 dark:text-rose-400",
          )}
        >
          {label}
        </p>
        {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
      </div>
      {value && (
        <p
          className="text-xs font-bold tabular-nums text-muted-foreground truncate max-w-[120px]"
          title={value}
        >
          {value}
        </p>
      )}
    </div>
  );
}
