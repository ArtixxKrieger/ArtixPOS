import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ChevronDown, Download } from "lucide-react";
import { type Preset } from "../types";
import { exportCSV, exportExcel, exportPDF } from "../utils";
import type { AnalyticsController } from "../hooks/use-analytics-controller";

export function AnalyticsHeader({ ctl }: { ctl: AnalyticsController }) {
  const {
    settings,
    currency,
    preset,
    setPreset,
    customRange,
    setCustomRange,
    customOpen,
    setCustomOpen,
    currSales,
    rangeLabel,
  } = ctl;

  return (
    <div className="flex flex-col gap-2 sm:items-end">
      {}
      <div className="overflow-x-auto scrollbar-none -mx-0.5 px-0.5 pb-0.5">
        <div className="flex bg-secondary/60 dark:bg-white/5 rounded-2xl p-1 gap-1 border border-border/30 w-max">
          {(["today", "yesterday", "7d", "30d"] as Preset[]).map((p) => (
            <button
              key={p}
              onClick={() => setPreset(p)}
              data-testid={`btn-preset-${p}`}
              className={cn(
                "px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all duration-200 whitespace-nowrap",
                preset === p
                  ? "bg-primary text-white shadow-md shadow-primary/25"
                  : "text-muted-foreground dark:text-white/50 hover:text-foreground dark:hover:text-white/80",
              )}
            >
              {p === "today"
                ? "Today"
                : p === "yesterday"
                  ? "Yesterday"
                  : p === "7d"
                    ? "7 Days"
                    : "30 Days"}
            </button>
          ))}

          <Popover open={customOpen} onOpenChange={setCustomOpen}>
            <PopoverTrigger asChild>
              <button
                onClick={() => setPreset("custom")}
                data-testid="btn-preset-custom"
                className={cn(
                  "px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all duration-200 flex items-center gap-1 whitespace-nowrap",
                  preset === "custom"
                    ? "bg-primary text-white shadow-md shadow-primary/25"
                    : "text-muted-foreground dark:text-white/50 hover:text-foreground dark:hover:text-white/80",
                )}
              >
                {preset === "custom" && customRange?.from
                  ? `${format(customRange.from, "M/d")}${customRange.to ? `–${format(customRange.to, "M/d")}` : ""}`
                  : "Custom"}
                <ChevronDown className="h-2.5 w-2.5 opacity-60" />
              </button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto p-0 rounded-2xl border-none shadow-2xl"
              align="start"
              sideOffset={6}
            >
              <Calendar
                mode="range"
                selected={customRange}
                onSelect={(r) => {
                  setCustomRange(r);
                  if (r?.from && r?.to) {
                    setPreset("custom");
                    setCustomOpen(false);
                  }
                }}
                numberOfMonths={1}
                className="rounded-2xl"
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {}
      <div className="flex items-center bg-secondary/60 dark:bg-secondary/40 rounded-xl border border-border/30 overflow-hidden self-start sm:self-auto">
        {[
          {
            label: "CSV",
            fn: () => exportCSV(currSales, currency, rangeLabel),
            testId: "button-export-csv",
          },
          {
            label: "Excel",
            fn: () => exportExcel(currSales, rangeLabel, settings?.storeName || "Store"),
            testId: "button-export-excel",
          },
          {
            label: "PDF",
            fn: () => exportPDF(currSales, currency, rangeLabel, settings?.storeName || "Store"),
            testId: "button-export-pdf",
          },
        ].map((btn, i) => (
          <button
            key={btn.label}
            onClick={btn.fn}
            data-testid={btn.testId}
            className={cn(
              "h-9 px-3 flex items-center gap-1 text-[11px] font-semibold text-muted-foreground dark:text-white/55 hover:text-foreground dark:hover:text-white hover:bg-secondary transition-all",
              i > 0 && "border-l border-border/30",
            )}
          >
            {i === 0 && <Download className="h-3 w-3" />}
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
