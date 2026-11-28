import { useSettings } from "@/hooks/use-settings";
import { parseNumeric } from "@/lib/format";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { useState, useMemo } from "react";
import { ALL_DENOMS, DISCOUNT_LABEL, PAYMENT_LABEL } from "../constants";
import { useOpenShift, useShifts, useZReport } from "./use-shifts-data";
import { type CashAdj, type DenomMap, type ZReportData } from "../types";
import { denomTotal, emptyDenoms, parseAdjs, parseDenoms } from "../utils";

export function useShiftsController() {
  const { data: shifts = [], isLoading: _isLoading } = useShifts();

  const { data: openShift } = useOpenShift();

  const { data: settings } = useSettings();

  const currency = (settings as any)?.currency || "₱";

  const storeName = (settings as any)?.storeName || "Store";

  const tin = (settings as any)?.tin || "";

  const ptuNumber = (settings as any)?.ptuNumber || "";

  const accreditationNumber = (settings as any)?.accreditationNumber || "";

  const accreditationDate = (settings as any)?.accreditationDate || "";

  const machineSerialNumber = (settings as any)?.machineSerialNumber || "";

  const taxRate = parseNumeric((settings as any)?.taxRate || 0);

  const [showOpen, setShowOpen] = useState(false);

  const [openDenoms, setOpenDenoms] = useState<DenomMap>(emptyDenoms());

  const [useOpenDenoms, setUseOpenDenoms] = useState(true);

  const [openBalanceManual, setOpenBalanceManual] = useState("");

  const [openNotes, setOpenNotes] = useState("");

  const [showClose, setShowClose] = useState(false);

  const [closeDenoms, setCloseDenoms] = useState<DenomMap>(emptyDenoms());

  const [useCloseDenoms, setUseCloseDenoms] = useState(true);

  const [closeBalanceManual, setCloseBalanceManual] = useState("");

  const [closeNotes, setCloseNotes] = useState("");

  const [showAdj, setShowAdj] = useState(false);

  const [adjType, setAdjType] = useState<"in" | "out">("in");

  const [adjAmount, setAdjAmount] = useState("");

  const [adjReason, setAdjReason] = useState("");

  const [selectedMonth, setSelectedMonth] = useState<string>("all");

  const [pageSize, setPageSize] = useState(10);

  const [page, setPage] = useState(1);

  const [zReportShiftId, setZReportShiftId] = useState<number | null>(null);

  const { data: zReport, isLoading: zReportLoading } = useZReport(zReportShiftId);

  const openingNum = openShift ? parseNumeric(openShift.openingBalance) : 0;

  const totalSalesNum = openShift ? parseNumeric(openShift.totalSales ?? "0") : 0;

  const totalExpensesNum = openShift ? parseNumeric(openShift.totalExpenses ?? "0") : 0;

  const cashInNum = openShift ? parseNumeric((openShift as any).cashIn ?? "0") : 0;

  const cashOutNum = openShift ? parseNumeric((openShift as any).cashOut ?? "0") : 0;

  const expectedClosing = openingNum + totalSalesNum + cashInNum - cashOutNum - totalExpensesNum;

  const cashAdjs: CashAdj[] = openShift ? parseAdjs((openShift as any).cashAdjustments) : [];

  const openingBalance = useOpenDenoms ? String(denomTotal(openDenoms)) : openBalanceManual;

  const closingBalance = useCloseDenoms ? String(denomTotal(closeDenoms)) : closeBalanceManual;

  const closingNum = parseNumeric(closingBalance || "0");

  const variance = closingNum - expectedClosing;

  function invalidateShifts() {
    queryClient.invalidateQueries({ queryKey: ["/api/shifts"] });
    queryClient.invalidateQueries({ queryKey: ["/api/shifts/open"] });
  }

  const openMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/shifts/open", {
        openingBalance,
        notes: openNotes || undefined,
        denominationOpen: useOpenDenoms ? JSON.stringify(openDenoms) : undefined,
      }),
    onSuccess: () => {
      invalidateShifts();
      setShowOpen(false);
      setOpenDenoms(emptyDenoms());
      setOpenBalanceManual("");
      setOpenNotes("");
    },
    onError: async (err: any) => {
      const msg = await err?.response
        ?.json?.()
        .then((d: any) => d.message)
        .catch(() => "Error opening shift");
    },
  });

  const closeMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", `/api/shifts/${openShift?.id}/close`, {
        closingBalance,
        notes: closeNotes || undefined,
        denominationClose: useCloseDenoms ? JSON.stringify(closeDenoms) : undefined,
        variance: variance.toFixed(2),
      }),
    onSuccess: () => {
      invalidateShifts();
      setShowClose(false);
      setCloseDenoms(emptyDenoms());
      setCloseBalanceManual("");
      setCloseNotes("");
    },
    onError: () => {},
  });

  const adjMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", `/api/shifts/${openShift?.id}/cash-adjustment`, {
        type: adjType,
        amount: adjAmount,
        reason: adjReason,
      }),
    onSuccess: () => {
      invalidateShifts();
      setShowAdj(false);
      setAdjAmount("");
      setAdjReason("");
    },
    onError: () => {},
  });

  const closedShifts = useMemo(() => shifts.filter((s) => s.status === "closed"), [shifts]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    closedShifts.forEach((s) => {
      if (s.openedAt) set.add(format(new Date(s.openedAt), "yyyy-MM"));
    });
    return Array.from(set).sort().reverse();
  }, [closedShifts]);

  const filteredShifts = useMemo(() => {
    if (selectedMonth === "all") return closedShifts;
    return closedShifts.filter(
      (s) => s.openedAt && format(new Date(s.openedAt), "yyyy-MM") === selectedMonth,
    );
  }, [closedShifts, selectedMonth]);

  const totalPages = Math.max(1, Math.ceil(filteredShifts.length / pageSize));

  const safePage = Math.min(page, totalPages);

  const pagedShifts = filteredShifts.slice((safePage - 1) * pageSize, safePage * pageSize);

  const mostRecentClosed = closedShifts[0];

  function handleMonthChange(val: string) {
    setSelectedMonth(val);
    setPage(1);
  }

  function handlePageSizeChange(val: number) {
    setPageSize(val);
    setPage(1);
  }

  function printZReportFromData(d: ZReportData) {
    const sh = d.shift;
    const dateStr = format(new Date(sh.openedAt!), "MMMM d, yyyy");
    const openTime = format(new Date(sh.openedAt!), "hh:mm a");
    const closeTime = sh.closedAt ? format(new Date(sh.closedAt), "hh:mm a") : "--";
    const pmRows = Object.entries(d.paymentBreakdown)
      .map(
        ([pm, v]) =>
          `<div class="row"><span>${PAYMENT_LABEL[pm] || pm.toUpperCase()} (${v.count})</span><span>${currency}${v.total.toFixed(2)}</span></div>`,
      )
      .join("");
    const discountRows = Object.entries(d.discountBreakdown)
      .filter(([, v]) => v.count > 0)
      .map(
        ([dt, v]) =>
          `<div class="row"><span>${DISCOUNT_LABEL[dt] || dt} (${v.count})</span><span>${currency}${v.discount.toFixed(2)}</span></div>`,
      )
      .join("");
    const topItemRows = d.topItems
      .slice(0, 5)
      .map(
        (it, i) =>
          `<div class="row"><span>${i + 1}. ${it.name}</span><span>x${it.qty}</span></div>`,
      )
      .join("");
    const shAny = sh as any;
    const adjList: CashAdj[] = parseAdjs(shAny.cashAdjustments);
    const adjRows = adjList
      .map(
        (a) =>
          `<div class="row indent"><span>${a.type === "in" ? "Cash In" : "Cash Out"}: ${a.reason || "(no reason)"}</span><span>${currency}${parseFloat(a.amount).toFixed(2)}</span></div>`,
      )
      .join("");
    const shVariance = shAny.variance ? parseFloat(shAny.variance) : null;
    const openDenomJson = shAny.denominationOpen;
    const closeDenomJson = shAny.denominationClose;
    const denomRows = (json: string | null, label: string) => {
      if (!json) return "";
      const dm = parseDenoms(json);
      const lines = ALL_DENOMS.filter((v) => (dm[v] || 0) > 0)
        .map(
          (v) =>
            `<div class="row indent"><span>${currency}${v} × ${dm[v]}</span><span>${currency}${(dm[v] * v).toFixed(2)}</span></div>`,
        )
        .join("");
      if (!lines) return "";
      return `<div class="section">— ${label} —</div>${lines}`;
    };

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Z-Report — ${dateStr}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Courier New', monospace; font-size: 11px; width: 300px; margin: 0 auto; padding: 20px 16px; color: #000; }
        .center { text-align: center; }
        .bold { font-weight: bold; }
        .line { border-top: 1px dashed #000; margin: 6px 0; }
        .double { border-top: 3px double #000; margin: 6px 0; }
        .row { display: flex; justify-content: space-between; margin: 2px 0; padding: 0 2px; }
        .row.indent { padding-left: 10px; color: #444; }
        .title { font-size: 15px; font-weight: bold; margin: 4px 0 2px; }
        .small { font-size: 9px; }
        .section { margin: 4px 0; font-size: 9px; font-weight: bold; letter-spacing: 0.08em; text-align: center; }
        .highlight { background: #f5f5f5; padding: 3px 4px; margin: 2px 0; border-radius: 2px; }
        @media print { body { padding: 8px; } }
      </style></head><body>
      <div class="center">
        <div class="title">${storeName}</div>
        ${tin ? `<div class="small">TIN: ${tin}</div>` : ""}
        ${ptuNumber ? `<div class="small">PTU No.: ${ptuNumber}</div>` : ""}
        ${accreditationNumber ? `<div class="small">Accreditation No.: ${accreditationNumber}</div>` : ""}
        ${accreditationDate ? `<div class="small">Accreditation Date: ${accreditationDate}</div>` : ""}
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
      <div class="row bold"><span>Gross Sales</span><span>${currency}${d.grossSales.toFixed(2)}</span></div>
      <div class="row"><span>Total Discount</span><span>-${currency}${d.totalDiscount.toFixed(2)}</span></div>
      <div class="row"><span>Total VAT</span><span>${currency}${d.vatAmountTotal.toFixed(2)}</span></div>
      <div class="row bold"><span>Net Sales</span><span>${currency}${d.netSales.toFixed(2)}</span></div>
      <div class="line"></div>
      <div class="section">— PAYMENT BREAKDOWN —</div>
      ${pmRows || '<div class="center small">No transactions</div>'}
      <div class="line"></div>
      <div class="section">— DISCOUNT BREAKDOWN —</div>
      ${discountRows || '<div class="center small">No discounts</div>'}
      <div class="line"></div>
      <div class="section">— BIR VAT BREAKDOWN —</div>
      <div class="row"><span>VATable Sales</span><span>${currency}${d.vatableSalesTotal.toFixed(2)}</span></div>
      <div class="row"><span>VAT Amount (${taxRate}%)</span><span>${currency}${d.vatAmountTotal.toFixed(2)}</span></div>
      <div class="row"><span>VAT-Exempt Sales</span><span>${currency}${d.vatExemptTotal.toFixed(2)}</span></div>
      <div class="row"><span>Zero-Rated Sales</span><span>${currency}${d.zeroRatedTotal.toFixed(2)}</span></div>
      ${topItemRows ? `<div class="line"></div><div class="section">— TOP ITEMS —</div>${topItemRows}` : ""}
      ${adjList.length > 0 ? `<div class="line"></div><div class="section">— CASH ADJUSTMENTS —</div>${adjRows}` : ""}
      ${shAny.cashIn && parseFloat(shAny.cashIn) > 0 ? `<div class="row"><span>Total Cash In</span><span>+${currency}${parseFloat(shAny.cashIn).toFixed(2)}</span></div>` : ""}
      ${shAny.cashOut && parseFloat(shAny.cashOut) > 0 ? `<div class="row"><span>Total Cash Out</span><span>-${currency}${parseFloat(shAny.cashOut).toFixed(2)}</span></div>` : ""}
      ${denomRows(openDenomJson, "OPENING DENOMINATION")}
      ${denomRows(closeDenomJson, "CLOSING DENOMINATION")}
      ${shVariance !== null ? `<div class="line"></div><div class="row bold"><span>Variance (Over/Short)</span><span>${shVariance >= 0 ? "+" : ""}${currency}${Math.abs(shVariance).toFixed(2)} ${shVariance >= 0 ? "(Over)" : "(Short)"}</span></div>` : ""}
      <div class="double"></div>
      <div class="section">— GRAND ACCUMULATED TOTAL (GAT) —</div>
      <div class="row"><span>Beginning Accum. Total</span><span>${currency}${d.gatBeginning.toFixed(2)}</span></div>
      <div class="row"><span>Gross Sales This Shift</span><span>${currency}${d.grossSales.toFixed(2)}</span></div>
      <div class="row bold highlight"><span>Ending Accum. Total</span><span>${currency}${d.gatEnding.toFixed(2)}</span></div>
      <div class="double"></div>
      <div class="center small">*** END OF Z-REPORT ***</div>
      <div class="center small">This document is system-generated.</div>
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

  return {
    shifts,
    _isLoading,
    openShift,
    settings,
    currency,
    storeName,
    tin,
    ptuNumber,
    accreditationNumber,
    accreditationDate,
    machineSerialNumber,
    taxRate,
    showOpen,
    setShowOpen,
    openDenoms,
    setOpenDenoms,
    useOpenDenoms,
    setUseOpenDenoms,
    openBalanceManual,
    setOpenBalanceManual,
    openNotes,
    setOpenNotes,
    showClose,
    setShowClose,
    closeDenoms,
    setCloseDenoms,
    useCloseDenoms,
    setUseCloseDenoms,
    closeBalanceManual,
    setCloseBalanceManual,
    closeNotes,
    setCloseNotes,
    showAdj,
    setShowAdj,
    adjType,
    setAdjType,
    adjAmount,
    setAdjAmount,
    adjReason,
    setAdjReason,
    selectedMonth,
    setSelectedMonth,
    pageSize,
    setPageSize,
    page,
    setPage,
    zReportShiftId,
    setZReportShiftId,
    zReport,
    zReportLoading,
    openingNum,
    totalSalesNum,
    totalExpensesNum,
    cashInNum,
    cashOutNum,
    expectedClosing,
    cashAdjs,
    openingBalance,
    closingBalance,
    closingNum,
    variance,
    invalidateShifts,
    openMutation,
    closeMutation,
    adjMutation,
    closedShifts,
    availableMonths,
    filteredShifts,
    totalPages,
    safePage,
    pagedShifts,
    mostRecentClosed,
    handleMonthChange,
    handlePageSizeChange,
    printZReportFromData,
  };
}

export type ShiftsController = ReturnType<typeof useShiftsController>;
