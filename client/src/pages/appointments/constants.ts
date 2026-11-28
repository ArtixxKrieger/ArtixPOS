import { insertAppointmentSchema } from "@shared/validation";
import { Banknote, CreditCard, Smartphone, Building2 } from "lucide-react";
import { z } from "zod";

export const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  scheduled: {
    label: "Scheduled",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800",
  },
  confirmed: {
    label: "Confirmed",
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800",
  },
  in_progress: {
    label: "In Progress",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800",
  },
  completed: {
    label: "Completed",
    color: "text-green-600 dark:text-green-400",
    bg: "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800",
  },
  cancelled: {
    label: "Cancelled",
    color: "text-slate-500",
    bg: "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700",
  },
  no_show: {
    label: "No Show",
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800",
  },
};

export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash", icon: Banknote },
  { value: "card", label: "Card", icon: CreditCard },
  { value: "ewallet", label: "E-Wallet", icon: Smartphone },
  { value: "bank_transfer", label: "Bank Transfer", icon: Building2 },
];

export const formSchema = insertAppointmentSchema.extend({
  title: z.string().min(1, "Service is required"),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
});
