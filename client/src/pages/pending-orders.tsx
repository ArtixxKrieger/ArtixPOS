import {
  usePendingOrders,
  useDeletePendingOrder,
  useUpdatePendingOrder,
  bumpPendingOrdersEpoch,
} from "@/hooks/use-pending-orders";
import { useCreateSale } from "@/hooks/use-sales";
import { useSettings } from "@/hooks/use-settings";
import { useMyPermissions } from "@/hooks/use-admin";
import { formatCurrency, parseNumeric } from "@/lib/format";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Trash2,
  CheckCircle2,
  XCircle,
  CreditCard,
  FileText,
  Calendar,
  Utensils,
  ShoppingBag,
  Bell,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { patchCached } from "@/lib/offline-db";

const PENDING_URL = api.pendingOrders.list.path;

interface OrderItem {
  quantity: number;
  product: { name: string };
  size?: { name: string };
  modifiers?: Array<{ name: string }>;
  note?: string;
}

interface PendingOrder {
  id: number;
  items: OrderItem[];
  subtotal: string;
  tax: string;
  discount: string;
  discountCode: string | null;
  loyaltyDiscount: string | null;
  total: string;
  paymentMethod: string;
  paymentAmount: string;
  changeAmount: string;
  status: string;
  notes: string | null;
  orderType: string | null;
  createdAt: string | null;
  customerId: number | null;
  tableId: number | null;
}

function elapsedMin(createdAt: string | null | undefined) {
  if (!createdAt) return 0;
  return Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
}

function makeDummyOrders(count: number): PendingOrder[] {
  return [...Array(count)].map((_, i) => ({
    id: i,
    items: [
      { quantity: 2, product: { name: "Burger" } },
      { quantity: 1, product: { name: "Fries" } },
    ],
    subtotal: "0",
    tax: "0",
    discount: "0",
    discountCode: null,
    loyaltyDiscount: null,
    total: "0",
    paymentMethod: "cash",
    paymentAmount: "0",
    changeAmount: "0",
    status: "pending",
    notes: null,
    orderType: null,
    createdAt: new Date().toISOString(),
    customerId: null,
    tableId: null,
  }));
}

