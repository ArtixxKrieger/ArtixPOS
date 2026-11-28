import { cn } from "@/lib/utils";
import { ShieldCheck } from "lucide-react";
import type { BirController } from "../hooks/use-bir-controller";

export function BirHeader({ ctl }: { ctl: BirController }) {
  const { complianceScore, complianceTotal } = ctl;

  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-lg font-bold">BIR Compliance Center</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Philippine Bureau of Internal Revenue — All compliance tools in one place
        </p>
      </div>
      <div
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0",
          complianceScore === complianceTotal
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
            : complianceScore >= 3
              ? "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400"
              : "bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-400",
        )}
      >
        <ShieldCheck className="h-3.5 w-3.5" />
        {complianceScore}/{complianceTotal} Ready
      </div>
    </div>
  );
}
