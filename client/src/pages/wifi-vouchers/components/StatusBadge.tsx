export function StatusBadge({ status }: { status: string }) {
  if (status === "active")
    return (
      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        Active
      </span>
    );
  if (status === "expired")
    return (
      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
        Expired
      </span>
    );
  return (
    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
      Unused
    </span>
  );
}
