export const BILLS = [1000, 500, 200, 100, 50, 20];

export const COINS = [10, 5, 1];

export const ALL_DENOMS = [...BILLS, ...COINS];

export const PAYMENT_LABEL: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  ewallet: "E-Wallet",
  gcash: "E-Wallet",
  maya: "E-Wallet",
  paymaya: "E-Wallet",
  credit: "Credit Card",
  debit: "Debit Card",
  online: "Online",
};

export const DISCOUNT_LABEL: Record<string, string> = {
  regular: "Regular",
  sc: "Senior Citizen (SC)",
  pwd: "Person w/ Disability (PWD)",
};

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];
