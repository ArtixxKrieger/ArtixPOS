import { Star, Medal, Crown, Sparkles, Tag, Percent, Package, Stamp, Gift } from "lucide-react";

export const TIER_ICONS: Record<string, typeof Star> = {
  bronze: Medal,
  silver: Star,
  gold: Crown,
  platinum: Sparkles,
};

export const PRESET_TIERS = [
  {
    name: "Bronze",
    minLifetimePoints: 100,
    multiplier: "1",
    color: "#CD7F32",
    perks: "Early access to promotions",
    sortOrder: 1,
  },
  {
    name: "Silver",
    minLifetimePoints: 500,
    multiplier: "1.5",
    color: "#C0C0C0",
    perks: "1.5× points · Priority support",
    sortOrder: 2,
  },
  {
    name: "Gold",
    minLifetimePoints: 2000,
    multiplier: "2",
    color: "#FFD700",
    perks: "2× points · Birthday bonus · Free delivery",
    sortOrder: 3,
  },
  {
    name: "Platinum",
    minLifetimePoints: 5000,
    multiplier: "3",
    color: "#E5E4E2",
    perks: "3× points · VIP perks · Exclusive rewards",
    sortOrder: 4,
  },
];

export const REWARD_TYPE_OPTIONS = [
  { value: "discount_fixed", label: "Fixed Discount (amount off)", icon: Tag },
  { value: "discount_percent", label: "Percent Discount (% off)", icon: Percent },
  { value: "free_product", label: "Free Product", icon: Package },
  { value: "stamp_card", label: "Stamp Card Reward", icon: Stamp },
  { value: "custom", label: "Custom Reward", icon: Gift },
];
