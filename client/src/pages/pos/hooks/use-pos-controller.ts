import { type SplitPortion } from "@/components/bill-split-dialog";
import { type ReceiptData } from "@/components/receipt-modal";
import { CAFE_STYLE_BUSINESS_SUBTYPES, DEFAULT_PAYMENT_METHODS } from "@/constants/pos";
import { useBarcodeScanner } from "@/hooks/use-barcode-scanner";
import { useBusinessTerminology } from "@/hooks/use-branch-business";
import { useCart, type CartItem } from "@/hooks/use-cart";
import { useCartTotals } from "@/hooks/use-cart-totals";
import { useDebounce } from "@/hooks/use-debounce";
import { useMilestones, addToTodayTotal } from "@/hooks/use-milestones";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCreatePendingOrder, usePendingOrders } from "@/hooks/use-pending-orders";
import { useProducts } from "@/hooks/use-products";
import { useSettings } from "@/hooks/use-settings";
import { getBusinessFeatures } from "@/lib/business-features";
import { parseNumeric, formatCurrency } from "@/lib/format";
import { hapticMilestone, hapticLight, hapticSuccess } from "@/lib/haptics";
import { isNetworkError, queueMutation } from "@/lib/offline-db";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { playMilestone, playAddItem, playCheckout } from "@/lib/sounds";
import { type Product, type Customer } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { nanoid } from "nanoid";
import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useGridCols } from "./use-grid-cols";
import { getQuickAmounts, isDuplicateCheckout } from "../utils";

