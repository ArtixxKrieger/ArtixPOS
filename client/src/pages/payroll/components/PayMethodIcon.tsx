import { PAY_METHODS } from "../helpers";

export function PayMethodIcon({ method, className }: { method: string; className?: string }) {
  const m = PAY_METHODS.find((x) => x.id === method);
  if (!m) return null;
  const Icon = m.icon;
  return <Icon className={className ?? "h-3 w-3 inline-block"} />;
}
