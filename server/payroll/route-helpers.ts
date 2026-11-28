import type { Request, Response } from "express";
import { getAuthUser, getSubscription, isProSubscription } from "../middleware";

export interface PayrollEntry {
  userId: string;
  name: string | null;
  email: string | null;
  role: string;
  wageType: "none" | "hourly" | "monthly" | "commission";
  wageRate: number;
  commissionPercent: number;
  hoursWorked: number;
  salesAmount: number;
  payout: number;
  notes: string;
}

export async function ensurePro(req: Request, res: Response): Promise<boolean> {
  const user = getAuthUser(req);
  if (!user.tenantId) {
    res.status(403).json({ message: "No tenant" });
    return false;
  }
  const sub = await getSubscription(user.tenantId);
  if (!isProSubscription(sub)) {
    res.status(403).json({ message: "Payroll is a Pro feature.", code: "PRO_REQUIRED" });
    return false;
  }
  return true;
}