export function usePosController() {
  const { data: products = [], isLoading: _isLoading } = useProducts();

  const { data: settings } = useSettings();

  const createPending = useCreatePendingOrder();

  const { data: pendingOrders = [] } = usePendingOrders();

  const pendingCount = (pendingOrders as any[]).filter((o: any) => o.status !== "paid").length;

  const [, setLocation] = useLocation();

  const isMobile = useIsMobile();

  const { showBarcode } = getBusinessFeatures(
    (settings as any)?.businessType,
    (settings as any)?.businessSubType,
  );

  const { posAction, cartLabel, addToCartLabel, productPlural } = useBusinessTerminology();

  const { t } = useTranslation();

  const businessSubType = (settings as any)?.businessSubType;

  const isFoodBeverage = (settings as any)?.businessType === "food_beverage";

  const isCafeStyle =
    isFoodBeverage && (CAFE_STYLE_BUSINESS_SUBTYPES as readonly string[]).includes(businessSubType);

  const canSplitBill =
    isFoodBeverage && (businessSubType === "restaurant" || businessSubType === "bar");

  const {
    cart,
    cartCount,
    addToCart,
    updateQuantity,
    removeFromCart,
    undoLastRemove,
    lastRemoved,
    updateNote,
    replaceCart,
    clearCart,
  } = useCart();

  const [milestone, setMilestone] = useState<{ label: string; emoji: string } | null>(null);

  const [saleFlash, setSaleFlash] = useState<{ amount: string; key: number } | null>(null);

  const sessionFrequency = useRef<Map<number, number>>(new Map());

  const [freqVersion, setFreqVersion] = useState(0);

  const { check: checkMilestone } = useMilestones(
    useCallback((label: string, emoji: string) => {
      setMilestone({ label, emoji });
      playMilestone();
      hapticMilestone();
      setTimeout(() => setMilestone(null), 3600);
    }, []),
    settings?.currency || "",
  );

  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search);

  const [category, setCategory] = useState<string>("all");

  const [discount, setDiscount] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState("cash");

  const [paymentAmount, setPaymentAmount] = useState<string>("");

  const [cartOpen, setCartOpen] = useState(false);

  const [pillBouncing, setPillBouncing] = useState(false);

  const prevCartCountRef = useRef(0);

  // Guards against a double-tap on "Complete Order". The cart is cleared
  // synchronously inside handleCheckout but React may not have re-rendered
  // before the second tap lands, so the button's disabled state can't be
  // trusted on its own — and two taps mean two orders and two sales.
  const lastSubmitRef = useRef<{ signature: string; at: number } | null>(null);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setPillBouncing(false);
      requestAnimationFrame(() => setPillBouncing(true));
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  const [receiptName, setReceiptName] = useState<string>("");

  const [issueWifi, setIssueWifi] = useState<boolean>(false);

  const [orderType, setOrderType] = useState<"dine_in" | "takeout" | "delivery">("dine_in");

  const [deliveryAddress, setDeliveryAddress] = useState<string>("");

  const [showBillSplit, setShowBillSplit] = useState(false);

  const [scPwdType, setScPwdType] = useState<"none" | "sc" | "pwd">("none");

  const [scPwdId, setScPwdId] = useState<string>("");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [tempSize, setTempSize] = useState<{ name: string; price: string } | null>(null);

  const [tempNote, setTempNote] = useState("");

  const paymentInputRef = useRef<HTMLInputElement>(null);

  const [isPaymentFocused, setIsPaymentFocused] = useState(false);

  const [showNumpad, setShowNumpad] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const [customerSearch, setCustomerSearch] = useState("");

  const [showCustomerPicker, setShowCustomerPicker] = useState(false);

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
    select: (d: any) => (Array.isArray(d) ? d : []),
  });

  const [discountCodeInput, setDiscountCodeInput] = useState("");

  const [appliedCode, setAppliedCode] = useState<{
    code: string;
    discountAmount: number;
    type: string;
  } | null>(null);

  const [barcodeInput, setBarcodeInput] = useState("");

  const [scanFlash, setScanFlash] = useState(false);

  const barcodeRef = useRef<HTMLInputElement>(null);

  const [showCameraScanner, setShowCameraScanner] = useState(false);

  const [quickAddBarcode, setQuickAddBarcode] = useState<string | null>(null);

  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);

  const [showReceipt, setShowReceipt] = useState(false);

  const [autoPrintReceipt, setAutoPrintReceipt] = useState(false);

  const resetOrderFields = useCallback(() => {
    setDiscount(0);
    setAppliedCode(null);
    setDiscountCodeInput("");
    setSelectedCustomer(null);
    setLoyaltyPointsToRedeem(0);
    setPaymentAmount("");
    setReceiptName("");
    setIssueWifi(false);
    setScPwdType("none");
    setScPwdId("");
    setOrderType("dine_in");
    setDeliveryAddress("");
    setShowBillSplit(false);
    setCartOpen(false);
    setShowNumpad(false);
    setIsPaymentFocused(false);
  }, []);

  const hadCartItemsRef = useRef(false);

  useEffect(() => {
    if (cart.length > 0) {
      hadCartItemsRef.current = true;
      return;
    }

    if (hadCartItemsRef.current) {
      hadCartItemsRef.current = false;
      resetOrderFields();
    }
  }, [cart.length, resetOrderFields]);

  const paymentMethods: { id: string; label: string; isCash: boolean }[] = (settings as any)
    ?.paymentMethods?.length
    ? (settings as any).paymentMethods
    : DEFAULT_PAYMENT_METHODS;

  const selectedPaymentDef =
    paymentMethods.find((m) => m.id === paymentMethod) ?? paymentMethods[0];

  const isCashPayment = selectedPaymentDef?.isCash ?? false;

  const currency = settings?.currency || "₱";

  const globalTaxRate = parseNumeric(settings?.taxRate || 0);

  const isScPwd = scPwdType !== "none";

  const loyaltyRedemptionRate = parseNumeric(settings?.loyaltyRedemptionRate || "100");

  const [loyaltyPointsToRedeem, setLoyaltyPointsToRedeem] = useState(0);

  // Guard against division by zero if loyaltyRedemptionRate is misconfigured
  // as 0 — that would produce Infinity, turning the cart total into -Infinity.
  const loyaltyDiscount =
    selectedCustomer && loyaltyPointsToRedeem > 0 && !isScPwd && loyaltyRedemptionRate > 0
      ? loyaltyPointsToRedeem / loyaltyRedemptionRate
      : 0;

  const { subtotal, tax, taxRate, total, effectiveDiscount, discountedSubtotal, scPwdDiscount } =
    useCartTotals({ cart, discount, loyaltyDiscount, globalTaxRate, isScPwd });

  const maxRedeemablePoints = selectedCustomer
    ? Math.min(selectedCustomer.loyaltyPoints ?? 0, Math.floor(subtotal * loyaltyRedemptionRate))
    : 0;

  const quickAmounts = useMemo(() => getQuickAmounts(total), [total]);

  const numericPayment = isCashPayment ? parseNumeric(paymentAmount || "0") : total;

  const changeAmount = isCashPayment ? Math.max(0, numericPayment - total) : 0;

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category || "General"));
    return ["all", ...Array.from(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchCat = category === "all" || p.category === category;
      return matchSearch && matchCat;
    });

    if (!debouncedSearch && sessionFrequency.current.size > 0) {
      return [...list].sort(
        (a, b) =>
          (sessionFrequency.current.get(b.id) ?? 0) - (sessionFrequency.current.get(a.id) ?? 0),
      );
    }
    return list;
  }, [products, debouncedSearch, category, freqVersion]);

  const productScrollRef = useRef<HTMLDivElement>(null);

  const cols = useGridCols();

  const rowCount = Math.ceil(filteredProducts.length / cols);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => productScrollRef.current,
    estimateSize: () => 260,
    overscan: 3,
  });

  useEffect(() => {
    productScrollRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [debouncedSearch, category]);

  const handleProductClick = useCallback(
    (product: Product) => {
      if (Array.isArray(product.sizes) && product.sizes.length > 0) {
        setSelectedProduct(product);
        setTempSize(product.sizes[0] || null);
      } else {
        addToCart(product);

        playAddItem();
        hapticLight();

        sessionFrequency.current.set(
          product.id,
          (sessionFrequency.current.get(product.id) ?? 0) + 1,
        );
        setFreqVersion((v) => v + 1);
        setSelectedProduct(null);
        setTempSize(null);
        setTempNote("");
      }
    },
    [addToCart],
  );

  const handleProductClickRef = useRef(handleProductClick);

  useEffect(() => {
    handleProductClickRef.current = handleProductClick;
  }, [handleProductClick]);

  const barcodeLookupMutation = useMutation({
    mutationFn: (barcode: string) =>
      apiRequest("GET", `/api/products/barcode/${encodeURIComponent(barcode)}`).then((r) =>
        r.json(),
      ),
    onSuccess: (product: Product) => {
      handleProductClickRef.current(product);
      setBarcodeInput("");
    },
    onError: (_err, barcode) => {
      setBarcodeInput("");
      setQuickAddBarcode(barcode);
    },
  });

  const handleBarcodeKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && barcodeInput.trim()) {
        barcodeLookupMutation.mutate(barcodeInput.trim());
      }
    },
    [barcodeInput, barcodeLookupMutation],
  );

  useBarcodeScanner({
    dedicatedInputRef: barcodeRef,
    onScanStart: useCallback(() => {
      setScanFlash(true);
      setTimeout(() => setScanFlash(false), 800);
    }, []),
    onScan: useCallback(
      (barcode: string) => barcodeLookupMutation.mutate(barcode),
      [barcodeLookupMutation],
    ),
  });

  const validateDiscountMutation = useMutation({
    mutationFn: (params: { code: string; orderTotal: number }) =>
      apiRequest("POST", "/api/discount-codes/validate", params).then((r) => r.json()),
    onSuccess: (data: any) => {
      setAppliedCode({ code: data.code, discountAmount: data.discountAmount, type: data.type });
      setDiscount(data.discountAmount);
    },
    onError: async (err: any) => {
      const msg = await err?.response
        ?.json?.()
        .then((d: any) => d.message)
        .catch(() => null);
    },
  });

  useEffect(() => {
    if (!isCashPayment) setPaymentAmount(total.toString());
  }, [isCashPayment, total]);

  useEffect(() => {
    if (isCashPayment && isPaymentFocused && paymentInputRef.current) {
      paymentInputRef.current.focus({ preventScroll: true });
    }
  }, [cart, discount, isCashPayment]);

  const reorderConsumedRef = useRef(false);

  useEffect(() => {
    if (reorderConsumedRef.current) return;
    if (products.length === 0) return;
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem("pos:reorder");
    } catch {
      return;
    }
    if (!raw) return;
    reorderConsumedRef.current = true;
    try {
      sessionStorage.removeItem("pos:reorder");
    } catch {}

    let payload: { customerId?: number; customerName?: string; items?: any[] } | null = null;
    try {
      payload = JSON.parse(raw);
    } catch {
      return;
    }
    if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) return;

    const productById = new Map(products.map((p) => [p.id, p]));
    const productByName = new Map(products.map((p) => [p.name.toLowerCase(), p]));

    const restored: CartItem[] = [];
    let missing = 0;
    for (const it of payload.items) {
      const stored = it?.product ?? {};
      const live =
        (stored.id != null && productById.get(stored.id)) ||
        (stored.name && productByName.get(String(stored.name).toLowerCase())) ||
        null;
      const productToUse: Product | null =
        live ?? (stored.id && stored.name && stored.price ? (stored as Product) : null);
      if (!productToUse) {
        missing++;
        continue;
      }
      restored.push({
        cartId: nanoid(),
        product: productToUse,
        quantity: Math.max(1, Number(it?.quantity) || 1),
        size: it?.size?.name
          ? { name: String(it.size.name), price: String(it.size.price ?? "0") }
          : undefined,
        modifiers: Array.isArray(it?.modifiers)
          ? it.modifiers
              .map((m: any) => ({ name: String(m?.name ?? ""), price: String(m?.price ?? "0") }))
              .filter((m: any) => m.name)
          : [],
        note: it?.note ? String(it.note) : undefined,
      });
    }

    if (restored.length === 0) {
      return;
    }

    replaceCart(restored);

    if (payload.customerId != null) {
      const c = customers.find((x) => x.id === payload!.customerId) ?? null;
      if (c) setSelectedCustomer(c);
    }

    setCartOpen(true);
  }, [products, customers, replaceCart]);

  const handleCheckout = useCallback(() => {
    if (cart.length === 0) return;
    const actualTotal = Math.max(0, total);

    if (isCashPayment && numericPayment < actualTotal) {
      return;
    }

    // Same cart submitted twice inside the double-tap window → ignore. A new
    // order has a different signature, so fast back-to-back sales still work.
    const signature = `${cart.map((i) => `${i.cartId}:${i.quantity}`).join("|")}@${actualTotal}`;
    if (isDuplicateCheckout(lastSubmitRef.current, signature, Date.now())) return;
    lastSubmitRef.current = { signature, at: Date.now() };

    const loyaltyPointsPerUnit = parseNumeric(settings?.loyaltyPointsPerUnit || "1");
    const pointsEarned = Math.floor(subtotal * loyaltyPointsPerUnit);

    const idempotencyKey = nanoid();

    const orderData = {
      items: cart,
      subtotal: subtotal.toString(),
      tax: tax.toString(),
      discount: effectiveDiscount.toString(),
      discountCode: isScPwd ? null : (appliedCode?.code ?? null),
      loyaltyDiscount: loyaltyDiscount.toString(),
      total: actualTotal.toString(),
      paymentAmount: numericPayment.toString(),
      changeAmount: changeAmount.toString(),
      status: !isCashPayment || numericPayment >= actualTotal ? "paid" : "unpaid",
      paymentMethod,
      customerId: selectedCustomer?.id ?? null,
      customerName: !selectedCustomer && receiptName.trim() ? receiptName.trim() : null,
      loyaltyPointsUsed: loyaltyPointsToRedeem,
      loyaltyPointsEarned: selectedCustomer ? pointsEarned : 0,
      discountType: isScPwd ? scPwdType : "regular",
      scPwdId: isScPwd && scPwdId.trim() ? scPwdId.trim() : null,
      vatableSales: (!isScPwd ? discountedSubtotal : 0).toString(),
      vatExemptSales: (isScPwd ? discountedSubtotal : 0).toString(),
      zeroRatedSales: "0",
      orderType: isFoodBeverage ? orderType : null,
      deliveryAddress:
        isFoodBeverage && orderType === "delivery" && deliveryAddress.trim()
          ? deliveryAddress.trim()
          : null,
      deferSale: isFoodBeverage,
    };

    const snapshotCart = [...cart];
    const snapshotCustomer = selectedCustomer;
    const snapshotName = !selectedCustomer && receiptName.trim() ? receiptName.trim() : undefined;
    const snapshotIssueWifi = issueWifi;
    const snapshotDiscount = discount;
    const snapshotAppliedCode = appliedCode;
    const snapshotLoyaltyPointsToRedeem = loyaltyPointsToRedeem;
    const snapshotScPwdType = scPwdType;
    const snapshotScPwdId = scPwdId;
    const wifiSsid = (settings as any)?.wifiSsid as string | undefined;
    const wifiPassword = (settings as any)?.wifiPassword as string | undefined;
    const wifiDuration = parseNumeric((settings as any)?.wifiDurationMinutes ?? 60) || 60;

    const optimisticReceipt: ReceiptData = {
      items: snapshotCart,
      subtotal,
      tax,
      discount: effectiveDiscount,
      loyaltyDiscount,
      total: actualTotal,
      paymentMethod,
      paymentAmount: numericPayment,
      changeAmount,
      customerName: snapshotCustomer?.name ?? snapshotName,
      storeName: (settings as any)?.storeName,
      receiptFooter: (settings as any)?.receiptFooter,
      currency,
      taxRate: globalTaxRate,
      discountCode: snapshotScPwdType !== "none" ? null : (snapshotAppliedCode?.code ?? null),
      loyaltyPointsEarned: snapshotCustomer && pointsEarned > 0 ? pointsEarned : undefined,
      orderNumber: null,
      orNumber: undefined,
      discountType: snapshotScPwdType !== "none" ? snapshotScPwdType : "regular",
      scPwdId:
        snapshotScPwdType !== "none" && snapshotScPwdId.trim() ? snapshotScPwdId.trim() : undefined,
      vatableSales: snapshotScPwdType === "none" ? discountedSubtotal : 0,
      vatExemptSales: snapshotScPwdType !== "none" ? discountedSubtotal : 0,
    };
    setReceiptData(optimisticReceipt);
    setAutoPrintReceipt(false);
    setShowReceipt(true);

    playCheckout();
    hapticSuccess();
    setSaleFlash({ amount: formatCurrency(Math.max(0, total), currency), key: Date.now() });

    clearCart();
    resetOrderFields();

    createPending.mutate({ ...orderData, idempotencyKey } as any, {
      onSuccess: async (result) => {
        setReceiptData((prev) =>
          prev
            ? {
                ...prev,
                orderNumber: (result as any)?.orderNumber ?? null,
                orNumber: (result as any)?.orNumber ?? (result as any)?.receiptNumber ?? null,
              }
            : prev,
        );
        setAutoPrintReceipt(true);

        // Pending orders do NOT update dashboard/sales/customers —
        // those only update when finalized from the Pending Orders page.
        const newDailyTotal = addToTodayTotal(total);
        checkMilestone(newDailyTotal);

        if (snapshotCustomer) {
          const netDelta = pointsEarned - snapshotLoyaltyPointsToRedeem;
          if (netDelta !== 0) {
            apiRequest("POST", `/api/customers/${snapshotCustomer.id}/loyalty`, {
              delta: netDelta,
            }).catch((err) => {
              if (isNetworkError(err)) {
                queueMutation(
                  "POST",
                  `/api/customers/${snapshotCustomer.id}/loyalty`,
                  { delta: netDelta },
                  "loyalty",
                );
              } else {
              }
            });
          }
          queryClient.setQueryData<Customer[]>(["/api/customers"], (old) =>
            old
              ? old.map((c) =>
                  c.id === snapshotCustomer.id
                    ? { ...c, loyaltyPoints: (c.loyaltyPoints ?? 0) + netDelta }
                    : c,
                )
              : old,
          );
        }

        if (snapshotIssueWifi && (wifiSsid || wifiPassword)) {
          try {
            const res = await apiRequest("POST", "/api/wifi-vouchers", {
              durationMinutes: wifiDuration,
              customerName: snapshotName ?? snapshotCustomer?.name ?? null,
            });
            const v = await res.json();
            setReceiptData((prev) =>
              prev
                ? {
                    ...prev,
                    wifiVoucher: {
                      code: v.code,
                      durationMinutes: v.durationMinutes ?? wifiDuration,
                      ssid: wifiSsid,
                      password: wifiPassword,
                    },
                  }
                : prev,
            );
          } catch (e) {
            console.error("Failed to issue wifi voucher:", e);
          }
        }
      },

      onError: () => {
        replaceCart(snapshotCart);
        setDiscount(snapshotDiscount);
        setAppliedCode(snapshotAppliedCode);
        setSelectedCustomer(snapshotCustomer ?? null);
        setLoyaltyPointsToRedeem(snapshotLoyaltyPointsToRedeem);
        setIssueWifi(snapshotIssueWifi);
        setScPwdType(snapshotScPwdType);
        setScPwdId(snapshotScPwdId);
        setShowReceipt(false);
        setReceiptData(null);
        setAutoPrintReceipt(false);
      },
    });
  }, [
    cart,
    total,
    isCashPayment,
    numericPayment,
    currency,
    settings,
    subtotal,
    tax,
    effectiveDiscount,
    loyaltyDiscount,
    appliedCode,
    loyaltyPointsToRedeem,
    isScPwd,
    scPwdType,
    scPwdId,
    discountedSubtotal,
    globalTaxRate,
    changeAmount,
    paymentMethod,
    selectedCustomer,
    receiptName,
    issueWifi,
    discount,
    isFoodBeverage,
    orderType,
    deliveryAddress,
    clearCart,
    resetOrderFields,
    replaceCart,
    createPending,
    checkMilestone,
  ]);

  const filteredCustomers = customers
    .filter((c) =>
      customerSearch
        ? c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
          (c.phone && c.phone.includes(customerSearch))
        : true,
    )
    .slice(0, 8);

  const handleSplitByItems = useCallback(
    async (splits: SplitPortion[]) => {
      let succeeded = 0;
      for (const [idx, split] of splits.entries()) {
        try {
          await createPending.mutateAsync({
            items: split.items as any,
            subtotal: split.subtotal.toFixed(2),
            tax: split.tax.toFixed(2),
            total: split.total.toFixed(2),
            paymentAmount: split.total.toFixed(2),
            changeAmount: "0",
            discount: "0",
            loyaltyDiscount: "0",
            status: "paid",
            paymentMethod,
            orderType: isFoodBeverage ? orderType : null,
            notes: `Split bill — ${split.personLabel} (${idx + 1} of ${splits.length})`,
            deferSale: isFoodBeverage,
            // Each split needs its own idempotency key so a network retry
            // doesn't create duplicate orders for the same person.
            idempotencyKey: nanoid(),
          } as any);
          succeeded++;
        } catch {}
      }
      if (succeeded > 0) {
        clearCart();
      }
    },
    [createPending, paymentMethod, orderType, isFoodBeverage, clearCart],
  );

  return {
    products,
    _isLoading,
    settings,
    createPending,
    pendingOrders,
    pendingCount,
    setLocation,
    isMobile,
    showBarcode,
    posAction,
    cartLabel,
    addToCartLabel,
    productPlural,
    t,
    businessSubType,
    isFoodBeverage,
    isCafeStyle,
    canSplitBill,
    cart,
    cartCount,
    addToCart,
    updateQuantity,
    removeFromCart,
    undoLastRemove,
    lastRemoved,
    updateNote,
    replaceCart,
    clearCart,
    milestone,
    setMilestone,
    saleFlash,
    setSaleFlash,
    sessionFrequency,
    freqVersion,
    setFreqVersion,
    checkMilestone,
    search,
    setSearch,
    debouncedSearch,
    category,
    setCategory,
    discount,
    setDiscount,
    paymentMethod,
    setPaymentMethod,
    paymentAmount,
    setPaymentAmount,
    cartOpen,
    setCartOpen,
    pillBouncing,
    setPillBouncing,
    prevCartCountRef,
    receiptName,
    setReceiptName,
    issueWifi,
    setIssueWifi,
    orderType,
    setOrderType,
    deliveryAddress,
    setDeliveryAddress,
    showBillSplit,
    setShowBillSplit,
    scPwdType,
    setScPwdType,
    scPwdId,
    setScPwdId,
    selectedProduct,
    setSelectedProduct,
    tempSize,
    setTempSize,
    tempNote,
    setTempNote,
    paymentInputRef,
    isPaymentFocused,
    setIsPaymentFocused,
    showNumpad,
    setShowNumpad,
    selectedCustomer,
    setSelectedCustomer,
    customerSearch,
    setCustomerSearch,
    showCustomerPicker,
    setShowCustomerPicker,
    customers,
    discountCodeInput,
    setDiscountCodeInput,
    appliedCode,
    setAppliedCode,
    barcodeInput,
    setBarcodeInput,
    scanFlash,
    setScanFlash,
    barcodeRef,
    showCameraScanner,
    setShowCameraScanner,
    quickAddBarcode,
    setQuickAddBarcode,
    receiptData,
    setReceiptData,
    showReceipt,
    setShowReceipt,
    autoPrintReceipt,
    setAutoPrintReceipt,
    resetOrderFields,
    hadCartItemsRef,
    paymentMethods,
    selectedPaymentDef,
    isCashPayment,
    currency,
    globalTaxRate,
    isScPwd,
    loyaltyRedemptionRate,
    loyaltyPointsToRedeem,
    setLoyaltyPointsToRedeem,
    loyaltyDiscount,
    subtotal,
    tax,
    taxRate,
    total,
    effectiveDiscount,
    discountedSubtotal,
    scPwdDiscount,
    maxRedeemablePoints,
    quickAmounts,
    numericPayment,
    changeAmount,
    categories,
    filteredProducts,
    productScrollRef,
    cols,
    rowCount,
    rowVirtualizer,
    handleProductClick,
    handleProductClickRef,
    barcodeLookupMutation,
    handleBarcodeKeyDown,
    validateDiscountMutation,
    reorderConsumedRef,
    handleCheckout,
    filteredCustomers,
    handleSplitByItems,
  };
}

export type PosController = ReturnType<typeof usePosController>;
