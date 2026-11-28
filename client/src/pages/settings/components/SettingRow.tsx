export function SettingRow({
  label,
  hint,
  icon: Icon,
  iconColor,
  children,
}: {
  label: string;
  hint?: string;
  icon?: React.ElementType;
  iconColor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-border/20 last:border-0">
      <div className="flex items-start gap-3 shrink-0 flex-1 min-w-0">
        {Icon && (
          <div
            className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${iconColor ?? "bg-muted/60"}`}
          >
            <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground leading-none">{label}</p>
          {hint && <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{hint}</p>}
        </div>
      </div>
      <div className="min-w-0 shrink-0 max-w-[52%]">{children}</div>
    </div>
  );
}
