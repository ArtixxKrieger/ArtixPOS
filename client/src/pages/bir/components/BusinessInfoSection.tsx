import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ShieldCheck, AlertTriangle, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { SectionTitle } from "./SectionTitle";
import { StatusRow } from "./StatusRow";
import type { BirController } from "../hooks/use-bir-controller";

export function BusinessInfoSection({ ctl }: { ctl: BirController }) {
  const {
    tin,
    ptuNumber,
    accreditationNumber,
    machineSerialNumber,
    vatRegistered,
    accreditationExpiry,
  } = ctl;

  return (
    <div className="glass-card rounded-2xl p-4">
      <SectionTitle
        icon={ShieldCheck}
        label="Registration Status"
        sub="Required BIR fields for receipts and reports"
      />

      {accreditationExpiry && accreditationExpiry.daysLeft <= 90 && (
        <div
          className={cn(
            "flex items-start gap-2 p-3 rounded-xl mb-3 border",
            accreditationExpiry.daysLeft <= 0
              ? "bg-rose-500/8 border-rose-500/20"
              : "bg-amber-500/8 border-amber-500/20",
          )}
        >
          <AlertTriangle
            className={cn(
              "h-4 w-4 shrink-0 mt-0.5",
              accreditationExpiry.daysLeft <= 0 ? "text-rose-500" : "text-amber-500",
            )}
          />
          <div>
            <p
              className={cn(
                "text-xs font-bold",
                accreditationExpiry.daysLeft <= 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-amber-700 dark:text-amber-400",
              )}
            >
              {accreditationExpiry.daysLeft <= 0
                ? "BIR Accreditation EXPIRED"
                : `Accreditation expiring in ${accreditationExpiry.daysLeft} days`}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Expires: {format(accreditationExpiry.expiry, "MMMM d, yyyy")} — Renew with your BIR
              RDO immediately
            </p>
          </div>
        </div>
      )}

      <div className="bg-secondary/30 rounded-xl px-3">
        <StatusRow
          ok={!!tin}
          label="VAT Registration TIN"
          value={tin || undefined}
          hint={!tin ? "Required on all official receipts" : undefined}
        />
        <StatusRow
          ok={!!ptuNumber}
          label="Permit to Use (PTU) No."
          value={ptuNumber || undefined}
          hint={!ptuNumber ? "BIR authorization to use this POS machine" : undefined}
        />
        <StatusRow
          ok={!!accreditationNumber}
          label="Accreditation No."
          value={accreditationNumber || undefined}
          warn={
            !!(
              accreditationExpiry &&
              accreditationExpiry.daysLeft > 0 &&
              accreditationExpiry.daysLeft <= 90
            )
          }
          hint={
            !accreditationNumber
              ? "BIR accreditation certificate number"
              : accreditationExpiry && accreditationExpiry.daysLeft <= 90
                ? `Expires ${format(accreditationExpiry.expiry, "MMM d, yyyy")}`
                : undefined
          }
        />
        <StatusRow
          ok={!!machineSerialNumber}
          label="Machine Serial No."
          value={machineSerialNumber || undefined}
          hint={!machineSerialNumber ? "POS machine hardware serial number" : undefined}
        />
        <StatusRow
          ok={vatRegistered}
          label="VAT Registered"
          hint={
            !vatRegistered
              ? "Enable to show BIR VAT breakdown on receipts"
              : "VAT breakdown appears on all receipts"
          }
        />
      </div>

      <div className="mt-3">
        <Link href="/print-settings">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl text-xs gap-1.5"
            data-testid="button-go-bir-settings"
          >
            <ExternalLink className="h-3 w-3" /> Update BIR Settings
          </Button>
        </Link>
      </div>
    </div>
  );
}
