import { Clock, ShieldAlert, Ban, FlaskConical, ChefHat, Trash2 } from "lucide-react";

export const WASTE_REASONS = [
  { value: "expired", label: "Expired", color: "text-red-500" },
  { value: "damaged", label: "Damaged", color: "text-orange-500" },
  { value: "theft", label: "Theft / Loss", color: "text-rose-500" },
  { value: "sample", label: "Sample / Demo", color: "text-blue-500" },
  { value: "cooking_loss", label: "Cooking Loss", color: "text-amber-500" },
  { value: "other", label: "Other", color: "text-gray-500" },
];

export const REASON_ICONS_COMPONENT: Record<string, typeof Clock> = {
  expired: Clock,
  damaged: ShieldAlert,
  theft: Ban,
  sample: FlaskConical,
  cooking_loss: ChefHat,
  other: Trash2,
};

export const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending", color: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400" },
  in_transit: { label: "In Transit", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  received: { label: "Received", color: "bg-green-500/10 text-green-600 dark:text-green-400" },
  rejected: { label: "Rejected", color: "bg-red-500/10 text-red-600 dark:text-red-400" },
};
