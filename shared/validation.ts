/**
 * Drizzle-free validation schemas.
 *
 * These live outside `shared/schema.ts` because that module instantiates 51
 * `pgTable()` definitions at import time, which drags `drizzle-orm` (~15 KB
 * gzip) into the browser bundle for any client file that needs one zod schema.
 * Everything here depends on zod alone, so the client can validate forms
 * without shipping database internals. `shared/schema.ts` re-exports all of
 * it, so server imports are unchanged.
 */
import { z } from "zod";

export const insertProductSchema = z.object({
  name: z.string().min(1),
  price: z.string().min(1),
  category: z.string().optional().nullable(),
  sku: z.string().optional().nullable(),
  barcode: z.string().optional().nullable(),
  taxRate: z.string().optional().nullable(),
  trackStock: z.boolean().optional().nullable(),
  stock: z.number().optional().nullable(),
  lowStockThreshold: z.number().optional().nullable(),
  hasSizes: z.boolean().optional().nullable(),
  hasModifiers: z.boolean().optional().nullable(),
  sizes: z
    .array(z.object({ name: z.string(), price: z.string() }))
    .optional()
    .nullable(),
  modifiers: z
    .array(z.object({ name: z.string(), price: z.string() }))
    .optional()
    .nullable(),
  branchId: z.number().optional().nullable(),
  expiryDate: z.string().optional().nullable(),
  batchNumber: z.string().optional().nullable(),
  requiresPrescription: z.boolean().optional().nullable(),
  genericName: z.string().optional().nullable(),
});

export const insertExpenseSchema = z.object({
  category: z.string().min(1),
  description: z.string().min(1),
  amount: z.string().min(1),
  branchId: z.number().optional().nullable(),
});

export const insertSaleSchema = z.object({
  items: z.array(z.any()),
  subtotal: z.string(),
  tax: z.string().optional(),
  discount: z.string().optional(),
  discountCode: z.string().optional().nullable(),
  loyaltyDiscount: z.string().optional(),
  tip: z.string().optional(),
  total: z.string(),
  paymentMethod: z.string().optional(),
  paymentAmount: z.string().optional().nullable(),
  changeAmount: z.string().optional().nullable(),
  customerId: z.number().optional().nullable(),
  customerName: z.string().optional().nullable(),
  tableId: z.number().optional().nullable(),
  cashierId: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  branchId: z.number().optional().nullable(),

  discountType: z.string().optional().nullable(),
  scPwdId: z.string().optional().nullable(),
  vatableSales: z.string().optional().nullable(),
  vatExemptSales: z.string().optional().nullable(),
  zeroRatedSales: z.string().optional().nullable(),
});

export const insertPendingOrderSchema = z.object({
  items: z.array(z.any()),
  subtotal: z.string(),
  tax: z.string().optional(),
  discount: z.string().optional(),
  discountCode: z.string().optional().nullable(),
  loyaltyDiscount: z.string().optional(),
  tip: z.string().optional(),
  total: z.string(),
  paymentMethod: z.string().optional(),
  paymentAmount: z.string().optional().nullable(),
  changeAmount: z.string().optional().nullable(),
  customerId: z.number().optional().nullable(),
  customerName: z.string().optional().nullable(),
  tableId: z.number().optional().nullable(),
  cashierId: z.string().optional().nullable(),
  orderNumber: z.number().optional().nullable(),
  kitchenStatus: z.string().optional(),
  status: z.string().optional(),
  notes: z.string().optional().nullable(),
  branchId: z.number().optional().nullable(),
  orderType: z.string().optional().nullable(),
  deliveryAddress: z.string().optional().nullable(),
});

