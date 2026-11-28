import { FileText } from "lucide-react";
import { SectionTitle } from "./SectionTitle";
export function PeriodSelectorSection() {
  return (
    <div className="glass-card rounded-2xl p-4">
      <SectionTitle
        icon={FileText}
        label="CAS Registration"
        sub="Computerized Accounting System — one-time BIR filing"
      />
      <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-3 space-y-2">
        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
          Action Required — Complete Offline with BIR
        </p>
        <div className="space-y-1 text-[11px] text-muted-foreground">
          <p>
            • File <strong>BIR Form 1900</strong> (Application for Authority to Use Computerized
            Accounting System) with your RDO
          </p>
          <p>• Submit printout of this system's receipt format and Z-Report samples</p>
          <p>
            • Obtain your <strong>Permit to Use (PTU)</strong> — enter it above once approved
          </p>
          <p>• BIR may conduct an on-site inspection before issuing PTU</p>
        </div>
      </div>
    </div>
  );
}
