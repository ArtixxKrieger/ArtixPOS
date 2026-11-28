import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { XCircle, AlertTriangle, Printer } from "lucide-react";
import type { BirController } from "../hooks/use-bir-controller";

export function Form2550MSection({ ctl }: { ctl: BirController }) {
  const {
    currency,
    tin,
    ptuNumber,
    accreditationNumber,
    machineSerialNumber,
    storeName,
    taxRate,
    show2550M,
    setShow2550M,
    inputTax,
    setInputTax,
    monthlySummary,
    print2550M,
  } = ctl;

  return (
    show2550M &&
    monthlySummary && (
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm px-4 pb-4 sm:pb-0"
        onClick={() => setShow2550M(false)}
      >
        <div
          className="bg-background rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 bg-background/95 backdrop-blur border-b border-border/30 px-5 py-4 flex items-center justify-between rounded-t-3xl z-10">
            <div>
              <p className="font-bold text-sm">BIR Form 2550M — Pre-Fill Worksheet</p>
              <p className="text-[11px] text-muted-foreground">
                {format(new Date(monthlySummary.month + "-01"), "MMMM yyyy")} ·{" "}
                {monthlySummary.totalTransactions} transactions
              </p>
            </div>
            <button
              onClick={() => setShow2550M(false)}
              className="h-8 w-8 rounded-full bg-secondary/60 flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex items-start gap-2.5 bg-amber-500/8 border border-amber-500/20 rounded-xl px-3 py-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-amber-700 dark:text-amber-400 leading-relaxed">
                This is a reference worksheet only — not an official BIR filing. Use eFPS or
                eBIRForms to submit. Consult your accountant before filing.
              </p>
            </div>

            {}
            <div className="bg-secondary/30 rounded-xl px-3 py-2.5 space-y-1.5">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                Taxpayer Information
              </p>
              {[
                { label: "Registered Name", value: storeName },
                { label: "TIN", value: tin || "⚠ Not set — update in BIR Settings" },
                {
                  label: "Return Period",
                  value: format(new Date(monthlySummary.month + "-01"), "MMMM yyyy"),
                },
                {
                  label: "Filing Due",
                  value: (() => {
                    const [yr, mo] = monthlySummary.month.split("-");
                    return format(new Date(parseInt(yr), parseInt(mo) - 1 + 1, 20), "MMMM d, yyyy");
                  })(),
                },
                ...(ptuNumber ? [{ label: "PTU No.", value: ptuNumber }] : []),
                ...(accreditationNumber
                  ? [{ label: "Accreditation No.", value: accreditationNumber }]
                  : []),
                ...(machineSerialNumber
                  ? [{ label: "Machine S/N", value: machineSerialNumber }]
                  : []),
              ].map((r) => (
                <div key={r.label} className="flex items-start justify-between gap-3">
                  <p className="text-[10px] text-muted-foreground shrink-0">{r.label}</p>
                  <p className="text-[10px] font-semibold text-right">{r.value}</p>
                </div>
              ))}
            </div>

            {}
            <div>
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Part I — Output Tax (Sales)
              </p>
              <div className="space-y-1">
                {[
                  {
                    line: "10",
                    label: "Total Sales / Receipts (incl. VAT)",
                    value: monthlySummary.grossSales,
                    bold: true,
                  },
                  { line: "11", label: "Sales to Government (5% withholding)", value: 0 },
                  { line: "12", label: "Zero-Rated Sales", value: monthlySummary.zeroRatedSales },
                  {
                    line: "13",
                    label: "Net VATable Sales / Receipts",
                    value: monthlySummary.vatableSales,
                    bold: true,
                    shade: true,
                  },
                  {
                    line: "13A",
                    label: `Output Tax Due (${taxRate}% of Line 13)`,
                    value: monthlySummary.outputVat,
                    bold: true,
                    primary: true,
                  },
                  {
                    line: "14",
                    label: "VAT-Exempt Sales / Receipts",
                    value: monthlySummary.vatExemptSales,
                  },
                ].map((r) => (
                  <div
                    key={r.line}
                    className={cn(
                      "flex items-center gap-2 px-2.5 py-1.5 rounded-lg",
                      r.primary
                        ? "bg-primary/8 border border-primary/20"
                        : r.shade
                          ? "bg-secondary/50"
                          : "bg-secondary/20",
                    )}
                  >
                    <span className="text-[9px] text-muted-foreground font-mono w-7 shrink-0">
                      {r.line}
                    </span>
                    <span className={cn("text-[10px] flex-1", r.bold ? "font-semibold" : "")}>
                      {r.label}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-bold tabular-nums",
                        r.primary ? "text-primary" : "",
                      )}
                    >
                      {formatCurrency(r.value, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {}
            {monthlySummary.scPwdCount > 0 && (
              <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl px-3 py-2">
                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                  SC/PWD Discounts (Adjustments)
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] text-amber-700 dark:text-amber-400">
                    {monthlySummary.scPwdCount} transaction
                    {monthlySummary.scPwdCount !== 1 ? "s" : ""}
                  </p>
                  <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    {formatCurrency(monthlySummary.scPwdDiscount, currency)}
                  </p>
                </div>
              </div>
            )}

            {}
            <div>
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Part II — Input Tax (Your Purchases)
              </p>
              <div className="bg-secondary/30 rounded-xl px-3 py-3 space-y-2">
                <p className="text-[10px] text-muted-foreground">
                  Enter your total allowable input tax from purchase invoices, importation, and
                  prior period credits. Your accountant can help verify this figure.
                </p>
                <div className="flex items-center gap-2">
                  <label className="text-[10px] font-semibold shrink-0 w-28">
                    Line 24 — Total Input Tax
                  </label>
                  <div className="relative flex-1">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      {currency}
                    </span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={inputTax}
                      onChange={(e) => setInputTax(e.target.value)}
                      className="pl-6 h-8 text-xs rounded-lg"
                      placeholder="0.00"
                      data-testid="input-2550m-input-tax"
                    />
                  </div>
                </div>
              </div>
            </div>

            {}
            {(() => {
              const itAmt = Math.max(0, parseFloat(inputTax) || 0);
              const vatPayable = Math.max(0, monthlySummary.outputVat - itAmt);
              const excessInput = Math.max(0, itAmt - monthlySummary.outputVat);
              return (
                <div>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                    Part III — VAT Payable
                  </p>
                  <div className="space-y-1 mb-2">
                    {[
                      { line: "13A", label: "Output Tax Due", value: monthlySummary.outputVat },
                      { line: "24", label: "Less: Allowable Input Tax", value: itAmt },
                    ].map((r) => (
                      <div
                        key={r.line}
                        className="flex items-center gap-2 px-2.5 py-1.5 bg-secondary/20 rounded-lg"
                      >
                        <span className="text-[9px] text-muted-foreground font-mono w-7 shrink-0">
                          {r.line}
                        </span>
                        <span className="text-[10px] flex-1">{r.label}</span>
                        <span className="text-[10px] font-bold tabular-nums">
                          {formatCurrency(r.value, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                  {vatPayable > 0 && (
                    <div className="bg-rose-500/8 border-2 border-rose-500/30 rounded-xl px-3 py-3 flex items-center justify-between mb-2">
                      <div>
                        <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
                          Line 25 — VAT PAYABLE
                        </p>
                        <p className="text-[9px] text-muted-foreground">
                          Due by{" "}
                          {(() => {
                            const [yr, mo] = monthlySummary.month.split("-");
                            return format(
                              new Date(parseInt(yr), parseInt(mo) - 1 + 1, 20),
                              "MMM d, yyyy",
                            );
                          })()}
                        </p>
                      </div>
                      <p className="text-xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
                        {formatCurrency(vatPayable, currency)}
                      </p>
                    </div>
                  )}
                  {excessInput > 0 && (
                    <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-xl px-3 py-3 flex items-center justify-between mb-2">
                      <div>
                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          Excess Input Tax
                        </p>
                        <p className="text-[9px] text-muted-foreground">
                          Carry forward to next period
                        </p>
                      </div>
                      <p className="text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(excessInput, currency)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}

            <Button
              className="w-full rounded-xl text-xs gap-1.5 font-bold bg-primary h-10"
              onClick={() => print2550M(Math.max(0, parseFloat(inputTax) || 0))}
              data-testid="button-print-2550m"
            >
              <Printer className="h-3.5 w-3.5" /> Print 2550M Worksheet (A4)
            </Button>
          </div>
        </div>
      </div>
    )
  );
}