export default function PendingOrders() {
  const { data: orders = [], isLoading: _isLoading } = usePendingOrders();
  const { data: settings } = useSettings();
  const { data: perms } = useMyPermissions();
  const queryClient = useQueryClient();
  const deleteOrder = useDeletePendingOrder();
  const updateOrder = useUpdatePendingOrder();
  const createSale = useCreateSale();
  const canVoidOrder = perms?.canVoidOrder !== false;
  const [payments, setPayments] = useState<Record<number, string>>({});
  const [completingOrders, setCompletingOrders] = useState<Set<number>>(new Set());
  const pendingDiscards = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  // Synchronous guard — React state batching means two rapid taps can both pass
  // the completingOrders check before the first re-render; a ref is updated
  // immediately without waiting for a render cycle.
  const submittingRef = useRef<Set<number>>(new Set());

  // Must come after completingOrders is declared to avoid a TDZ crash.
  const displayOrders = (orders as PendingOrder[]).filter((o) => !completingOrders.has(o.id));

  const staleOrders = (orders as PendingOrder[]).filter((o) => elapsedMin(o.createdAt) >= 15);

  const handleDiscard = (orderId: number) => {
    // Double-tapping Discard used to schedule two DELETEs (the map entry was
    // overwritten without clearing), and a tap that landed while a finalize was
    // in flight could delete the order the sale was being written for.
    if (submittingRef.current.has(orderId)) return;
    const existing = pendingDiscards.current.get(orderId);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(() => {
      pendingDiscards.current.delete(orderId);
      deleteOrder.mutate(orderId);
    }, 4000);
    pendingDiscards.current.set(orderId, timer);
  };

  const cancelPendingDiscard = (orderId: number) => {
    const timer = pendingDiscards.current.get(orderId);
    if (timer) {
      clearTimeout(timer);
      pendingDiscards.current.delete(orderId);
    }
  };

  // Unmounting (or navigating away) used to leave the 4 s timers armed, and the
  // discard was silently lost when the page reloaded before they fired.
  useEffect(() => {
    const discards = pendingDiscards.current;
    return () => {
      discards.forEach((timer, orderId) => {
        clearTimeout(timer);
        deleteOrder.mutate(orderId);
      });
      discards.clear();
    };
    // deleteOrder is a stable mutation object from react-query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currency = settings?.currency || "₱";
  const isFoodBeverage = (settings as any)?.businessType === "food_beverage";

  const handleComplete = (order: PendingOrder) => {
    if (submittingRef.current.has(order.id)) return;
    submittingRef.current.add(order.id);
    // A queued discard would fire a DELETE against the order we are finalizing.
    cancelPendingDiscard(order.id);
    // Discard any in-flight list refresh that predates this finalize —
    // it would otherwise re-add the order we are about to remove.
    bumpPendingOrdersEpoch();

    const paidAmount = Number(payments[order.id] ?? order.paymentAmount ?? "0");
    const total = parseNumeric(order.total || "0");

    setCompletingOrders((prev) => new Set([...prev, order.id]));

    const previousPendingOrders = queryClient.getQueryData<any[]>([api.pendingOrders.list.path]);

    queryClient.setQueryData<any[]>([api.pendingOrders.list.path], (old) =>
      Array.isArray(old) ? old.filter((o: any) => o.id !== order.id) : old,
    );

    const restore = () => {
      submittingRef.current.delete(order.id);
      setCompletingOrders((prev) => {
        const s = new Set(prev);
        s.delete(order.id);
        return s;
      });
      queryClient.setQueryData([api.pendingOrders.list.path], previousPendingOrders);
    };

    const autoSaleExists = (order as any).saleId != null;
    if (autoSaleExists) {
      deleteOrder.mutate(order.id, {
        onSuccess: () => {
          submittingRef.current.delete(order.id);
        },
        onError: restore,
      });
      return;
    }

    const idempotencyKey = crypto.randomUUID();
    createSale.mutate(
      {
        items: order.items || [],
        subtotal: order.subtotal || "0",
        tax: order.tax || "0",
        discount: order.discount || "0",
        discountCode: order.discountCode || null,
        loyaltyDiscount: order.loyaltyDiscount || "0",
        total: order.total || "0",
        paymentMethod: order.paymentMethod || "cash",
        paymentAmount: paidAmount.toString(),
        changeAmount: Math.max(0, paidAmount - total).toString(),
        notes: order.notes || null,
        customerId: order.customerId || null,
        tableId: order.tableId || null,
        idempotencyKey,
        fromPendingOrder: true,
        // Server deletes the queue entry inline — no second HTTP round-trip needed.
        pendingOrderId: order.id,
      } as any,
      {
        onSuccess: () => {
          submittingRef.current.delete(order.id);
          // The server soft-deletes the order inline, so drop it from the
          // offline snapshot too — otherwise the next mount re-reads
          // IndexedDB, shows the finalized order again, and a second Finalize
          // tap creates a duplicate sale.
          patchCached<any>(PENDING_URL, (prev) =>
            Array.isArray(prev) ? prev.filter((o: any) => o.id !== order.id) : [],
          ).catch(() => {});
          queryClient.invalidateQueries({ queryKey: [PENDING_URL] });
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
          queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
        },
        onError: (err: any) => {
          // The order is already finalized (or gone) server-side, so this
          // cached row is stale. Drop it instead of restoring it — restoring
          // would let the cashier finalize (and bill) the same order twice.
          if (
            err?.code === "PENDING_ORDER_ALREADY_FINALIZED" ||
            err?.code === "PENDING_ORDER_GONE"
          ) {
            submittingRef.current.delete(order.id);
            patchCached<any>(PENDING_URL, (prev) =>
              Array.isArray(prev) ? prev.filter((o: any) => o.id !== order.id) : [],
            ).catch(() => {});
            queryClient.invalidateQueries({ queryKey: [PENDING_URL] });
            queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
            queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
            return;
          }
          restore();
        },
      },
    );
  };

  const handleUpdatePayment = (order: PendingOrder) => {
    const paidAmount = Number(payments[order.id] ?? "0");
    const total = parseNumeric(order.total || "0");
    updateOrder.mutate(
      {
        id: order.id,
        paymentAmount: paidAmount.toString(),
        changeAmount: Math.max(0, paidAmount - total).toString(),
        status: paidAmount >= total ? "paid" : "unpaid",
      },
      {
        onSuccess: () => {},
      },
    );
  };

  return (
    <div className="space-y-5 page-enter pb-4">
      {}
      {staleOrders.length > 0 && (
        <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/25 rounded-2xl px-4 py-3">
          <Bell className="h-4 w-4 text-amber-500 shrink-0 mt-0.5 animate-bounce" />
          <div>
            <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
              {staleOrders.length} order{staleOrders.length !== 1 ? "s" : ""} waiting over 15 min
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Don't forget to finalize or discard these orders.
            </p>
          </div>
        </div>
      )}

      {displayOrders.length === 0 ? (
        <div
          className="glass-card rounded-3xl py-20 text-center flex flex-col items-center gap-3"
          data-testid="empty-pending-orders"
        >
          <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2">
            <CheckCircle2 className="h-8 w-8 text-emerald-500/70" strokeWidth={2} />
          </div>
          <p className="text-base font-bold">All caught up</p>
          <p className="text-sm text-muted-foreground/70">
            No orders waiting — saved orders will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 stagger-children">
          {displayOrders.map((order) => {
            const items = (order.items as OrderItem[]) || [];
            const itemCount = items.reduce((acc, i) => acc + (i.quantity || 0), 0);
            const total = parseNumeric(order.total || "0");
            const paid = parseNumeric(order.paymentAmount || "0");
            const isPaid = order.status === "paid" || paid >= total;
            const changeAmt = Math.max(
              0,
              Number(payments[order.id] ?? order.paymentAmount ?? "0") - total,
            );

            return (
              <div
                key={order.id}
                data-testid={`pending-order-${order.id}`}
                className="bg-card rounded-3xl shadow-md border border-border/30 overflow-hidden flex flex-col hover:shadow-xl transition-shadow duration-300 animate-fade-scale card-press"
              >
                <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3 border-b border-border/30">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                      <Calendar className="h-3 w-3" />
                      {order.createdAt
                        ? format(new Date(order.createdAt), "MMM d, h:mm a")
                        : "Unknown time"}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div
                        className={[
                          "flex items-center gap-1.5 text-xs font-bold",
                          isPaid
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-amber-600 dark:text-amber-400",
                        ].join(" ")}
                      >
                        {isPaid ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Paid
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            Unpaid
                          </>
                        )}
                      </div>
                      {order.orderType === "dine_in" && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 rounded-md">
                          <Utensils className="h-2.5 w-2.5" />
                          Dine In
                        </span>
                      )}
                      {order.orderType === "takeout" && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 rounded-md">
                          <ShoppingBag className="h-2.5 w-2.5" />
                          Takeout
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                      <CreditCard className="h-3 w-3" />
                      {order.paymentMethod || "Cash"}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-primary tabular-nums">
                      {formatCurrency(order.total || "0", currency)}
                    </p>
                    <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
                      {itemCount} items
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 space-y-2 flex-1 max-h-44 overflow-y-auto scrollbar-hide">
                  {items.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-2 py-1.5 border-b border-border/20 last:border-0"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold leading-tight">
                          <span className="text-primary font-bold">{item.quantity}×</span>{" "}
                          {item.product?.name || "Unknown"}
                        </p>
                        {item.modifiers && item.modifiers.length > 0 && (
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            + {item.modifiers.map((m: any) => m.name).join(", ")}
                          </p>
                        )}
                        {item.note && (
                          <p className="text-[10px] text-muted-foreground/60 italic mt-0.5">
                            "{item.note}"
                          </p>
                        )}
                      </div>
                      {item.size && (
                        <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full shrink-0">
                          {item.size.name}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {order.notes && (
                  <div className="px-5 pb-3 flex items-start gap-1.5 text-xs text-muted-foreground italic">
                    <FileText className="h-3 w-3 mt-0.5 shrink-0" />
                    <span>{order.notes}</span>
                  </div>
                )}

                <div className="px-5 py-3 bg-secondary/20 border-t border-border/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      Payment
                    </span>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="0.00"
                        className="w-28 h-8 text-right bg-background border-none text-xs font-bold rounded-xl"
                        value={payments[order.id] ?? order.paymentAmount ?? ""}
                        onChange={(e) =>
                          setPayments((prev) => ({ ...prev, [order.id]: e.target.value }))
                        }
                        data-testid={`input-payment-${order.id}`}
                      />
                      <Button
                        size="sm"
                        className="h-8 px-3 text-[10px] font-bold rounded-xl"
                        onClick={() => handleUpdatePayment(order as any)}
                      >
                        Set
                      </Button>
                    </div>
                  </div>
                  {changeAmt > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                        Change
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm tabular-nums">
                        {formatCurrency(changeAmt, currency)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 border-t border-border/30">
                  <Button
                    variant="ghost"
                    className="h-12 rounded-none rounded-bl-3xl hover:bg-destructive/8 hover:text-destructive text-muted-foreground text-xs font-bold tracking-wide border-r border-border/30 disabled:opacity-40 disabled:cursor-not-allowed"
                    onClick={() => canVoidOrder && handleDiscard(order.id)}
                    disabled={!canVoidOrder || submittingRef.current.has(order.id)}
                    title={!canVoidOrder ? "You don't have permission to void orders" : undefined}
                    data-testid={`button-discard-${order.id}`}
                  >
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                    Discard
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-12 rounded-none rounded-br-3xl text-primary hover:bg-primary/8 text-xs font-bold tracking-wide"
                    onClick={() => handleComplete(order as any)}
                    disabled={completingOrders.has(order.id)}
                    data-testid={`button-finalize-${order.id}`}
                  >
                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                    Finalize
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
