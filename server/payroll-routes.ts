import type { Express } from "express";
import { registerPayrollReportsRoutes } from "./payroll/reports";
import { registerPayrollStaffRoutes } from "./payroll/staff";
import { registerPayrollComputeRoutes } from "./payroll/compute";
import { registerPayrollPeriodRoutes } from "./payroll/periods";
import { registerPayrollQuickPayRoutes } from "./payroll/quick-pay";
import { registerPayrollAuditRoutes } from "./payroll/audit";
import { registerPayrollEntryRoutes } from "./payroll/entries";
import { registerPayrollAnalyticsRoutes } from "./payroll/analytics";
import { registerPayrollStaffHistoryRoutes } from "./payroll/staff-history";

export function registerPayrollRoutes(app: Express) {
  registerPayrollReportsRoutes(app);
  registerPayrollStaffRoutes(app);
  registerPayrollComputeRoutes(app);
  registerPayrollPeriodRoutes(app);
  registerPayrollQuickPayRoutes(app);
  registerPayrollAuditRoutes(app);
  registerPayrollEntryRoutes(app);
  registerPayrollAnalyticsRoutes(app);
  registerPayrollStaffHistoryRoutes(app);
}
