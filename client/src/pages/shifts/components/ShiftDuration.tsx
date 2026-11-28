import { intervalToDuration } from "date-fns";

export function ShiftDuration({
  openedAt,
  closedAt,
}: {
  openedAt: string;
  closedAt?: string | null;
}) {
  const end = closedAt ? new Date(closedAt) : new Date();
  const d = intervalToDuration({ start: new Date(openedAt), end });
  const parts: string[] = [];
  if (d.hours) parts.push(`${d.hours}h`);
  if (d.minutes) parts.push(`${d.minutes}m`);
  if (!parts.length) parts.push("< 1m");
  return <span>{parts.join(" ")}</span>;
}
