import { parseISO, isValid, differenceInDays } from "date-fns";
import { type CsvRow } from "./types";

export function parseCsv(text: string): CsvRow[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter(Boolean);
  if (lines.length < 2) return [];
  const parseRow = (line: string): string[] => {
    const cells: string[] = [];
    let cur = "",
      inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else inQ = !inQ;
      } else if (ch === "," && !inQ) {
        cells.push(cur);
        cur = "";
      } else cur += ch;
    }
    cells.push(cur);
    return cells;
  };
  const headers = parseRow(lines[0]).map((h) => h.trim().toLowerCase());
  return lines
    .slice(1)
    .map((line) => {
      const vals = parseRow(line);
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        obj[h] = (vals[i] ?? "").trim();
      });
      const row: CsvRow = { name: obj.name || "" };
      if (obj.category) row.category = obj.category;
      if (obj.price) row.price = obj.price;
      if (obj.sku) row.sku = obj.sku;
      if (obj.barcode) row.barcode = obj.barcode;
      if (obj.taxrate) row.taxRate = obj.taxrate;
      row.trackStock =
        obj.trackstock === "true" || obj.trackstock === "1" || obj.trackstock === "yes";
      if (obj.stock !== "") row.stock = parseInt(obj.stock) || 0;
      if (obj.lowstockthreshold !== "")
        row.lowStockThreshold = parseInt(obj.lowstockthreshold) || 5;
      return row;
    })
    .filter((r) => r.name);
}

export function getExpiryStatus(
  expiryDate: string | null | undefined,
): { label: string; color: string; days: number } | null {
  if (!expiryDate) return null;
  try {
    const parsed = parseISO(expiryDate);
    if (!isValid(parsed)) return null;
    const days = differenceInDays(parsed, new Date());
    if (days < 0) return { label: "Expired", color: "text-rose-500", days };
    if (days <= 7) return { label: `${days}d left`, color: "text-rose-500", days };
    if (days <= 30) return { label: `${days}d left`, color: "text-amber-500", days };
    return { label: `${days}d left`, color: "text-emerald-600", days };
  } catch {
    return null;
  }
}