export const insertUserSettingSchema = z.object({
  storeName: z.string().optional().nullable(),
  currency: z.string().optional().nullable(),
  taxRate: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  emailContact: z.string().optional().nullable(),
  receiptFooter: z.string().optional().nullable(),
  timezone: z.string().optional().nullable(),
  loyaltyPointsPerUnit: z.string().optional(),
  loyaltyRedemptionRate: z.string().optional(),
  loyaltyExpiryDays: z.union([z.number(), z.string()]).optional().nullable(),
  loyaltyBirthdayBonus: z.union([z.number(), z.string()]).optional().nullable(),
  loyaltyReferralBonus: z.union([z.number(), z.string()]).optional().nullable(),
  loyaltyStampTarget: z.union([z.number(), z.string()]).optional().nullable(),
  loyaltyStampEnabled: z.union([z.boolean(), z.number()]).optional().nullable(),
  businessType: z.string().optional().nullable(),
  businessSubType: z.string().optional().nullable(),
  onboardingComplete: z.number().optional(),
  tourSeen: z.number().optional(),
  paymentMethods: z
    .array(z.object({ id: z.string(), label: z.string(), isCash: z.boolean() }))
    .optional()
    .nullable(),
  monthlyRevenueGoal: z.string().optional().nullable(),
  receiptWidth: z.string().optional().nullable(),
  receiptTitle: z.string().optional().nullable(),
  receiptHeaderText: z.string().optional().nullable(),
  receiptWebsite: z.string().optional().nullable(),
  receiptShowAddress: z.number().optional().nullable(),
  receiptShowPhone: z.number().optional().nullable(),
  receiptShowEmail: z.number().optional().nullable(),
  receiptShowWebsite: z.number().optional().nullable(),
  receiptShowOrderNumber: z.number().optional().nullable(),
  receiptShowCashier: z.number().optional().nullable(),
  receiptShowUnitPrice: z.number().optional().nullable(),
  receiptShowPoweredBy: z.number().optional().nullable(),
  printDarkness: z.number().optional().nullable(),
  receiptFontSize: z.number().optional().nullable(),
  wifiSsid: z.string().optional().nullable(),
  wifiPassword: z.string().optional().nullable(),
  wifiDurationMinutes: z.number().optional().nullable(),
  wifiAutoIssue: z.number().optional().nullable(),
  mikrotikEnabled: z.number().optional().nullable(),
  mikrotikHost: z.string().optional().nullable(),
  mikrotikPort: z.string().optional().nullable(),
  mikrotikUser: z.string().optional().nullable(),
  mikrotikPassword: z.string().optional().nullable(),
  mikrotikHotspotProfile: z.string().optional().nullable(),
  routerConfig: z.any().optional().nullable(),
  mikrotikUseSsl: z.number().optional().nullable(),
  country: z.string().optional().nullable(),
  posFeatures: z
    .object({
      setupComplete: z.boolean(),
      takeout: z.boolean(),
      delivery: z.boolean(),
      barcodeScanning: z.boolean(),
      receiptName: z.boolean(),
      customerAccounts: z.boolean(),
      tables: z.boolean(),
      kitchenDisplay: z.boolean(),
      splitBill: z.boolean(),
      loyalty: z.boolean(),
    })
    .optional()
    .nullable(),
  notificationPreferences: z
    .object({
      poOverdueAlerts: z.boolean(),
      productExpiryAlerts: z.boolean(),
      branchOfflineAlerts: z.boolean(),
      lowStockAlerts: z.boolean(),
    })
    .optional()
    .nullable(),
});

export const insertDiscountCodeSchema = z.object({
  code: z.string().min(1),
  type: z.enum(["percentage", "fixed"]),
  value: z.string().min(1),
  minOrder: z.string().optional(),
  maxUses: z.number().optional().nullable(),
  isActive: z.boolean().optional(),
  expiresAt: z.string().optional().nullable(),
});

export const insertServiceStaffSchema = z.object({
  name: z.string().min(1),
  specialty: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  color: z.string().optional(),
  isActive: z.boolean().optional(),
  notes: z.string().optional().nullable(),
  branchId: z.number().optional().nullable(),
});

export const insertServiceRoomSchema = z.object({
  name: z.string().min(1),
  type: z.string().optional(),
  status: z.string().optional(),
  notes: z.string().optional().nullable(),
  branchId: z.number().optional().nullable(),
});

export const insertAppointmentSchema = z.object({
  customerId: z.number().optional().nullable(),
  staffId: z.number().optional().nullable(),
  roomId: z.number().optional().nullable(),
  title: z.string().min(1),
  serviceType: z.string().optional().nullable(),
  date: z.string(),
  startTime: z.string(),
  endTime: z.string().optional().nullable(),
  duration: z.number().optional(),
  status: z.string().optional(),
  notes: z.string().optional().nullable(),
  price: z.string().optional(),
  tip: z.string().optional(),
  branchId: z.number().optional().nullable(),
});

export const insertCustomerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  birthday: z.string().optional().nullable(),
  referredBy: z.number().int().optional().nullable(),
});

export const insertMembershipPlanSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  price: z.string(),
  billingCycle: z.string().optional(),
  durationDays: z.number().optional(),
  features: z.array(z.string()).optional().nullable(),
  maxCheckIns: z.number().optional().nullable(),
  isActive: z.boolean().optional(),
});

export const insertMembershipSchema = z.object({
  customerId: z.number(),
  planId: z.number().optional().nullable(),
  planName: z.string(),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  status: z.string().optional(),
  totalPaid: z.string().optional(),
  notes: z.string().optional().nullable(),
});

// ── Inferred insert types ─────────────────────────────────────────────────────
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type InsertSale = z.infer<typeof insertSaleSchema>;
export type InsertPendingOrder = z.infer<typeof insertPendingOrderSchema>;
export type InsertUserSetting = z.infer<typeof insertUserSettingSchema>;
export type InsertDiscountCode = z.infer<typeof insertDiscountCodeSchema>;
export type InsertServiceStaff = z.infer<typeof insertServiceStaffSchema>;
export type InsertServiceRoom = z.infer<typeof insertServiceRoomSchema>;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type InsertMembershipPlan = z.infer<typeof insertMembershipPlanSchema>;
export type InsertMembership = z.infer<typeof insertMembershipSchema>;
