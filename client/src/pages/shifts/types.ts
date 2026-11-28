import { type Shift } from "@shared/schema";

export type DenomMap = Record<number, number>;

export interface CashAdj {
  type: "in" | "out";
  amount: string;
  reason: string;
  timestamp: string;
}

export interface ZReportData {
  shift: Shift;
  orFrom: string | null;
  orTo: string | null;
  totalTransactions: number;
  grossSales: number;
  netSales: number;
  totalDiscount: number;
  totalLoyaltyDiscount: number;
  paymentBreakdown: Record<string, { count: number; total: number }>;
  discountBreakdown: Record<string, { count: number; total: number; discount: number }>;
  vatableSalesTotal: number;
  vatExemptTotal: number;
  zeroRatedTotal: number;
  vatAmountTotal: number;
  topItems: { name: string; qty: number; total: number }[];
  gatBeginning: number;
  gatEnding: number;
}
