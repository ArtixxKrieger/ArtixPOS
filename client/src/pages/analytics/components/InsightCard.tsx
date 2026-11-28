import { cn } from "@/lib/utils";

export function InsightCard({
  icon: Icon,
  text,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
  color: string;
}) {
  return (
    <div className="flex items-start gap-3 p-3.5 bg-secondary/40 dark:bg-white/[0.04] border border-border/30 rounded-2xl">
      <div
        className={cn("h-7 w-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5", color)}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>
      <p className="text-xs text-foreground/90 dark:text-white/75 leading-relaxed pt-0.5">{text}</p>
    </div>
  );
}
