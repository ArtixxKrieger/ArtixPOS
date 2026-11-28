import { CreditCard, Smartphone, Banknote } from "lucide-react";

export function PaymentIcon({ method }: { method: string }) {
  const m = method.toLowerCase();
  if (m === "card" || m === "credit" || m === "debit")
    return <CreditCard className="h-3.5 w-3.5" />;
  if (
    m === "ewallet" ||
    m === "e-wallet" ||
    m === "gcash" ||
    m === "maya" ||
    m === "paymaya" ||
    m === "online"
  )
    return <Smartphone className="h-3.5 w-3.5" />;
  return <Banknote className="h-3.5 w-3.5" />;
}
