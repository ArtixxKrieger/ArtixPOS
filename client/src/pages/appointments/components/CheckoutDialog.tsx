import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/hooks/use-settings";
import { formatCurrency } from "@/lib/format";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  type Appointment,
  type ServiceStaff,
  type Customer,
  type ServiceRoom,
} from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { User, DoorOpen, Clock, BadgeCheck, X, Tag } from "lucide-react";
import { useState, useMemo } from "react";
import { PAYMENT_METHODS } from "../constants";

export function CheckoutDialog({
  appt,
  staff,
  customers,
  onClose,
}: {
  appt: Appointment;
  staff: ServiceStaff[];
  customers: Customer[];
  onClose: () => void;
}) {
  const { data: settings } = useSettings();
  const currency = settings?.currency ?? "₱";
  const { data: rooms = [] } = useQuery<ServiceRoom[]>({ queryKey: ["/api/service-rooms"] });

  const assignedStaff = (staff as ServiceStaff[]).find((s) => s.id === appt.staffId);
  const customer = (customers as Customer[]).find((c) => c.id === appt.customerId);
  const assignedRoom = (rooms as ServiceRoom[]).find((r) => r.id === appt.roomId);

  const basePrice = Number(appt.price ?? 0);
  const [tip, setTip] = useState(Number(appt.tip ?? 0));
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; amount: number } | null>(
    null,
  );
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [cashGiven, setCashGiven] = useState("");
  const [codeError, setCodeError] = useState("");

  const subtotal = basePrice + tip;
  const discount = appliedDiscount?.amount ?? 0;
  const total = Math.max(0, subtotal - discount);
  const change =
    paymentMethod === "cash" && Number(cashGiven) > 0 ? Math.max(0, Number(cashGiven) - total) : 0;

  const validateDiscountMutation = useMutation({
    mutationFn: (params: { code: string; orderTotal: number }) =>
      apiRequest("POST", "/api/discount-codes/validate", params).then((r) => r.json()),
    onSuccess: (data: any) => {
      setAppliedDiscount({ code: data.code, amount: data.discountAmount });
      setCodeError("");
    },
    onError: async (err: any) => {
      const msg = await err?.response
        ?.json?.()
        .then((d: any) => d.message)
        .catch(() => null);
      setCodeError(msg || "Invalid or expired discount code");
    },
  });

  const completeMutation = useMutation({
    mutationFn: async () => {
      const saleItems: any[] = [
        {
          id: appt.id,
          name: appt.title,
          price: String(basePrice),
          quantity: 1,
          category: "Service",
        },
      ];
      if (tip > 0) {
        saleItems.push({ id: -1, name: "Tip", price: String(tip), quantity: 1, category: "Tip" });
      }
      await apiRequest("POST", "/api/sales", {
        items: saleItems,
        subtotal: String(subtotal),
        tax: "0",
        discount: String(discount),
        discountCode: appliedDiscount?.code ?? null,
        loyaltyDiscount: "0",
        total: String(total),
        paymentMethod,
        paymentAmount: paymentMethod === "cash" ? cashGiven || String(total) : String(total),
        changeAmount: paymentMethod === "cash" ? String(change) : "0",
        customerId: appt.customerId ?? null,
        notes: `Appointment #${appt.id} – ${appt.title}`,
      });
      await apiRequest("PUT", `/api/appointments/${appt.id}`, {
        status: "completed",
        tip: String(tip),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      onClose();
    },
    onError: () => {},
  });

  const canPay = paymentMethod !== "cash" || (!!cashGiven && Number(cashGiven) >= total);

  const quickAmounts = useMemo(() => {
    if (total <= 0) return [];
    const units = [50, 100, 200, 500, 1000];
    const res: number[] = [];
    for (const u of units) {
      const r = Math.ceil(total / u) * u;
      if (r >= total && !res.includes(r) && res.length < 4) res.push(r);
    }
    return res;
  }, [total]);

  return (
    <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
      {}
      <div className="rounded-xl bg-muted/40 border border-border p-3 space-y-1.5">
        <p className="font-semibold text-foreground text-base">{appt.title}</p>
        {customer && (
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 shrink-0" />
            {customer.name}
            {customer.phone ? <span className="text-xs">· {customer.phone}</span> : null}
          </p>
        )}
        {assignedStaff && (
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: assignedStaff.color ?? "#6366f1" }}
            />
            {assignedStaff.name}
          </p>
        )}
        {assignedRoom && (
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <DoorOpen className="h-3.5 w-3.5 shrink-0" />
            {assignedRoom.name}
          </p>
        )}
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Clock className="h-3 w-3 shrink-0" />
          {appt.startTime} · {appt.duration ?? 60} min
        </p>
      </div>

      {}
      <div>
        <label className="text-sm font-medium text-foreground mb-1.5 block">Tip ({currency})</label>
        <Input
          data-testid="input-checkout-tip"
          type="number"
          min={0}
          step={0.01}
          value={tip}
          onChange={(e) => setTip(Number(e.target.value))}
        />
      </div>

      {}
      <div>
        <label className="text-sm font-medium text-foreground mb-1.5 block">Discount Code</label>
        {appliedDiscount ? (
          <div className="flex items-center gap-2 rounded-lg border border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-950/40 px-3 py-2">
            <BadgeCheck className="h-4 w-4 text-green-600 shrink-0" />
            <span className="text-sm font-medium text-green-700 dark:text-green-400 flex-1">
              {appliedDiscount.code} — {formatCurrency(appliedDiscount.amount, currency)} off
            </span>
            <button
              onClick={() => {
                setAppliedDiscount(null);
                setDiscountCode("");
              }}
            >
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Input
              data-testid="input-checkout-discount-code"
              placeholder="Enter code"
              value={discountCode}
              className={codeError ? "border-destructive" : ""}
              onChange={(e) => {
                setDiscountCode(e.target.value.toUpperCase());
                setCodeError("");
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={!discountCode || validateDiscountMutation.isPending}
              onClick={() =>
                validateDiscountMutation.mutate({ code: discountCode, orderTotal: subtotal })
              }
              data-testid="button-apply-discount"
            >
              <Tag className="h-4 w-4" />
            </Button>
          </div>
        )}
        {codeError && <p className="text-xs text-destructive mt-1">{codeError}</p>}
      </div>

      {}
      <div className="rounded-xl border border-border bg-card p-3 space-y-1.5 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Service</span>
          <span>{formatCurrency(basePrice, currency)}</span>
        </div>
        {tip > 0 && (
          <div className="flex justify-between text-muted-foreground">
            <span>Tip</span>
            <span>+{formatCurrency(tip, currency)}</span>
          </div>
        )}
        {discount > 0 && (
          <div className="flex justify-between text-green-600 dark:text-green-400">
            <span>Discount</span>
            <span>−{formatCurrency(discount, currency)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-foreground text-base border-t border-border pt-1.5 mt-0.5">
          <span>Total</span>
          <span>{formatCurrency(total, currency)}</span>
        </div>
      </div>

      {}
      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">Payment Method</label>
        <div className="grid grid-cols-3 gap-2">
          {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              data-testid={`button-pay-${value}`}
              onClick={() => {
                setPaymentMethod(value);
                setCashGiven("");
              }}
              className={[
                "flex flex-col items-center gap-1 rounded-xl border py-2.5 px-1 text-xs font-medium transition-all",
                paymentMethod === value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              ].join(" ")}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {}
      {paymentMethod === "cash" && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground block">
            Cash Given ({currency})
          </label>
          <Input
            data-testid="input-checkout-cash"
            type="number"
            min={0}
            step={0.01}
            placeholder={String(total)}
            value={cashGiven}
            onChange={(e) => setCashGiven(e.target.value)}
          />
          <div className="flex gap-1.5 flex-wrap">
            {quickAmounts.map((amt) => (
              <button
                key={amt}
                onClick={() => setCashGiven(String(amt))}
                data-testid={`button-quick-cash-${amt}`}
                className="text-xs px-2.5 py-1 rounded-lg border border-border bg-muted hover:bg-accent text-foreground transition-colors"
              >
                {formatCurrency(amt, currency)}
              </button>
            ))}
          </div>
          {cashGiven && Number(cashGiven) >= total && (
            <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl px-3 py-2">
              <span className="text-sm text-blue-700 dark:text-blue-300 font-medium">Change</span>
              <span className="text-base font-bold text-blue-700 dark:text-blue-300">
                {formatCurrency(change, currency)}
              </span>
            </div>
          )}
          {cashGiven && Number(cashGiven) < total && (
            <p className="text-xs text-destructive font-medium">
              Short by {formatCurrency(total - Number(cashGiven), currency)}
            </p>
          )}
        </div>
      )}

      {}
      <Button
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
        disabled={completeMutation.isPending || !canPay}
        onClick={() => completeMutation.mutate()}
        data-testid="button-confirm-payment"
      >
        {completeMutation.isPending
          ? "Processing…"
          : `Confirm Payment · ${formatCurrency(total, currency)}`}
      </Button>
    </div>
  );
}
