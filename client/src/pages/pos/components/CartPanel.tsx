import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { parseNumeric, formatCurrency } from "@/lib/format";
import { hapticLight } from "@/lib/haptics";
import {
  ShoppingCart,
  NotebookPen,
  Minus,
  Plus,
  Trash2,
  UserCircle2,
  X,
  Utensils,
  ShoppingBag,
  Truck,
  CheckCircle2,
  Percent,
  Star,
  Delete,
  Scissors,
} from "lucide-react";
import type { PosController } from "../hooks/use-pos-controller";

export function CartPanel({ ctl }: { ctl: PosController }) {
  const {
    settings,
    createPending,
    posAction,
    cartLabel,
    t,
    isFoodBeverage,
    isCafeStyle,
    canSplitBill,
    cart,
    updateQuantity,
    removeFromCart,
    updateNote,
    discount,
    setDiscount,
    paymentMethod,
    setPaymentMethod,
    paymentAmount,
    setPaymentAmount,
    receiptName,
    setReceiptName,
    issueWifi,
    setIssueWifi,
    orderType,
    setOrderType,
    deliveryAddress,
    setDeliveryAddress,
    setShowBillSplit,
    scPwdType,
    setScPwdType,
    scPwdId,
    setScPwdId,
    paymentInputRef,
    setIsPaymentFocused,
    showNumpad,
    setShowNumpad,
    selectedCustomer,
    setSelectedCustomer,
    setShowCustomerPicker,
    discountCodeInput,
    setDiscountCodeInput,
    appliedCode,
    setAppliedCode,
    paymentMethods,
    isCashPayment,
    currency,
    isScPwd,
    loyaltyPointsToRedeem,
    setLoyaltyPointsToRedeem,
    loyaltyDiscount,
    subtotal,
    tax,
    taxRate,
    total,
    scPwdDiscount,
    maxRedeemablePoints,
    quickAmounts,
    changeAmount,
    validateDiscountMutation,
    handleCheckout,
  } = ctl;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
        <div className="space-y-1.5 pb-1">
          {cart.length === 0 ? (
            <div className="h-full min-h-[120px] flex flex-col items-center justify-center text-muted-foreground/50 gap-2">
              <ShoppingCart className="h-10 w-10" strokeWidth={1.2} />
              <p className="text-xs font-medium">
                {cartLabel} {t("pos.emptyCartSuffix")}
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const itemPrice =
                parseNumeric(item.size?.price || item.product.price) +
                (item.modifiers || []).reduce((sum, m) => sum + parseNumeric(m.price), 0);
              return (
                <div
                  key={item.cartId}
                  className="flex items-center gap-2 px-2.5 py-1.5 bg-secondary/50 dark:bg-secondary/30 rounded-xl border border-border/30 item-enter"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs leading-tight truncate">
                      {item.product.name}
                      {item.size && (
                        <span className="ml-1 text-[9px] font-medium text-muted-foreground bg-secondary px-1 py-0.5 rounded">
                          {item.size.name}
                        </span>
                      )}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <p className="text-primary font-bold text-xs tabular-nums">
                        {formatCurrency(itemPrice, currency)}
                      </p>
                      <NotebookPen className="h-2.5 w-2.5 text-muted-foreground/30 shrink-0" />
                      <input
                        type="text"
                        value={item.note || ""}
                        onChange={(e) => updateNote(item.cartId, e.target.value)}
                        placeholder={t("pos.noteShort")}
                        className="flex-1 text-[10px] bg-transparent border-none outline-none text-muted-foreground placeholder:text-muted-foreground/30 font-medium min-w-0"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <div className="flex items-center bg-background/80 dark:bg-background/40 rounded-lg border border-border/40 overflow-hidden">
                      <button
                        className="h-6 w-6 flex items-center justify-center text-muted-foreground hover:text-foreground active:scale-90 transition-all"
                        onClick={() => updateQuantity(item.cartId, -1)}
                        aria-label={`Decrease quantity of ${item.product.name}`}
                        data-testid={`button-decrease-${item.cartId}`}
                      >
                        <Minus className="h-2.5 w-2.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        className="h-6 w-6 flex items-center justify-center text-muted-foreground hover:text-foreground active:scale-90 transition-all"
                        onClick={() => updateQuantity(item.cartId, 1)}
                        aria-label={`Increase quantity of ${item.product.name}`}
                        data-testid={`button-increase-${item.cartId}`}
                      >
                        <Plus className="h-2.5 w-2.5" />
                      </button>
                    </div>
                    <button
                      className="h-6 w-6 flex items-center justify-center text-destructive/50 hover:text-destructive active:scale-90 transition-all"
                      onClick={() => {
                        removeFromCart(item.cartId);
                        hapticLight();
                      }}
                      aria-label={`Remove ${item.product.name} from cart`}
                      data-testid={`button-remove-${item.cartId}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {}
        <div className="pt-2 border-t border-border/50 space-y-1.5">
          {}
          {!isCafeStyle &&
            (selectedCustomer ? (
              <div className="flex items-center gap-2 bg-primary/8 rounded-xl px-2.5 py-1.5 border border-primary/15">
                <UserCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold leading-none truncate">
                    {selectedCustomer.name}
                  </p>
                  {selectedCustomer.phone && (
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {selectedCustomer.phone}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="shrink-0 text-muted-foreground/50 hover:text-destructive transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowCustomerPicker(true)}
                className="w-full flex items-center gap-2 text-xs text-muted-foreground/60 hover:text-foreground bg-secondary/40 rounded-xl px-3 py-1.5 border border-border/40 hover:border-border transition-all"
                data-testid="button-select-customer"
              >
                <UserCircle2 className="h-3.5 w-3.5" />
                <span>{t("pos.addCustomer")}</span>
              </button>
            ))}

          {}
          {!selectedCustomer && (
            <Input
              type="text"
              value={receiptName}
              onChange={(e) => setReceiptName(e.target.value.slice(0, 40))}
              placeholder={t("pos.nameOnReceipt")}
              className="h-8 rounded-xl bg-secondary/60 border-none text-xs"
              data-testid="input-receipt-name"
            />
          )}

          {}
          {isFoodBeverage && (
            <>
              <div
                className="flex gap-1 bg-secondary/60 rounded-xl p-1"
                data-testid="order-type-toggle"
              >
                <button
                  onClick={() => setOrderType("dine_in")}
                  data-testid="button-order-type-dine-in"
                  className={[
                    "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all",
                    orderType === "dine_in"
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  <Utensils className="h-3 w-3" />
                  Dine In
                </button>
                <button
                  onClick={() => setOrderType("takeout")}
                  data-testid="button-order-type-takeout"
                  className={[
                    "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all",
                    orderType === "takeout"
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  <ShoppingBag className="h-3 w-3" />
                  Takeout
                </button>
                <button
                  onClick={() => setOrderType("delivery")}
                  data-testid="button-order-type-delivery"
                  className={[
                    "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all",
                    orderType === "delivery"
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  <Truck className="h-3 w-3" />
                  Delivery
                </button>
              </div>

              {}
              {orderType === "delivery" && (
                <Input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value.slice(0, 120))}
                  placeholder="Delivery address (optional)"
                  className="h-8 rounded-xl bg-secondary/60 border-none text-xs"
                  data-testid="input-delivery-address"
                />
              )}
            </>
          )}

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{t("pos.subtotal")}</span>
            <span className="tabular-nums">{formatCurrency(subtotal, currency)}</span>
          </div>
          {taxRate > 0 && (
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                {t("pos.vat")} ({taxRate}%)
              </span>
              <span className="tabular-nums">{formatCurrency(tax, currency)}</span>
            </div>
          )}

          {}
          {appliedCode ? (
            <div className="flex items-center justify-between gap-2 bg-rose-500/8 rounded-xl px-2.5 py-1.5 border border-rose-500/15">
              <div className="flex items-center gap-1.5 min-w-0">
                <CheckCircle2 className="h-3 w-3 text-rose-500 shrink-0" />
                <code className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400">
                  {appliedCode.code}
                </code>
                <span className="text-[11px] text-rose-500/70">
                  -{formatCurrency(appliedCode.discountAmount, currency)}
                </span>
              </div>
              <button
                onClick={() => {
                  setAppliedCode(null);
                  setDiscount(0);
                  setDiscountCodeInput("");
                }}
                className="text-muted-foreground/40 hover:text-destructive shrink-0"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <div className="flex gap-1.5">
              <div className="flex-1 relative">
                <Percent className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground/40" />
                <input
                  type="text"
                  value={discountCodeInput}
                  onChange={(e) => setDiscountCodeInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && discountCodeInput.trim()) {
                      validateDiscountMutation.mutate({
                        code: discountCodeInput.trim(),
                        orderTotal: subtotal,
                      });
                    }
                  }}
                  placeholder={t("pos.discountCode")}
                  className="w-full h-8 rounded-xl bg-secondary/60 border border-border/40 pl-7 pr-2 text-[11px] font-mono font-semibold uppercase outline-none focus:border-primary/40 transition-colors"
                  data-testid="input-discount-code-pos"
                />
              </div>
              <button
                onClick={() => {
                  if (discountCodeInput.trim()) {
                    validateDiscountMutation.mutate({
                      code: discountCodeInput.trim(),
                      orderTotal: subtotal,
                    });
                  }
                }}
                disabled={!discountCodeInput.trim() || validateDiscountMutation.isPending}
                className="h-8 px-2.5 rounded-xl bg-primary/10 text-primary text-[11px] font-bold border border-primary/20 hover:bg-primary/20 transition-all disabled:opacity-40"
                data-testid="button-apply-discount-code"
              >
                {validateDiscountMutation.isPending ? "..." : t("pos.apply")}
              </button>
            </div>
          )}

          {}
          {!appliedCode && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-muted-foreground shrink-0">SC/PWD</span>
                {(["none", "sc", "pwd"] as const).map((scpwd) => (
                  <button
                    key={scpwd}
                    onClick={() => {
                      setScPwdType(scpwd);
                      if (scpwd !== "none") setDiscount(0);
                    }}
                    className={[
                      "flex-1 h-7 rounded-xl border text-[10px] font-bold transition-all active:scale-95",
                      scPwdType === scpwd
                        ? scpwd !== "none"
                          ? "bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-400"
                          : "bg-primary/15 border-primary/30 text-primary"
                        : "bg-secondary/80 border-border/40 hover:bg-secondary text-muted-foreground",
                    ].join(" ")}
                    data-testid={`button-scpwd-${scpwd}`}
                  >
                    {scpwd === "none" ? t("pos.none") : scpwd.toUpperCase()}
                  </button>
                ))}
              </div>
              {isScPwd && (
                <Input
                  value={scPwdId}
                  onChange={(e) => setScPwdId(e.target.value)}
                  placeholder={`${scPwdType === "sc" ? t("pos.seniorCitizen") : "PWD"} ${t("pos.scPwdId")}`}
                  className="h-8 rounded-xl bg-secondary/60 border border-border/40 text-xs"
                  data-testid="input-scpwd-id"
                />
              )}
            </div>
          )}

          {isScPwd && (
            <div className="flex justify-between text-xs text-amber-600 dark:text-amber-400">
              <span>
                {scPwdType === "sc" ? t("pos.seniorCitizen") : "PWD"} {t("pos.scPwdDiscount20")}
              </span>
              <span className="tabular-nums font-semibold">
                -{formatCurrency(scPwdDiscount, currency)}
              </span>
            </div>
          )}
          {!isScPwd && discount > 0 && (
            <div className="flex justify-between text-xs text-rose-600 dark:text-rose-400">
              <span>{t("pos.discount")}</span>
              <span className="tabular-nums font-semibold">
                -{formatCurrency(discount, currency)}
              </span>
            </div>
          )}

          {}
          {selectedCustomer && (selectedCustomer.loyaltyPoints ?? 0) > 0 && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 min-w-0">
                <Star className="h-3 w-3 text-amber-500 shrink-0" />
                <span className="text-xs font-medium truncate">
                  {t("pos.loyalty")} ({selectedCustomer.loyaltyPoints} {t("pos.pts")})
                </span>
                {maxRedeemablePoints > 0 && (
                  <button
                    onClick={() => setLoyaltyPointsToRedeem(maxRedeemablePoints)}
                    className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline shrink-0"
                    data-testid="button-redeem-all-points"
                  >
                    {t("pos.max")}
                  </button>
                )}
              </div>
              <Input
                type="number"
                min={0}
                max={maxRedeemablePoints}
                className="w-20 h-7 text-right bg-secondary/60 border-none rounded-xl text-xs font-semibold shrink-0"
                value={loyaltyPointsToRedeem || ""}
                onChange={(e) =>
                  setLoyaltyPointsToRedeem(
                    Math.min(Number(e.target.value) || 0, maxRedeemablePoints),
                  )
                }
                placeholder="0"
                data-testid="input-loyalty-points-redeem"
              />
            </div>
          )}

          {loyaltyDiscount > 0 && (
            <div className="flex justify-between text-xs text-amber-600 dark:text-amber-400">
              <span>
                {t("pos.loyalty")} ({loyaltyPointsToRedeem} {t("pos.pts")})
              </span>
              <span className="tabular-nums font-semibold">
                -{formatCurrency(loyaltyDiscount, currency)}
              </span>
            </div>
          )}

          {((settings as any)?.wifiSsid || (settings as any)?.wifiPassword) && (
            <label
              className="flex items-center justify-between text-xs gap-2 cursor-pointer"
              data-testid="toggle-wifi-voucher"
            >
              <span className="font-medium text-muted-foreground">{t("pos.wifiVoucher")}</span>
              <input
                type="checkbox"
                checked={issueWifi}
                onChange={(e) => setIssueWifi(e.target.checked)}
                className="h-3.5 w-3.5 accent-primary"
              />
            </label>
          )}

          <div className="flex justify-between items-center pt-1 border-t border-border/50">
            <span className="text-sm font-bold">{t("pos.total")}</span>
            <span className="text-lg font-black text-primary tabular-nums">
              {formatCurrency(Math.max(0, total), currency)}
            </span>
          </div>

          {isCashPayment && (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium shrink-0 text-muted-foreground">
                  {t("pos.paid")}
                </span>

                {}
                <Input
                  ref={paymentInputRef}
                  type="number"
                  className="w-28 h-8 text-right bg-secondary/60 border-none rounded-xl text-sm font-bold tabular-nums md:hidden"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  onFocus={() => setIsPaymentFocused(true)}
                  onBlur={() => setIsPaymentFocused(false)}
                  placeholder="0.00"
                />

                {}
                <div className="hidden md:block">
                  <Popover
                    open={showNumpad}
                    onOpenChange={(open) => {
                      setShowNumpad(open);
                      setIsPaymentFocused(open);
                    }}
                  >
                    <PopoverTrigger asChild>
                      <button
                        className="w-28 h-8 px-3 text-right bg-secondary/60 rounded-xl text-sm font-bold tabular-nums hover:bg-secondary transition-colors border border-transparent hover:border-border/40"
                        data-testid="button-numpad-trigger"
                      >
                        <span
                          className={paymentAmount ? "text-foreground" : "text-muted-foreground/40"}
                        >
                          {paymentAmount || "0.00"}
                        </span>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      side="top"
                      align="end"
                      className="w-52 p-3 rounded-2xl shadow-xl border border-border/40"
                      onOpenAutoFocus={(e) => e.preventDefault()}
                    >
                      <div className="bg-secondary/60 rounded-xl px-3 py-2 mb-2.5 text-right">
                        <p className="text-2xl font-black tabular-nums leading-none">
                          {paymentAmount || "0"}
                        </p>
                        {changeAmount > 0 && (
                          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-1">
                            Change: {formatCurrency(changeAmount, currency)}
                          </p>
                        )}
                      </div>

                      {total > 0 && (
                        <button
                          onClick={() => setPaymentAmount(total.toFixed(2))}
                          className="w-full h-8 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold mb-2 hover:bg-emerald-500/20 transition-all"
                          data-testid="button-numpad-exact"
                        >
                          {t("pos.exact")} — {formatCurrency(total, currency)}
                        </button>
                      )}

                      <div className="grid grid-cols-3 gap-1.5">
                        {["7", "8", "9", "4", "5", "6", "1", "2", "3", ".", "0", "backspace"].map(
                          (key) => (
                            <button
                              key={key}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                if (key === "backspace") {
                                  setPaymentAmount((p) => p.slice(0, -1));
                                } else if (key === ".") {
                                  setPaymentAmount((p) => (p.includes(".") ? p : (p || "0") + "."));
                                } else {
                                  setPaymentAmount((p) => (p === "0" ? key : p + key));
                                }
                              }}
                              className={[
                                "h-11 rounded-xl font-bold text-sm flex items-center justify-center transition-all active:scale-95 select-none",
                                key === "backspace"
                                  ? "bg-destructive/8 text-destructive/70 hover:bg-destructive/15"
                                  : "bg-secondary/80 hover:bg-secondary border border-border/30",
                              ].join(" ")}
                              data-testid={`numpad-key-${key}`}
                            >
                              {key === "backspace" ? <Delete className="h-4 w-4" /> : key}
                            </button>
                          ),
                        )}
                      </div>

                      <button
                        onClick={() => setShowNumpad(false)}
                        className="w-full h-9 rounded-xl bg-primary text-white font-bold text-sm mt-2 hover:opacity-90 transition-all active:scale-[0.98]"
                        data-testid="button-numpad-done"
                      >
                        {t("pos.done")}
                      </button>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {total > 0 && (
                <div className="flex gap-1">
                  <button
                    onClick={() => setPaymentAmount(total.toFixed(2))}
                    className="flex-1 h-7 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-bold hover:bg-emerald-500/20 transition-all active:scale-95"
                    data-testid="button-quick-exact"
                  >
                    {t("pos.exact")}
                  </button>
                  {quickAmounts.map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setPaymentAmount(amount.toString())}
                      className="flex-1 h-7 rounded-xl bg-secondary/80 border border-border/40 text-[10px] font-bold hover:bg-secondary transition-all active:scale-95 tabular-nums"
                      data-testid={`button-quick-${amount}`}
                    >
                      {currency}
                      {amount}
                    </button>
                  ))}
                </div>
              )}

              {changeAmount > 0 && (
                <div className="flex justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span>{t("pos.change")}</span>
                  <span className="tabular-nums">{formatCurrency(changeAmount, currency)}</span>
                </div>
              )}
            </>
          )}

          <Select value={paymentMethod} onValueChange={setPaymentMethod}>
            <SelectTrigger
              className="w-full h-8 bg-secondary/60 border-none rounded-xl text-xs font-medium"
              data-testid="select-payment-method"
            >
              <SelectValue placeholder={t("pos.paymentMethod")} />
            </SelectTrigger>
            <SelectContent>
              {paymentMethods.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {}
      <div className="shrink-0 pt-2 border-t border-border/40 space-y-1.5">
        {}
        {canSplitBill && cart.length >= 2 && (
          <button
            onClick={() => setShowBillSplit(true)}
            className="w-full h-8 rounded-xl border border-border/50 text-xs font-bold text-muted-foreground hover:text-foreground hover:border-border transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
            data-testid="button-split-bill"
          >
            <Scissors className="h-3 w-3" />
            Split Bill
          </button>
        )}
        <Button
          className={`w-full h-11 rounded-2xl font-bold text-white bg-primary hover:opacity-90 transition-all active:scale-[0.98] shiny-btn${cart.length > 0 && !createPending.isPending ? " checkout-pulse" : ""}`}
          onClick={handleCheckout}
          disabled={cart.length === 0 || createPending.isPending}
          data-testid="button-checkout"
        >
          {createPending.isPending
            ? t("pos.processing")
            : `${posAction} · ${formatCurrency(total, currency)}`}
        </Button>
      </div>
    </div>
  );
}
