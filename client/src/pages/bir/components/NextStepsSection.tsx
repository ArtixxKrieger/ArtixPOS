import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { TrendingUp, CheckCircle2 } from "lucide-react";
import { SectionTitle } from "./SectionTitle";
import type { BirController } from "../hooks/use-bir-controller";

export function NextStepsSection({ ctl }: { ctl: BirController }) {
  const { ptuNumber, accreditationExpiry } = ctl;

  return (
    <div className="glass-card rounded-2xl p-4">
      <SectionTitle
        icon={TrendingUp}
        label="BIR Filing Checklist"
        sub="Steps for monthly and quarterly VAT compliance"
      />
      <div className="space-y-2">
        {[
          {
            label: "File VAT Return (BIR Form 2550M)",
            hint: "Due: 20th of following month — use Output VAT figures above",
            done: false,
          },
          {
            label: "Submit Quarterly VAT Return (2550Q)",
            hint: "Due: 25th of month following the quarter",
            done: false,
          },
          {
            label: "Register CAS with BIR (Form 1900)",
            hint: "One-time registration — required to legally use this POS system",
            done: !!ptuNumber,
          },
          {
            label: "Renew Accreditation (every 5 years)",
            hint: accreditationExpiry
              ? `Current expiry: ${format(accreditationExpiry.expiry, "MMM d, yyyy")}`
              : "Set your accreditation date in BIR Settings",
            done: !!(accreditationExpiry && accreditationExpiry.daysLeft > 90),
          },
          {
            label: "Keep printed Z-Reports on file",
            hint: "BIR requires 10 years of Z-Report records",
            done: false,
          },
        ].map((item, i) => (
          <div
            key={i}
            className={cn(
              "flex items-start gap-2.5 px-3 py-2.5 rounded-xl border",
              item.done
                ? "bg-emerald-500/5 border-emerald-500/15"
                : "bg-secondary/30 border-border/30",
            )}
          >
            {item.done ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 shrink-0 mt-0.5" />
            )}
            <div>
              <p
                className={cn(
                  "text-xs font-semibold",
                  item.done ? "text-emerald-700 dark:text-emerald-400" : "",
                )}
              >
                {item.label}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{item.hint}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
