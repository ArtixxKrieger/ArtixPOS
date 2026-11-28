/**
 * Pure feature-flag types and defaults.
 *
 * Split out of `shared/schema.ts` so the client can read these without
 * importing the Drizzle table definitions (which pull `drizzle-orm` into the
 * browser bundle). `shared/schema.ts` re-exports all of it.
 */

export type PosFeatures = {
  setupComplete: boolean;

  takeout: boolean;
  delivery: boolean;
  barcodeScanning: boolean;
  receiptName: boolean;
  customerAccounts: boolean;

  tables: boolean;
  kitchenDisplay: boolean;
  splitBill: boolean;
  loyalty: boolean;
};

export const PRO_POS_FEATURE_KEYS: (keyof PosFeatures)[] = [
  "tables",
  "kitchenDisplay",
  "splitBill",
  "loyalty",
];

export type NotificationPreferences = {
  poOverdueAlerts: boolean;
  productExpiryAlerts: boolean;
  branchOfflineAlerts: boolean;
  lowStockAlerts: boolean;
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  poOverdueAlerts: true,
  productExpiryAlerts: true,
  branchOfflineAlerts: true,
  lowStockAlerts: true,
};

export const DEFAULT_POS_FEATURES: PosFeatures = {
  setupComplete: false,
  takeout: true,
  delivery: false,
  barcodeScanning: true,
  receiptName: false,
  customerAccounts: true,
  tables: false,
  kitchenDisplay: false,
  splitBill: false,
  loyalty: false,
};
