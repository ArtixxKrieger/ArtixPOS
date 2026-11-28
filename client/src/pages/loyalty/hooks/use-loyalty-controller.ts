import { useAuth } from "@/hooks/use-auth";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { apiRequest } from "@/lib/queryClient";
import { type LoyaltyTier, type LoyaltyReward, type Customer, type Product } from "@shared/schema";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { BarChart3, Crown, Gift, Settings2 } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { PRESET_TIERS } from "../constants";

export function useLoyaltyController() {
  const { user } = useAuth();

  const { data: settings } = useSettings();

  const updateSettings = useUpdateSettings();

  const qc = useQueryClient();

  const isOwner = user?.role === "owner";

  const currency = settings?.currency || "₱";

  const [tab, setTab] = useState<"dashboard" | "tiers" | "rewards" | "settings">("dashboard");

  const [tierDialog, setTierDialog] = useState<{ open: boolean; tier?: LoyaltyTier | null }>({
    open: false,
  });

  const [rewardDialog, setRewardDialog] = useState<{
    open: boolean;
    reward?: LoyaltyReward | null;
  }>({ open: false });

  const [deletingTier, setDeletingTier] = useState<number | null>(null);

  const [deletingReward, setDeletingReward] = useState<number | null>(null);

  const { data: customers = [] } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });

  const { data: tiers = [] } = useQuery<LoyaltyTier[]>({ queryKey: ["/api/loyalty/tiers"] });

  const { data: rewards = [] } = useQuery<LoyaltyReward[]>({ queryKey: ["/api/loyalty/rewards"] });

  const { data: products = [] } = useQuery<Product[]>({ queryKey: ["/api/products"] });

  const settingsForm = useForm({
    defaultValues: {
      loyaltyPointsPerUnit: "1",
      loyaltyRedemptionRate: "100",
      loyaltyExpiryDays: "0",
      loyaltyBirthdayBonus: "0",
      loyaltyReferralBonus: "0",
      loyaltyStampTarget: "10",
      loyaltyStampEnabled: false,
    },
  });

  useEffect(() => {
    if (settings) {
      settingsForm.reset({
        loyaltyPointsPerUnit: settings.loyaltyPointsPerUnit?.toString() || "1",
        loyaltyRedemptionRate: settings.loyaltyRedemptionRate?.toString() || "100",
        loyaltyExpiryDays: settings.loyaltyExpiryDays?.toString() || "0",
        loyaltyBirthdayBonus: settings.loyaltyBirthdayBonus?.toString() || "0",
        loyaltyReferralBonus: settings.loyaltyReferralBonus?.toString() || "0",
        loyaltyStampTarget: settings.loyaltyStampTarget?.toString() || "10",
        loyaltyStampEnabled: !!settings.loyaltyStampEnabled,
      });
    }
  }, [settings]);

  const watchedSettings = settingsForm.watch();

  const pointsPerUnit = parseFloat(watchedSettings.loyaltyPointsPerUnit || "1") || 0;

  const redemptionRate = parseFloat(watchedSettings.loyaltyRedemptionRate || "100") || 1;

  const stats = useMemo(() => {
    const withPoints = customers.filter((c) => (c.loyaltyPoints ?? 0) > 0);
    const totalPts = customers.reduce((s, c) => s + (c.loyaltyPoints ?? 0), 0);
    const tierCounts: Record<string, number> = {};
    customers.forEach((c) => {
      const t = c.tier ?? "none";
      tierCounts[t] = (tierCounts[t] || 0) + 1;
    });
    const top = [...customers]
      .sort((a, b) => (b.loyaltyPoints ?? 0) - (a.loyaltyPoints ?? 0))
      .slice(0, 10);
    return { withPoints: withPoints.length, totalPts, tierCounts, top };
  }, [customers]);

  const createTier = useMutation({
    mutationFn: (data: Partial<LoyaltyTier>) =>
      apiRequest("POST", "/api/loyalty/tiers", data).then((r) => r.json()),
    onSuccess: (result: LoyaltyTier) => {
      qc.setQueryData<LoyaltyTier[]>(["/api/loyalty/tiers"], (old) =>
        old ? [...old, result] : [result],
      );
      setTierDialog({ open: false });
    },
    onError: () => {},
  });

  const updateTier = useMutation({
    mutationFn: ({ id, ...data }: Partial<LoyaltyTier> & { id: number }) =>
      apiRequest("PATCH", `/api/loyalty/tiers/${id}`, data).then((r) => r.json()),
    onMutate: async ({ id, ...data }: Partial<LoyaltyTier> & { id: number }) => {
      await qc.cancelQueries({ queryKey: ["/api/loyalty/tiers"] });
      const previous = qc.getQueryData<LoyaltyTier[]>(["/api/loyalty/tiers"]);
      qc.setQueryData<LoyaltyTier[]>(["/api/loyalty/tiers"], (old) =>
        old ? old.map((t) => (t.id === id ? { ...t, ...data } : t)) : [],
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(["/api/loyalty/tiers"], ctx.previous);
    },
    onSuccess: (result: LoyaltyTier) => {
      qc.setQueryData<LoyaltyTier[]>(["/api/loyalty/tiers"], (old) =>
        old ? old.map((t) => (t.id === result.id ? result : t)) : [],
      );
      setTierDialog({ open: false });
    },
  });

  const deleteTier = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/loyalty/tiers/${id}`),
    onMutate: async (id: number) => {
      await qc.cancelQueries({ queryKey: ["/api/loyalty/tiers"] });
      const previous = qc.getQueryData<LoyaltyTier[]>(["/api/loyalty/tiers"]);
      qc.setQueryData<LoyaltyTier[]>(["/api/loyalty/tiers"], (old) =>
        old ? old.filter((t) => t.id !== id) : [],
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(["/api/loyalty/tiers"], ctx.previous);
    },
    onSuccess: () => {
      setDeletingTier(null);
    },
  });

  const createReward = useMutation({
    mutationFn: (data: Partial<LoyaltyReward>) =>
      apiRequest("POST", "/api/loyalty/rewards", data).then((r) => r.json()),
    onSuccess: (result: LoyaltyReward) => {
      qc.setQueryData<LoyaltyReward[]>(["/api/loyalty/rewards"], (old) =>
        old ? [...old, result] : [result],
      );
      setRewardDialog({ open: false });
    },
    onError: () => {},
  });

  const updateReward = useMutation({
    mutationFn: ({ id, ...data }: Partial<LoyaltyReward> & { id: number }) =>
      apiRequest("PATCH", `/api/loyalty/rewards/${id}`, data).then((r) => r.json()),
    onMutate: async ({ id, ...data }: Partial<LoyaltyReward> & { id: number }) => {
      await qc.cancelQueries({ queryKey: ["/api/loyalty/rewards"] });
      const previous = qc.getQueryData<LoyaltyReward[]>(["/api/loyalty/rewards"]);
      qc.setQueryData<LoyaltyReward[]>(["/api/loyalty/rewards"], (old) =>
        old ? old.map((r) => (r.id === id ? { ...r, ...data } : r)) : [],
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(["/api/loyalty/rewards"], ctx.previous);
    },
    onSuccess: (result: LoyaltyReward) => {
      qc.setQueryData<LoyaltyReward[]>(["/api/loyalty/rewards"], (old) =>
        old ? old.map((r) => (r.id === result.id ? result : r)) : [],
      );
      setRewardDialog({ open: false });
    },
  });

  const deleteReward = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/loyalty/rewards/${id}`),
    onMutate: async (id: number) => {
      await qc.cancelQueries({ queryKey: ["/api/loyalty/rewards"] });
      const previous = qc.getQueryData<LoyaltyReward[]>(["/api/loyalty/rewards"]);
      qc.setQueryData<LoyaltyReward[]>(["/api/loyalty/rewards"], (old) =>
        old ? old.filter((r) => r.id !== id) : [],
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(["/api/loyalty/rewards"], ctx.previous);
    },
    onSuccess: () => {
      setDeletingReward(null);
    },
  });

  const toggleReward = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      apiRequest("PATCH", `/api/loyalty/rewards/${id}`, { isActive }),
    onMutate: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      await qc.cancelQueries({ queryKey: ["/api/loyalty/rewards"] });
      const previous = qc.getQueryData<LoyaltyReward[]>(["/api/loyalty/rewards"]);
      qc.setQueryData<LoyaltyReward[]>(["/api/loyalty/rewards"], (old) =>
        old ? old.map((r) => (r.id === id ? { ...r, isActive } : r)) : [],
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(["/api/loyalty/rewards"], ctx.previous);
    },
  });

  const handleTierSave = (data: Partial<LoyaltyTier>) => {
    if (tierDialog.tier) updateTier.mutate({ id: tierDialog.tier.id, ...data });
    else createTier.mutate(data);
  };

  const handleRewardSave = (
    data: Partial<LoyaltyReward> & {
      maxRedemptions?: string;
      expiresAt?: string;
      pointsCost: string | number;
    },
  ) => {
    const payload = {
      ...data,
      maxRedemptions: data.maxRedemptions ? parseInt(data.maxRedemptions) : null,
      expiresAt: data.expiresAt || null,
      pointsCost: Number(data.pointsCost),
    };
    if (rewardDialog.reward) updateReward.mutate({ id: rewardDialog.reward.id, ...payload });
    else createReward.mutate(payload);
  };

  const onSaveSettings = (data: Record<string, unknown>) => {
    updateSettings.mutate(data as any, { onSuccess: () => undefined });
  };

  const seedPresetTiers = () => {
    PRESET_TIERS.forEach((t) => createTier.mutate(t));
  };

  const TYPE_LABEL: Record<string, string> = {
    discount_fixed: `${currency} Discount`,
    discount_percent: "% Discount",
    free_product: "Free Product",
    stamp_card: "Stamp Card",
    custom: "Custom",
  };

  const TABS = [
    { key: "dashboard", label: "Dashboard", icon: BarChart3 },
    { key: "tiers", label: "Tiers", icon: Crown },
    { key: "rewards", label: "Rewards", icon: Gift },
    { key: "settings", label: "Settings", icon: Settings2 },
  ] as const;

  return {
    user,
    settings,
    updateSettings,
    qc,
    isOwner,
    currency,
    tab,
    setTab,
    tierDialog,
    setTierDialog,
    rewardDialog,
    setRewardDialog,
    deletingTier,
    setDeletingTier,
    deletingReward,
    setDeletingReward,
    customers,
    tiers,
    rewards,
    products,
    settingsForm,
    watchedSettings,
    pointsPerUnit,
    redemptionRate,
    stats,
    createTier,
    updateTier,
    deleteTier,
    createReward,
    updateReward,
    deleteReward,
    toggleReward,
    handleTierSave,
    handleRewardSave,
    onSaveSettings,
    seedPresetTiers,
    TYPE_LABEL,
    TABS,
  };
}

export type LoyaltyController = ReturnType<typeof useLoyaltyController>;
