export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  iconText,
  color = "text-primary",
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: any;
  iconText?: string;
  color?: string;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 flex items-start gap-3">
      <div
        className={`p-2 rounded-lg bg-muted ${color} flex items-center justify-center min-w-[32px] min-h-[32px]`}
      >
        {Icon ? (
          <Icon className="h-4 w-4" />
        ) : (
          <span className="text-xs font-bold leading-none">{iconText}</span>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold leading-tight">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}
