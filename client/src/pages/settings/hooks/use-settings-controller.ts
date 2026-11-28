import { useAuth } from "@/hooks/use-auth";
import { usePushNotifications } from "@/hooks/use-push-notifications";
import { useSessions, useRevokeSession, useRevokeAllOtherSessions } from "@/hooks/use-sessions";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { useSubscription } from "@/hooks/use-subscription";
import i18n from "@/i18n";
import { type CountryData, COUNTRY_LIST } from "@/lib/locale-detect";
import { clearAllCache } from "@/lib/offline-db";
import { apiRequest, clearNativeToken } from "@/lib/queryClient";
import { type ThemeMode } from "@/lib/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { type InsertUserSetting } from "@shared/schema";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { BUSINESS_TYPE_LABELS, SUBTYPE_LABELS } from "../constants";
import { type SettingsFormData, settingsSchema } from "../schema";

export function useSettingsController() {
  const { t, i18n: _i18nInstance } = useTranslation();

  const [currentLang, setCurrentLang] = useState(i18n.language || "en");

  const { data: settings, isLoading: _isLoading } = useSettings();

  const updateSettings = useUpdateSettings();

  const { user, logout, isLoggingOut } = useAuth();

  const { isPro, isBusiness } = useSubscription();

  const [, setLocation] = useLocation();

  const queryClient = useQueryClient();

  const {
    isSupported: pushSupported,
    isSubscribed: pushSubscribed,
    permission: pushPermission,
    isLoading: pushLoading,
    error: pushError,
    subscribe: pushSubscribe,
    unsubscribe: pushUnsubscribe,
  } = usePushNotifications();

  const isManagerOrAbove = user?.role === "owner" || user?.role === "manager";

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const [showPaymentManager, setShowPaymentManager] = useState(false);

  const [showLangPicker, setShowLangPicker] = useState(false);

  const [langSearch, setLangSearch] = useState("");

  const [showHelp, setShowHelp] = useState(false);

  const [helpSearch, setHelpSearch] = useState("");

  const [expandedHelp, setExpandedHelp] = useState<string | null>(null);

  const [showSessions, setShowSessions] = useState(false);

  const { data: sessions, isLoading: sessionsLoading } = useSessions();

  const revokeSession = useRevokeSession();

  const revokeAllOther = useRevokeAllOtherSessions();

  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const [countrySearch, setCountrySearch] = useState("");

  const countrySearchRef = useRef<HTMLInputElement>(null);

  const [currentCountry, setCurrentCountry] = useState<CountryData | null>(null);

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "dark") return "dark";
    if (stored === "light") return "light";
    return "system";
  });

  const applyTheme = (mode: ThemeMode) => {
    setThemeMode(mode);
    // Import and call the shared utility so transitions are consistent
    import("@/lib/theme").then(({ applyTheme: apply }) => apply(mode));
  };

  const DEFAULT_METHODS = [
    { id: "cash", label: "Cash", isCash: true },
    { id: "card", label: "Card", isCash: false },
    { id: "ewallet", label: "E-Wallet", isCash: false },
  ];

  type PaymentMethod = { id: string; label: string; isCash: boolean };

  const [pmethods, setPmethods] = useState<PaymentMethod[]>([]);

  const [newMethodName, setNewMethodName] = useState("");

  const [newMethodIsCash, setNewMethodIsCash] = useState(false);

  const [savingMethods] = useState(false);

  const isOwner = user?.role === "owner";

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE" || isDeleting) return;
    setIsDeleting(true);
    try {
      await apiRequest("DELETE", "/api/auth/account");
      clearNativeToken();
      try {
        await clearAllCache();
      } catch {}
      queryClient.clear();
      window.location.href = "/login";
    } catch {
      setIsDeleting(false);
    }
  };

  const form = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      storeName: "",
      taxRate: "0",
      address: "",
      phone: "",
      emailContact: "",
      currency: "₱",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        storeName: (settings as any).storeName || "",
        taxRate: (settings as any).taxRate || "0",
        address: (settings as any).address || "",
        phone: (settings as any).phone || "",
        emailContact: (settings as any).emailContact || "",
        currency: (settings as any).currency || "₱",
      });
      const savedCountry = (settings as any).country;
      if (savedCountry) {
        const found = COUNTRY_LIST.find((c) => c.code === savedCountry) ?? null;
        if (found) setCurrentCountry(found);
      }
      const saved = (settings as any).paymentMethods;
      setPmethods(saved?.length ? saved : DEFAULT_METHODS);
    }
  }, [settings, form]);

  const savePaymentMethods = (updated: PaymentMethod[]) => {
    updateSettings.mutate({ paymentMethods: updated } as any, {
      onSuccess: () => undefined,
      onError: () => {},
    });
  };

  const addPaymentMethod = () => {
    const label = newMethodName.trim();
    if (!label || savingMethods) return;
    const id = label
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");
    if (pmethods.find((m) => m.id === id)) {
      return;
    }
    const updated = [...pmethods, { id, label, isCash: newMethodIsCash }];
    setPmethods(updated);
    savePaymentMethods(updated);
    setNewMethodName("");
    setNewMethodIsCash(false);
  };

  const deletePaymentMethod = (id: string) => {
    if (pmethods.length <= 1) {
      return;
    }
    const updated = pmethods.filter((m) => m.id !== id);
    setPmethods(updated);
    savePaymentMethods(updated);
  };

  const togglePaymentCash = (id: string) => {
    const updated = pmethods.map((m) => (m.id === id ? { ...m, isCash: !m.isCash } : m));
    setPmethods(updated);
    savePaymentMethods(updated);
  };

  const showErrorToast = (err: unknown) => {
    const e = err as any;
    const pg = e?.pgError;
    const lines: string[] = [];
    if (e?.message) lines.push(e.message);
    if (pg?.code) lines.push(`Code: ${pg.code}`);
    if (pg?.detail) lines.push(`Detail: ${pg.detail}`);
    if (pg?.hint) lines.push(`Hint: ${pg.hint}`);
    if (pg?.table) lines.push(`Table: ${pg.table}`);
    if (pg?.column) lines.push(`Column: ${pg.column}`);
    if (pg?.constraint) lines.push(`Constraint: ${pg.constraint}`);
    const full = lines.join(" | ");
    navigator.clipboard?.writeText(full).catch(() => {});
  };

  const onSubmit = (data: SettingsFormData) => {
    const payload: Partial<InsertUserSetting> & { country?: string | null } = {
      storeName: data.storeName,
      taxRate: data.taxRate,
      address: data.address,
      phone: data.phone,
      emailContact: data.emailContact,
      currency: data.currency,
      country: currentCountry?.code ?? null,
    };
    updateSettings.mutate(payload as any, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      },
      onError: showErrorToast,
    });
  };

  const handleLanguageChange = (code: string) => {
    setCurrentLang(code);
    i18n.changeLanguage(code);
    localStorage.setItem("artixpos_language", code);
  };

  const businessSubType = user?.activeBranch?.businessSubType ?? (settings as any)?.businessSubType;

  const businessType = user?.activeBranch?.businessType ?? (settings as any)?.businessType;

  const businessLabel =
    businessSubType && businessSubType !== "other"
      ? (SUBTYPE_LABELS[businessSubType] ?? businessSubType)
      : (BUSINESS_TYPE_LABELS[businessType] ?? businessType);

  return {
    t,
    _i18nInstance,
    currentLang,
    setCurrentLang,
    settings,
    _isLoading,
    updateSettings,
    user,
    logout,
    isLoggingOut,
    isPro,
    isBusiness,
    setLocation,
    queryClient,
    pushSupported,
    pushSubscribed,
    pushPermission,
    pushLoading,
    pushError,
    pushSubscribe,
    pushUnsubscribe,
    isManagerOrAbove,
    showDeleteConfirm,
    setShowDeleteConfirm,
    isDeleting,
    setIsDeleting,
    deleteConfirmText,
    setDeleteConfirmText,
    showPaymentManager,
    setShowPaymentManager,
    showLangPicker,
    setShowLangPicker,
    langSearch,
    setLangSearch,
    showHelp,
    setShowHelp,
    helpSearch,
    setHelpSearch,
    expandedHelp,
    setExpandedHelp,
    showSessions,
    setShowSessions,
    sessions,
    sessionsLoading,
    revokeSession,
    revokeAllOther,
    showCountryPicker,
    setShowCountryPicker,
    countrySearch,
    setCountrySearch,
    countrySearchRef,
    currentCountry,
    setCurrentCountry,
    themeMode,
    setThemeMode,
    applyTheme,
    DEFAULT_METHODS,
    pmethods,
    setPmethods,
    newMethodName,
    setNewMethodName,
    newMethodIsCash,
    setNewMethodIsCash,
    savingMethods,
    isOwner,
    handleDeleteAccount,
    form,
    savePaymentMethods,
    addPaymentMethod,
    deletePaymentMethod,
    togglePaymentCash,
    showErrorToast,
    onSubmit,
    handleLanguageChange,
    businessSubType,
    businessType,
    businessLabel,
  };
}

export type SettingsController = ReturnType<typeof useSettingsController>;
