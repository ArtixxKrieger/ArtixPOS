import { parseNumeric, formatCurrency } from "@/lib/format";
import { startOfDay, endOfDay, subDays, differenceInDays, format } from "date-fns";
import { type DateRange } from "react-day-picker";
import { EXPORT_HEADERS, MEDAL_COLORS, RANK_PALETTE } from "./constants";
import { type Preset } from "./types";

export function getRankColor(index: number): string {
  if (index < 3) return MEDAL_COLORS[index];
  return RANK_PALETTE[(index - 3) % RANK_PALETTE.length];
}

export function getCategoryColor(index: number): string {
  return RANK_PALETTE[index % RANK_PALETTE.length];
}

export function getRange(preset: Preset, custom?: DateRange) {
  const now = new Date();
  switch (preset) {
    case "today":
      return {
        s: startOfDay(now),
        e: endOfDay(now),
        prevS: startOfDay(subDays(now, 1)),
        prevE: endOfDay(subDays(now, 1)),
        isDay: true,
      };
    case "yesterday": {
      const y = subDays(now, 1);
      return {
        s: startOfDay(y),
        e: endOfDay(y),
        prevS: startOfDay(subDays(now, 2)),
        prevE: endOfDay(subDays(now, 2)),
        isDay: true,
      };
    }
    case "7d":
      return {
        s: startOfDay(subDays(now, 6)),
        e: endOfDay(now),
        prevS: startOfDay(subDays(now, 13)),
        prevE: endOfDay(subDays(now, 7)),
        isDay: false,
      };
    case "30d":
      return {
        s: startOfDay(subDays(now, 29)),
        e: endOfDay(now),
        prevS: startOfDay(subDays(now, 59)),
        prevE: endOfDay(subDays(now, 30)),
        isDay: false,
      };
    case "custom": {
      if (custom?.from && custom?.to) {
        const days = differenceInDays(custom.to, custom.from);
        return {
          s: startOfDay(custom.from),
          e: endOfDay(custom.to),
          prevS: startOfDay(subDays(custom.from, days + 1)),
          prevE: endOfDay(subDays(custom.from, 1)),
          isDay: days === 0,
        };
      }
      return {
        s: startOfDay(now),
        e: endOfDay(now),
        prevS: startOfDay(subDays(now, 1)),
        prevE: endOfDay(subDays(now, 1)),
        isDay: true,
      };
    }
  }
}

export function getExportRows(sales: any[]) {
  return sales.map((s) => [
    format(new Date(s.createdAt), "yyyy-MM-dd"),
    format(new Date(s.createdAt), "HH:mm:ss"),
    ((s.items as any[]) || [])
      .map((i: any) => `${i.product?.name || "?"} x${i.quantity || 1}`)
      .join(" | "),
    s.paymentMethod,
    s.subtotal,
    s.tax,
    s.discount,
    s.total,
  ]);
}

export function exportCSV(sales: any[], currency: string, label: string) {
  const rows = [EXPORT_HEADERS, ...getExportRows(sales)];
  const csv = rows
    .map((r) =>
      r
        .map(String)
        .map((v) => (v.includes(",") ? `"${v}"` : v))
        .join(","),
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sales-${label}-${format(new Date(), "yyyyMMdd")}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportExcel(sales: any[], label: string, storeName: string) {
  const rows = [EXPORT_HEADERS, ...getExportRows(sales)];
  const csv = rows
    .map((row) => row.map((cell: any) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${storeName.replace(/\s+/g, "-")}-sales-${label}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportPDF(sales: any[], currency: string, label: string, storeName: string) {
  const rows = sales.map((s) => ({
    date: format(new Date(s.createdAt), "MMM d, yyyy h:mm a"),
    items: ((s.items as any[]) || [])
      .map((i: any) => `${i.product?.name || "?"} ×${i.quantity || 1}`)
      .join(", "),
    method:
      (s.paymentMethod || "cash").charAt(0).toUpperCase() + (s.paymentMethod || "cash").slice(1),
    total: parseNumeric(s.total),
  }));
  const grandTotal = rows.reduce((a, r) => a + r.total, 0);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${storeName} — Sales Report</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; color: #111; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; border-bottom: 2px solid #6366f1; padding-bottom: 16px; }
    .header h1 { font-size: 22px; font-weight: 800; color: #6366f1; }
    .header .meta { text-align: right; font-size: 11px; color: #666; line-height: 1.6; }
    .summary { display: flex; gap: 16px; margin-bottom: 20px; }
    .summary-box { flex: 1; background: #f5f5ff; border-left: 3px solid #6366f1; padding: 10px 14px; border-radius: 4px; }
    .summary-box .label { font-size: 10px; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
    .summary-box .val { font-size: 18px; font-weight: 700; color: #6366f1; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    thead tr { background: #6366f1; color: white; }
    th { padding: 9px 10px; text-align: left; font-weight: 600; font-size: 10px; text-transform: uppercase; letter-spacing: 0.4px; }
    td { padding: 8px 10px; border-bottom: 1px solid #eef0f8; vertical-align: top; }
    tr:nth-child(even) td { background: #f9f9ff; }
    tr:last-child td { border-bottom: none; }
    .tfoot td { background: #f0f0ff; font-weight: 700; border-top: 2px solid #6366f1; }
    .method-cash { color: #16a34a; background: #dcfce7; padding: 2px 7px; border-radius: 99px; font-size: 10px; font-weight: 600; }
    .method-online { color: #2563eb; background: #dbeafe; padding: 2px 7px; border-radius: 99px; font-size: 10px; font-weight: 600; }
    .footer { margin-top: 24px; font-size: 10px; color: #aaa; text-align: center; }
    @media print { @page { margin: 20mm; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div><h1>${storeName}</h1><div style="font-size:13px;color:#666;margin-top:4px;">Sales Report — ${label}</div></div>
    <div class="meta">Generated: ${format(new Date(), "MMMM d, yyyy")}<br/>${format(new Date(), "h:mm a")}<br/>${rows.length} transaction${rows.length !== 1 ? "s" : ""}</div>
  </div>
  <div class="summary">
    <div class="summary-box"><div class="label">Total Revenue</div><div class="val">${formatCurrency(grandTotal, currency)}</div></div>
    <div class="summary-box"><div class="label">Transactions</div><div class="val">${rows.length}</div></div>
    <div class="summary-box"><div class="label">Avg. Order</div><div class="val">${formatCurrency(rows.length > 0 ? grandTotal / rows.length : 0, currency)}</div></div>
  </div>
  <table>
    <thead><tr><th>Date & Time</th><th>Items</th><th>Method</th><th style="text-align:right">Total</th></tr></thead>
    <tbody>
      ${rows.map((r) => `<tr><td style="white-space:nowrap">${r.date}</td><td>${r.items}</td><td><span class="method-${r.method.toLowerCase()}">${r.method}</span></td><td style="text-align:right;font-weight:600">${formatCurrency(r.total, currency)}</td></tr>`).join("")}
    </tbody>
    <tfoot><tr class="tfoot"><td colspan="3" style="text-align:right;padding-right:10px">Grand Total</td><td style="text-align:right">${formatCurrency(grandTotal, currency)}</td></tr></tfoot>
  </table>
  <div class="footer">${storeName} · Powered by Quick POS</div>
  <script>window.onload = () => { window.print(); }<\/script>
</body>
</html>`;

  const win = window.open("", "_blank");
  if (!win) {
    alert("Please allow pop-ups to export PDF.");
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
