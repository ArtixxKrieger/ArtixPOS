export function getQuickAmounts(total: number): number[] {
  const units = [5, 10, 20, 50, 100, 200, 500, 1000];
  const results: number[] = [];
  for (const unit of units) {
    const rounded = Math.ceil(total / unit) * unit;
    if (rounded > total && !results.includes(rounded) && results.length < 4) {
      results.push(rounded);
    }
  }
  return results;
}

export const CHECKOUT_DUPLICATE_WINDOW_MS = 2500;

export interface CheckoutSubmitStamp {
  signature: string;
  at: number;
}

/**
 * True when the exact same cart is being submitted again inside the
 * double-tap window. The cart is cleared synchronously on checkout but React
 * may not have re-rendered before the second tap lands, so the button's
 * disabled state can't be relied on — and two taps mean two orders, two sales.
 */
export function isDuplicateCheckout(
  last: CheckoutSubmitStamp | null | undefined,
  signature: string,
  now: number,
  windowMs: number = CHECKOUT_DUPLICATE_WINDOW_MS,
): boolean {
  if (!last || last.signature !== signature) return false;
  return now - last.at < windowMs;
}
