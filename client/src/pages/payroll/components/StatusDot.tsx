export function StatusDot({ status, t }: { status: string; t: any }) {
  const cfg = {
    draft: {
      dot: "bg-slate-400",
      text: "text-slate-500 dark:text-slate-400",
      label: t("payroll.periods.statusDraft"),
    },
    finalized: {
      dot: "bg-amber-400",
      text: "text-amber-600 dark:text-amber-400",
      label: t("payroll.periods.statusFinalized"),
    },
    paid: {
      dot: "bg-emerald-500",
      text: "text-emerald-600 dark:text-emerald-400",
      label: t("payroll.periods.statusPaid"),
    },
  }[status] ?? { dot: "bg-slate-400", text: "text-slate-500", label: status };
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${cfg.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
