
export const STATS_QUERY_KEY = "/api/dashboard/stats";

export function statsDayIdbKey(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${STATS_QUERY_KEY}:${yyyy}-${mm}-${dd}`;
}
