import { isValid, format } from "date-fns";

export function safeFormatDate(dateStr: string | null | undefined, fmt = "MMM d, yyyy"): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return isValid(d) ? format(d, fmt) : "—";
  } catch {
    return "—";
  }
}
