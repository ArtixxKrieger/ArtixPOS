import { useSettings } from "@/hooks/use-settings";
import { parseNumeric } from "@/lib/format";
import { nativeFetch, getNativeToken } from "@/lib/queryClient";
import { type Shift } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { format, startOfMonth, subMonths, addYears, differenceInDays } from "date-fns";
import { useState, useMemo } from "react";
import { DISCOUNT_LABEL, PAYMENT_LABEL } from "../constants";
import { type MonthlySummary, type XReportData, type ZReportData } from "../types";

export function useBirController() {
  const { data: settings } = useSettings();

  const currency = (settings as any)?.currency || "₱";

  const tin = (settings as any)?.tin || "";

  const ptuNumber = (settings as any)?.ptuNumber || "";

  const accreditationNumber = (settings as any)?.accreditationNumber || "";

  const accreditationDate = (settings as any)?.accreditationDate || "";

  const machineSerialNumber = (settings as any)?.machineSerialNumber || "";

  const vatRegistered = !!(settings as any)?.vatRegistered;

  const storeName = (settings as any)?.storeName || "Store";

  const taxRate = parseNumeric((settings as any)?.taxRate || 0);

  const [selectedMonth, setSelectedMonth] = useState(() =>
    format(startOfMonth(new Date()), "yyyy-MM"),
  );

  const [zReportShiftId, setZReportShiftId] = useState<number | null>(null);

  const [orGapExpanded, setOrGapExpanded] = useState(false);

  const [show2550M, setShow2550M] = useState(false);

  const [inputTax, setInputTax] = useState("0");

  const { data: shifts = [] } = useQuery<Shift[]>({ queryKey: ["/api/shifts"] });

  const closedShifts = useMemo(
    () => (shifts as Shift[]).filter((s: Shift) => s.status === "closed").slice(0, 10),
    [shifts],
  );

  const { data: zReport, isLoading: zReportLoading } = useQuery<ZReportData>({
    queryKey: ["/api/shifts", zReportShiftId, "z-report"],
    enabled: !!zReportShiftId,
    queryFn: () => nativeFetch(`/api/shifts/${zReportShiftId}/z-report`).then((r) => r.json()),
  });

  const {
    data: orGapData,
    isLoading: _orGapLoading,
    refetch: refetchOrGaps,
  } = useQuery<{
    gaps: { from: number; to: number; count: number }[];
    totalChecked: number;
    gapCount: number;
    orMin?: number;
    orMax?: number;
  }>({
    queryKey: ["/api/bir/or-gaps"],
    enabled: orGapExpanded,
    staleTime: 5 * 60 * 1000,
  });

  const monthOptions = useMemo(() => {
    const opts: { value: string; label: string }[] = [];
    for (let i = 0; i < 13; i++) {
      const d = subMonths(new Date(), i);
      opts.push({ value: format(d, "yyyy-MM"), label: format(d, "MMMM yyyy") });
    }
    return opts;
  }, []);

  const accreditationExpiry = useMemo(() => {
    if (!accreditationDate) return null;
    try {
      const issued = new Date(accreditationDate);
      const expiry = addYears(issued, 5);
      const daysLeft = differenceInDays(expiry, new Date());
      return { expiry, daysLeft };
    } catch {
      return null;
    }
  }, [accreditationDate]);

  const {
    data: xReport,
    isLoading: xLoading,
    refetch: refetchX,
  } = useQuery<XReportData>({
    queryKey: ["/api/bir/x-report"],
    refetchInterval: 60000,
  });

  const { data: monthlySummary, isLoading: monthlyLoading } = useQuery<MonthlySummary>({
    queryKey: ["/api/bir/summary", selectedMonth],
    queryFn: () => nativeFetch(`/api/bir/summary?month=${selectedMonth}`).then((r) => r.json()),
  });

  const complianceScore = [
    !!tin,
    !!ptuNumber,
    !!accreditationNumber,
    !!machineSerialNumber,
    vatRegistered,
  ].filter(Boolean).length;

  const complianceTotal = 5;

  function downloadEjournal() {
    const url = `/api/bir/ejournal?month=${selectedMonth}`;
    nativeFetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("Download failed");
        return r.blob();
      })
      .then((blob) => {
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = objUrl;
        a.download = `EJournal-${selectedMonth}.txt`;
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(objUrl);
        document.body.removeChild(a);
      })
      .catch(() => undefined);
  }

  function downloadEsales() {
    const token = getNativeToken() || "";
    const url = `/api/bir/esales-export?month=${selectedMonth}`;
    const a = document.createElement("a");
    a.href = url;
    if (token) a.href = url + `&_token=${encodeURIComponent(token)}`;
    a.download = `BIR-eSales-${selectedMonth}.csv`;
    document.body.appendChild(a);
    nativeFetch(url)
      .then((r) => r.blob())
      .then((blob) => {
        const objUrl = URL.createObjectURL(blob);
        a.href = objUrl;
        a.click();
        URL.revokeObjectURL(objUrl);
        document.body.removeChild(a);
      })
      .catch(() => undefined);
  }

  function printXReport(d: XReportData) {
    if (!d.shift) return;
    const sh = d.shift;
    const now = new Date();
    const dateStr = format(now, "MMMM d, yyyy");
    const timeStr = format(now, "hh:mm a");
    const openTime = sh.openedAt ? format(new Date(sh.openedAt), "hh:mm a") : "--";
    const pmRows = Object.entries(d.paymentBreakdown || {})
      .map(
        ([pm, v]) =>
          `<div class="row"><span>${PAYMENT_LABEL[pm] || pm} (${v.count})</span><span>${currency}${v.total.toFixed(2)}</span></div>`,
      )
      .join("");
    const discountRows = Object.entries(d.discountBreakdown || {})
      .filter(([, v]) => v.count > 0)
      .map(
        ([dt, v]) =>
          `<div class="row"><span>${DISCOUNT_LABEL[dt] || dt} (${v.count})</span><span>-${currency}${v.discount.toFixed(2)}</span></div>`,
      )
      .join("");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>X-Report ${dateStr}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Courier New', monospace; font-size: 11px; width: 300px; margin: 0 auto; padding: 20px 16px; color: #000; }
        .center { text-align: center; } .bold { font-weight: bold; }
        .line { border-top: 1px dashed #000; margin: 6px 0; } .double { border-top: 3px double #000; margin: 6px 0; }
        .row { display: flex; justify-content: space-between; margin: 2px 0; padding: 0 2px; }
        .title { font-size: 15px; font-weight: bold; margin: 4px 0 2px; }
        .small { font-size: 9px; } .section { margin: 4px 0; font-size: 9px; font-weight: bold; letter-spacing: 0.08em; text-align: center; }
        .highlight { background: #f5f5f5; padding: 3px 4px; margin: 2px 0; }
        @media print { body { padding: 8px; } }
      </style></head><body>
      <div class="center">
        <div class="title">${storeName}</div>
        ${tin ? `<div class="small">TIN: ${tin}</div>` : ""}
        ${ptuNumber ? `<div class="small">PTU No.: ${ptuNumber}</div>` : ""}
        ${accreditationNumber ? `<div class="small">Accreditation No.: ${accreditationNumber}</div>` : ""}
        ${machineSerialNumber ? `<div class="small">Machine S/N: ${machineSerialNumber}</div>` : ""}
      </div>
      <div class="double"></div>
      <div class="center bold" style="font-size:13px">X - R E P O R T</div>
      <div class="center small">Reading Report — Shift NOT closed</div>
      <div class="center small">Printed: ${dateStr} at ${timeStr}</div>
      <div class="center small">Shift opened: ${openTime}</div>
      <div class="line"></div>
      ${d.orFrom ? `<div class="row highlight bold"><span>OR Range</span><span>${d.orFrom} — ${d.orTo}</span></div>` : ""}
      <div class="row"><span>Transactions so far</span><span>${d.totalTransactions}</span></div>
      <div class="line"></div>
      <div class="section">— CURRENT SALES —</div>
      <div class="row bold"><span>Gross Sales (incl. VAT)</span><span>${currency}${d.grossSales.toFixed(2)}</span></div>
      <div class="row"><span>Discounts</span><span>-${currency}${d.totalDiscount.toFixed(2)}</span></div>
      <div class="row"><span>Output VAT</span><span>${currency}${d.vatAmountTotal.toFixed(2)}</span></div>
      <div class="row bold"><span>Net Sales (excl. VAT)</span><span>${currency}${d.netSales.toFixed(2)}</span></div>
      <div class="line"></div>
      <div class="section">— PAYMENT BREAKDOWN —</div>
      ${pmRows || '<div class="center small">No transactions yet</div>'}
      <div class="line"></div>
      <div class="section">— DISCOUNT BREAKDOWN —</div>
      ${discountRows || '<div class="center small">No discounts applied</div>'}
      <div class="line"></div>
      <div class="section">— BIR VAT (RUNNING) —</div>
      <div class="row"><span>VATable Sales</span><span>${currency}${d.vatableSalesTotal.toFixed(2)}</span></div>
      <div class="row"><span>Output VAT (${taxRate}%)</span><span>${currency}${d.vatAmountTotal.toFixed(2)}</span></div>
      <div class="row"><span>VAT-Exempt Sales</span><span>${currency}${d.vatExemptTotal.toFixed(2)}</span></div>
      <div class="row"><span>Zero-Rated Sales</span><span>${currency}${d.zeroRatedTotal.toFixed(2)}</span></div>
      <div class="double"></div>
      <div class="center small">*** X-REPORT — NOT END OF DAY ***</div>
      <div class="center small">Shift is still open. Do NOT close drawer.</div>
      </body></html>`;
    const win = window.open("", "_blank", "width=420,height=680");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 400);
    }
  }

  function printZReport(d: ZReportData) {
    const sh = d.shift;
    const dateStr = format(new Date(sh.openedAt!), "MMMM d, yyyy");
    const openTime = format(new Date(sh.openedAt!), "hh:mm a");
    const closeTime = sh.closedAt ? format(new Date(sh.closedAt), "hh:mm a") : "--";
    const pmRows = Object.entries(d.paymentBreakdown || {})
      .map(
        ([pm, v]) =>
          `<div class="row"><span>${PAYMENT_LABEL[pm] || pm.toUpperCase()} (${v.count})</span><span>${currency}${v.total.toFixed(2)}</span></div>`,
      )
      .join("");
    const discountRowsZ = Object.entries(d.discountBreakdown || {})
      .filter(([, v]) => v.count > 0)
      .map(
        ([dt, v]) =>
          `<div class="row"><span>${DISCOUNT_LABEL[dt] || dt} (${v.count})</span><span>-${currency}${v.discount.toFixed(2)}</span></div>`,
      )
      .join("");
    const topItemRows = (d.topItems || [])
      .slice(0, 5)
      .map(
        (it, i) =>
          `<div class="row"><span>${i + 1}. ${it.name}</span><span>x${it.qty}</span></div>`,
      )
      .join("");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Z-Report — ${dateStr}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Courier New', monospace; font-size: 11px; width: 300px; margin: 0 auto; padding: 20px 16px; color: #000; }
        .center { text-align: center; } .bold { font-weight: bold; }
        .line { border-top: 1px dashed #000; margin: 6px 0; } .double { border-top: 3px double #000; margin: 6px 0; }
        .row { display: flex; justify-content: space-between; margin: 2px 0; padding: 0 2px; }
        .title { font-size: 15px; font-weight: bold; margin: 4px 0 2px; } .small { font-size: 9px; }
        .section { margin: 4px 0; font-size: 9px; font-weight: bold; letter-spacing: 0.08em; text-align: center; }
        .highlight { background: #f5f5f5; padding: 3px 4px; margin: 2px 0; }
        @media print { body { padding: 8px; } }
      </style></head><body>
      <div class="center">
        <div class="title">${storeName}</div>
        ${tin ? `<div class="small">TIN: ${tin}</div>` : ""}
        ${ptuNumber ? `<div class="small">PTU No.: ${ptuNumber}</div>` : ""}
        ${accreditationNumber ? `<div class="small">Accreditation No.: ${accreditationNumber}</div>` : ""}
        ${machineSerialNumber ? `<div class="small">Machine S/N: ${machineSerialNumber}</div>` : ""}
      </div>
      <div class="double"></div>
      <div class="center bold" style="font-size:13px">Z - R E P O R T</div>
      <div class="center small">${dateStr} &nbsp;|&nbsp; ${openTime} &mdash; ${closeTime}</div>
      <div class="line"></div>
      ${d.orFrom ? `<div class="row highlight bold"><span>OR Number Range</span><span>${d.orFrom} &mdash; ${d.orTo}</span></div>` : ""}
      <div class="row"><span>Total Transactions</span><span>${d.totalTransactions}</span></div>
      <div class="line"></div>
      <div class="section">— SALES SUMMARY —</div>
      <div class="row bold"><span>Gross Sales (incl. VAT)</span><span>${currency}${d.grossSales.toFixed(2)}</span></div>
      <div class="row"><span>Total Discount</span><span>-${currency}${d.totalDiscount.toFixed(2)}</span></div>
      <div class="row"><span>Output VAT (${taxRate}%)</span><span>${currency}${d.vatAmountTotal.toFixed(2)}</span></div>
      <div class="row bold"><span>Net Sales (excl. VAT)</span><span>${currency}${d.netSales.toFixed(2)}</span></div>
      <div class="line"></div>
      <div class="section">— PAYMENT BREAKDOWN —</div>
      ${pmRows || '<div class="center small">No transactions</div>'}
      <div class="line"></div>
      <div class="section">— DISCOUNT BREAKDOWN —</div>
      ${discountRowsZ || '<div class="center small">No discounts</div>'}
      <div class="line"></div>
      <div class="section">— BIR VAT BREAKDOWN —</div>
      <div class="row"><span>VATable Sales</span><span>${currency}${d.vatableSalesTotal.toFixed(2)}</span></div>
      <div class="row"><span>Output VAT (${taxRate}%)</span><span>${currency}${d.vatAmountTotal.toFixed(2)}</span></div>
      <div class="row"><span>VAT-Exempt Sales</span><span>${currency}${d.vatExemptTotal.toFixed(2)}</span></div>
      <div class="row"><span>Zero-Rated Sales</span><span>${currency}${d.zeroRatedTotal.toFixed(2)}</span></div>
      ${topItemRows ? `<div class="line"></div><div class="section">— TOP ITEMS —</div>${topItemRows}` : ""}
      <div class="double"></div>
      <div class="section">— GRAND ACCUMULATED TOTAL (GAT) —</div>
      <div class="row"><span>Beginning Accum. Total</span><span>${currency}${d.gatBeginning.toFixed(2)}</span></div>
      <div class="row"><span>Gross Sales This Shift</span><span>${currency}${d.grossSales.toFixed(2)}</span></div>
      <div class="row bold highlight"><span>Ending Accum. Total</span><span>${currency}${d.gatEnding.toFixed(2)}</span></div>
      <div class="double"></div>
      <div class="center small">*** END OF Z-REPORT ***</div>
      <div class="center small">Printed: ${format(new Date(), "MMM d, yyyy h:mm a")}</div>
      </body></html>`;
    const win = window.open("", "_blank", "width=420,height=700");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 400);
    }
  }

  function printVatSummary() {
    if (!monthlySummary) return;
    const d = monthlySummary;
    const monthLabel = format(new Date(d.month + "-01"), "MMMM yyyy");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>VAT Summary ${d.month}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Courier New', monospace; font-size: 11px; width: 340px; margin: 0 auto; padding: 20px 16px; color: #000; }
        .center { text-align: center; } .bold { font-weight: bold; }
        .line { border-top: 1px dashed #000; margin: 6px 0; } .double { border-top: 3px double #000; margin: 6px 0; }
        .row { display: flex; justify-content: space-between; margin: 3px 0; padding: 0 2px; }
        .title { font-size: 14px; font-weight: bold; margin: 4px 0 2px; } .small { font-size: 9px; }
        .section { margin: 4px 0; font-size: 9px; font-weight: bold; letter-spacing: 0.08em; text-align: center; }
        .box { border: 1px solid #000; padding: 4px 6px; margin: 3px 0; }
        @media print { body { padding: 8px; } }
      </style></head><body>
      <div class="center">
        <div class="title">${storeName}</div>
        ${tin ? `<div class="small">TIN: ${tin}</div>` : ""}
        ${ptuNumber ? `<div class="small">PTU No.: ${ptuNumber}</div>` : ""}
        ${accreditationNumber ? `<div class="small">Accreditation No.: ${accreditationNumber}</div>` : ""}
        ${machineSerialNumber ? `<div class="small">Machine S/N: ${machineSerialNumber}</div>` : ""}
      </div>
      <div class="double"></div>
      <div class="center bold" style="font-size:12px">MONTHLY VAT SUMMARY</div>
      <div class="center small">For BIR Form 2550M Reference</div>
      <div class="center small">Period: ${monthLabel}</div>
      <div class="line"></div>
      ${d.orFrom ? `<div class="row bold"><span>OR Range</span><span>${d.orFrom} — ${d.orTo}</span></div>` : ""}
      <div class="row"><span>Total Transactions</span><span>${d.totalTransactions}</span></div>
      <div class="line"></div>
      <div class="section">— OUTPUT TAX (SALES) —</div>
      <div class="row bold"><span>Gross Sales (incl. VAT)</span><span>${currency}${d.grossSales.toFixed(2)}</span></div>
      <div class="row"><span>VATable Sales</span><span>${currency}${d.vatableSales.toFixed(2)}</span></div>
      <div class="row bold"><span>Output VAT (${taxRate}%)</span><span>${currency}${d.outputVat.toFixed(2)}</span></div>
      <div class="row"><span>VAT-Exempt Sales</span><span>${currency}${d.vatExemptSales.toFixed(2)}</span></div>
      <div class="row"><span>Zero-Rated Sales</span><span>${currency}${d.zeroRatedSales.toFixed(2)}</span></div>
      <div class="line"></div>
      <div class="section">— DISCOUNTS —</div>
      <div class="row"><span>Total Discount</span><span>${currency}${d.totalDiscount.toFixed(2)}</span></div>
      <div class="row"><span>SC/PWD Discounts (${d.scPwdCount} txn)</span><span>${currency}${d.scPwdDiscount.toFixed(2)}</span></div>
      <div class="double"></div>
      <div class="center small">This is a system-generated summary only.</div>
      <div class="center small">Consult your accountant for official filings.</div>
      <div class="center small">Printed: ${format(new Date(), "MMM d, yyyy h:mm a")}</div>
      </body></html>`;
    const win = window.open("", "_blank", "width=440,height=700");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 400);
    }
  }

  function print2550M(inputTaxAmt: number) {
    if (!monthlySummary) return;
    const d = monthlySummary;
    const monthLabel = format(new Date(d.month + "-01"), "MMMM yyyy");
    const [yr, mo] = d.month.split("-");
    const dueDateRaw = new Date(parseInt(yr), parseInt(mo) - 1 + 1, 20);
    const dueDate = format(dueDateRaw, "MMMM d, yyyy");
    const vatPayable = Math.max(0, d.outputVat - inputTaxAmt);
    const excessInput = Math.max(0, inputTaxAmt - d.outputVat);

    const row = (line: string, desc: string, val: string | number, bold = false, shade = false) => {
      const formatted = typeof val === "number" ? `${currency}${val.toFixed(2)}` : val;
      return `<tr style="${shade ? "background:#f9f9f9;" : ""}${bold ? "font-weight:bold;" : ""}">
          <td style="padding:4px 8px;border-bottom:1px solid #eee;width:44px;color:#555;font-size:10px;">${line}</td>
          <td style="padding:4px 8px;border-bottom:1px solid #eee;font-size:11px;">${desc}</td>
          <td style="padding:4px 8px;border-bottom:1px solid #eee;text-align:right;font-family:'Courier New',monospace;font-size:11px;white-space:nowrap;">${formatted}</td>
        </tr>`;
    };
    const sectionRow = (title: string) =>
      `<tr><td colspan="3" style="padding:8px 8px 4px;background:#f0f0f0;font-size:9px;font-weight:bold;letter-spacing:0.08em;color:#444;border-bottom:1px solid #ddd;">${title}</td></tr>`;

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
      <title>BIR Form 2550M Worksheet — ${d.month}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Arial, sans-serif; font-size: 11px; color: #000; background: #fff; margin: 0; padding: 24px; }
        h1 { font-size: 16px; font-weight: bold; margin-bottom: 2px; }
        h2 { font-size: 12px; font-weight: normal; color: #444; margin-bottom: 16px; }
        .header-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 24px; margin-bottom: 16px; border: 1px solid #ccc; border-radius: 6px; padding: 12px; background: #fafafa; }
        .header-field { margin-bottom: 8px; }
        .header-field label { font-size: 9px; color: #888; font-weight: bold; letter-spacing: 0.06em; text-transform: uppercase; display: block; margin-bottom: 2px; }
        .header-field span { font-size: 12px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; border: 1px solid #ccc; border-radius: 6px; overflow: hidden; margin-bottom: 12px; }
        .disclaimer { font-size: 9px; color: #666; margin-top: 12px; border-top: 1px dashed #ccc; padding-top: 10px; }
        .payable-box { border: 2px solid #000; border-radius: 6px; padding: 12px 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; }
        .payable-box .label { font-size: 13px; font-weight: bold; }
        .payable-box .amount { font-size: 20px; font-weight: bold; font-family: 'Courier New', monospace; }
        .excess-box { border: 1px solid #999; border-radius: 6px; padding: 10px 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; background: #f9f9f9; }
        @media print { body { padding: 16px; } }
      </style></head><body>
      <div style="text-align:center;margin-bottom:16px;">
        <p style="font-size:9px;color:#666;font-weight:bold;letter-spacing:0.1em;">REPUBLIC OF THE PHILIPPINES — BUREAU OF INTERNAL REVENUE</p>
        <h1>BIR FORM 2550M — MONTHLY VAT RETURN</h1>
        <h2>Pre-Filled Worksheet for ${monthLabel}</h2>
        <p style="font-size:9px;color:#888;">This is a system-generated reference worksheet, not an official BIR form. Consult your accountant before filing.</p>
      </div>
  
      <div class="header-grid">
        <div class="header-field"><label>Taxpayer Registered Name</label><span>${storeName}</span></div>
        <div class="header-field"><label>TIN</label><span>${tin || "NOT SET — update in BIR Settings"}</span></div>
        <div class="header-field"><label>Return Period</label><span>${monthLabel}</span></div>
        <div class="header-field"><label>Filing Due Date</label><span>${dueDate} (20th of following month)</span></div>
        ${ptuNumber ? `<div class="header-field"><label>Permit to Use (PTU) No.</label><span>${ptuNumber}</span></div>` : ""}
        ${accreditationNumber ? `<div class="header-field"><label>Accreditation No.</label><span>${accreditationNumber}</span></div>` : ""}
        ${machineSerialNumber ? `<div class="header-field"><label>Machine Serial No.</label><span>${machineSerialNumber}</span></div>` : ""}
        <div class="header-field"><label>OR Number Range</label><span>${d.orFrom ? `${d.orFrom} — ${d.orTo}` : "N/A"}</span></div>
        <div class="header-field"><label>Total Transactions</label><span>${d.totalTransactions}</span></div>
      </div>
  
      <table>
        ${sectionRow("PART I — OUTPUT TAX (SALES / RECEIPTS)")}
        ${row("10", "Total Sales/Receipts (Gross, including VAT)", d.grossSales, true, true)}
        ${row("11", "Sales to Government (BIR mandated 5% withholding)", 0)}
        ${row("12", "Zero-Rated Sales (export / special economic zone)", d.zeroRatedSales)}
        ${row("13", "Net VATable Sales / Receipts", d.vatableSales, true, true)}
        ${row("13A", `Output Tax Due on Line 13 (${taxRate}%)`, d.outputVat, true, true)}
        ${row("14", "VAT-Exempt Sales / Receipts", d.vatExemptSales)}
        ${row("15", "Total Sales (Line 10 = vatable + exempt + zero-rated)", d.grossSales, false, true)}
        ${sectionRow("DISCOUNTS & ADJUSTMENTS")}
        ${row("", "Total Discounts Given", d.totalDiscount)}
        ${row("", `SC/PWD Discounts (${d.scPwdCount} transaction${d.scPwdCount !== 1 ? "s" : ""})`, d.scPwdDiscount, false, true)}
        ${sectionRow("PART II — INPUT TAX (PURCHASES — enter your actual figures)")}
        ${row("16", "Input Tax from Domestic Purchases of Goods", "(enter on official form)")}
        ${row("17", "Input Tax from Domestic Purchases of Services", "(enter on official form)")}
        ${row("18", "Input Tax from Importation of Goods", "(enter on official form)")}
        ${row("23", "Other Input Tax (prior period excess, etc.)", "(enter on official form)")}
        ${row("24", "Total Allowable Input Tax (entered by user)", `${currency}${inputTaxAmt.toFixed(2)}`, true, true)}
        ${sectionRow("PART III — COMPUTATION OF VAT PAYABLE")}
        ${row("13A", "Output Tax", d.outputVat, false, true)}
        ${row("24", "Less: Allowable Input Tax", inputTaxAmt, false, true)}
      </table>
  
      ${
        vatPayable > 0
          ? `
      <div class="payable-box">
        <div class="label">Line 25 — VAT PAYABLE (Due by ${dueDate})</div>
        <div class="amount">${currency}${vatPayable.toFixed(2)}</div>
      </div>`
          : ""
      }
  
      ${
        excessInput > 0
          ? `
      <div class="excess-box">
        <div class="label">Excess Input Tax (carry forward to next period)</div>
        <div style="font-size:16px;font-weight:bold;font-family:'Courier New',monospace;">${currency}${excessInput.toFixed(2)}</div>
      </div>`
          : ""
      }
  
      <div class="disclaimer">
        <p><strong>IMPORTANT:</strong> This worksheet is pre-filled from your POS sales data for reference only. You must file the official BIR Form 2550M through your BIR eFPS/eBIRForms account or authorized tax software.</p>
        <p style="margin-top:4px;">Generated: ${format(new Date(), "MMMM d, yyyy h:mm a")} | ArtixPOS BIR Compliance Center</p>
        <p style="margin-top:4px;">Filing deadline: <strong>${dueDate}</strong> | Consult your accountant to verify input tax credits before filing.</p>
      </div>
      </body></html>`;
    const win = window.open("", "_blank", "width=860,height=960");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 500);
    }
  }

  return {
    settings,
    currency,
    tin,
    ptuNumber,
    accreditationNumber,
    accreditationDate,
    machineSerialNumber,
    vatRegistered,
    storeName,
    taxRate,
    selectedMonth,
    setSelectedMonth,
    zReportShiftId,
    setZReportShiftId,
    orGapExpanded,
    setOrGapExpanded,
    show2550M,
    setShow2550M,
    inputTax,
    setInputTax,
    shifts,
    closedShifts,
    zReport,
    zReportLoading,
    orGapData,
    _orGapLoading,
    refetchOrGaps,
    monthOptions,
    accreditationExpiry,
    xReport,
    xLoading,
    refetchX,
    monthlySummary,
    monthlyLoading,
    complianceScore,
    complianceTotal,
    downloadEjournal,
    downloadEsales,
    printXReport,
    printZReport,
    printVatSummary,
    print2550M,
  };
}

export type BirController = ReturnType<typeof useBirController>;
