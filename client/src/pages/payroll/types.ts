export type WageType = "none" | "hourly" | "monthly" | "commission";

export type StaffWage = {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  wageType: WageType | null;
  wageRate: string | null;
  commissionPercent: string | null;
  staffGroup: string | null;
  branchId: number | null;
  branchName: string | null;
};

export type ComputedEntry = {
  userId: string;
  name: string | null;
  email: string | null;
  role: string;
  wageType: WageType;
  wageRate: number;
  commissionPercent: number;
  hoursWorked: number;
  salesAmount: number;
  payout: number;
  notes: string;
};

export type PayrollResponse = {
  from: string;
  to: string;
  entries: ComputedEntry[];
  totals: {
    totalPayout: number;
    totalHours: number;
    totalCommissionable: number;
    staffCount: number;
  };
};

export type PayrollPeriod = {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: "draft" | "finalized" | "paid";
  totalAmount: string | null;
  notes: string | null;
  createdAt: string;
  finalizedAt: string | null;
  paidAt: string | null;
  paymentMethod?: string | null;
  paymentReference?: string | null;
};

export type PayrollEntry = {
  id: number;
  periodId: number;
  employeeUserId: string;
  employeeName: string;
  wageType: string;
  wageRate: string;
  hoursWorked: string | null;
  baseAmount: string;
  commissionAmount: string | null;
  tipAmount: string | null;
  bonusAmount: string | null;
  deductionAmount: string | null;
  advanceAmount: string | null;
  netAmount: string;
  notes: string | null;
};

export type AnalyticsPeriod = {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: string;
  totalAmount: number;
};

export type AnalyticsData = {
  periods: AnalyticsPeriod[];
  topEarners: { name: string; total: number; periods: number }[];
  wageTypeBreakdown: { type: string; total: number }[];
};

export type HistoryEntry = {
  entryId: number;
  periodId: number;
  periodName: string;
  startDate: string;
  endDate: string;
  status: string;
  paidAt: string | null;
  netAmount: string;
  hoursWorked: string;
  wageType: string;
};
