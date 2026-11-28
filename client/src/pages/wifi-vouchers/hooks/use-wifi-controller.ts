import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { useSubscription } from "@/hooks/use-subscription";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { type WifiVoucher } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Ticket, Settings2, Router } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ROUTER_VENDORS } from "../constants";
import {
  type NetworkProfile,
  type RouterVendorType,
  type SecurityType,
  type TabId,
} from "../types";

export function useWifiController() {
  const { data: settings, isLoading: settingsLoading } = useSettings();

  const updateSettings = useUpdateSettings();

  const { isPro } = useSubscription();

  const [, setLocation] = useLocation();

  const [activeTab, setActiveTab] = useState<TabId>("vouchers");

  const [enabled, setEnabled] = useState(true);

  const [ssid, setSsid] = useState("");

  const [password, setPassword] = useState("");

  const [duration, setDuration] = useState(60);

  const [showPassword, setShowPassword] = useState(false);

  const [securityType, setSecurityType] = useState<SecurityType>("WPA2");

  const [voucherTitle, setVoucherTitle] = useState("FREE WIFI");

  const [speedLabel, setSpeedLabel] = useState("");

  const [note, setNote] = useState("");

  const [showQr, setShowQr] = useState(true);

  const [profiles, setProfiles] = useState<NetworkProfile[]>([]);

  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);

  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);

  const [newProfileName, setNewProfileName] = useState("");

  const [previewTab, setPreviewTab] = useState<"qr" | "receipt">("qr");

  const [routerType, setRouterType] = useState<RouterVendorType>("mikrotik");

  const [routerEnabled, setRouterEnabled] = useState(false);

  const [routerHost, setRouterHost] = useState("");

  const [routerPort, setRouterPort] = useState("80");

  const [routerUser, setRouterUser] = useState("admin");

  const [routerPassword, setRouterPassword] = useState("");

  const [routerSsl, setRouterSsl] = useState(false);

  const [routerShowPassword, setRouterShowPassword] = useState(false);

  const [routerTestStatus, setRouterTestStatus] = useState<"idle" | "testing" | "ok" | "error">(
    "idle",
  );

  const [routerTestMsg, setRouterTestMsg] = useState("");

  const [routerExtra, setRouterExtra] = useState<Record<string, string>>({});

  const [issueCustomer, setIssueCustomer] = useState("");

  const [issueDuration, setIssueDuration] = useState(60);

  const [redeemCode, setRedeemCode] = useState("");

  const [voucherFilter, setVoucherFilter] = useState<"all" | "unused" | "active" | "expired">(
    "all",
  );

  useEffect(() => {
    if (!settings) return;
    const s = settings as any;
    setEnabled(s.wifiEnabled !== false);
    setSsid(s.wifiSsid || "");
    setPassword(s.wifiPassword || "");
    setDuration(s.wifiDurationMinutes || 60);
    setSecurityType(s.wifiSecurityType || "WPA2");
    setVoucherTitle(s.wifiVoucherTitle || "FREE WIFI");
    setSpeedLabel(s.wifiSpeedLabel || "");
    setNote(s.wifiVoucherNote || "");
    setShowQr(s.wifiShowQr !== false);
    setProfiles(s.wifiNetworkProfiles || []);
    setActiveProfileId(s.wifiActiveProfileId || null);

    // Load routerConfig JSONB
    const rc = s.routerConfig;
    if (rc && typeof rc === "object") {
      setRouterType((rc.type as RouterVendorType) || "mikrotik");
      setRouterEnabled(!!rc.enabled);
      setRouterHost(rc.host || "");
      setRouterPort(String(rc.port || ""));
      setRouterUser(rc.username || "admin");
      setRouterPassword(rc.password || "");
      setRouterSsl(!!rc.useSsl);
      // Collect extra fields
      const extras: Record<string, string> = {};
      for (const [k, v] of Object.entries(rc)) {
        if (
          !["type", "enabled", "host", "port", "username", "password", "useSsl"].includes(k) &&
          typeof v === "string"
        ) {
          extras[k] = v;
        }
      }
      setRouterExtra(extras);
    }
    // Fallback: migrate legacy mikrotik fields if no routerConfig but legacy fields exist
    if (!rc && (s.mikrotikEnabled || s.mikrotikHost)) {
      setRouterType("mikrotik");
      setRouterEnabled(!!s.mikrotikEnabled);
      setRouterHost(s.mikrotikHost || "");
      setRouterPort(s.mikrotikPort || "80");
      setRouterUser(s.mikrotikUser || "admin");
      setRouterPassword(s.mikrotikPassword || "");
      setRouterSsl(!!s.mikrotikUseSsl);
      setRouterExtra({ hotspotProfile: s.mikrotikHotspotProfile || "default" });
    }
  }, [settings]);

  const activeVendor = ROUTER_VENDORS.find((v) => v.type === routerType);

  const { data: vouchers = [], isLoading: vouchersLoading } = useQuery<WifiVoucher[]>({
    queryKey: ["/api/wifi-vouchers"],
    enabled: isPro,
  });

  const issueMutation = useMutation({
    mutationFn: (data: { durationMinutes: number; customerName?: string }) =>
      apiRequest("POST", "/api/wifi-vouchers", data).then((r) => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wifi-vouchers"] });
      setIssueCustomer("");
    },
    onError: () => {},
  });

  const redeemMutation = useMutation({
    mutationFn: (code: string) =>
      apiRequest("POST", "/api/wifi-vouchers/redeem", { code }).then((r) => r.json()),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wifi-vouchers"] });
      setRedeemCode("");
    },
    onError: () => {},
  });

  const syncMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/router/sync", {}).then((r) => r.json()),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wifi-vouchers"] });
    },
    onError: () => {},
  });

  const handleTestConnection = async () => {
    if (!routerHost.trim()) {
      return;
    }
    setRouterTestStatus("testing");
    setRouterTestMsg("");
    try {
      const res = await apiRequest("POST", "/api/router/test", {
        type: routerType,
        host: routerHost.trim(),
        port: routerPort,
        username: routerUser,
        password: routerPassword,
        useSsl: routerSsl,
        ...routerExtra,
      });
      const data = await res.json();
      setRouterTestStatus(data.ok ? "ok" : "error");
      setRouterTestMsg(data.message || "");
    } catch {
      setRouterTestStatus("error");
      setRouterTestMsg("Request failed — check the router IP");
    }
  };

  const handleSave = () => {
    if (enabled && !ssid.trim()) {
      return;
    }

    // Build routerConfig JSONB
    const routerConfig =
      routerEnabled && routerHost.trim()
        ? {
            type: routerType,
            enabled: routerEnabled,
            host: routerHost.trim(),
            port: routerPort,
            username: routerUser || (activeVendor?.defaultUsername ?? "admin"),
            password: routerPassword || null,
            useSsl: routerSsl,
            ...routerExtra,
          }
        : null;

    updateSettings.mutate(
      {
        wifiEnabled: enabled,
        wifiSsid: ssid.trim(),
        wifiPassword: password.trim() || null,
        wifiDurationMinutes: duration,
        wifiSecurityType: securityType,
        wifiVoucherTitle: voucherTitle.trim() || "FREE WIFI",
        wifiSpeedLabel: speedLabel.trim() || null,
        wifiVoucherNote: note.trim() || null,
        wifiShowQr: showQr,
        wifiNetworkProfiles: profiles,
        wifiActiveProfileId: activeProfileId,
        routerConfig,
      } as any,
      { onSuccess: () => undefined },
    );
  };

  const addProfile = () => {
    if (!newProfileName.trim()) return;
    const id = `p_${Date.now()}`;
    setProfiles((prev) => [
      ...prev,
      { id, name: newProfileName.trim(), ssid: "", password: "", securityType: "WPA2" },
    ]);
    setNewProfileName("");
    setEditingProfileId(id);
  };

  const updateProfile = (id: string, field: keyof NetworkProfile, value: string) => {
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const removeProfile = (id: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    if (activeProfileId === id) setActiveProfileId(null);
  };

  const activateProfile = (p: NetworkProfile) => {
    setActiveProfileId(p.id);
    setSsid(p.ssid);
    setPassword(p.password);
    setSecurityType(p.securityType);
  };

  const selectVendor = (type: RouterVendorType) => {
    setRouterType(type);
    const vendor = ROUTER_VENDORS.find((v) => v.type === type);
    if (vendor) {
      setRouterPort(String(vendor.defaultPort));
      setRouterUser(vendor.defaultUsername);
      setRouterSsl(vendor.defaultUseSsl);
      // Reset extra fields for the new vendor
      const extras: Record<string, string> = {};
      if (vendor.extraFields) {
        for (const ef of vendor.extraFields) {
          extras[ef.key] = ef.defaultValue;
        }
      }
      setRouterExtra(extras);
    }
  };

  const filteredVouchers =
    voucherFilter === "all" ? vouchers : vouchers.filter((v) => v.status === voucherFilter);

  const voucherCounts = {
    all: vouchers.length,
    unused: vouchers.filter((v) => v.status === "unused").length,
    active: vouchers.filter((v) => v.status === "active").length,
    expired: vouchers.filter((v) => v.status === "expired").length,
  };

  const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: "vouchers", label: "Vouchers", icon: Ticket },
    { id: "settings", label: "Settings", icon: Settings2 },
    { id: "router", label: "Router", icon: Router },
  ];

  return {
    settings,
    settingsLoading,
    updateSettings,
    isPro,
    setLocation,
    activeTab,
    setActiveTab,
    enabled,
    setEnabled,
    ssid,
    setSsid,
    password,
    setPassword,
    duration,
    setDuration,
    showPassword,
    setShowPassword,
    securityType,
    setSecurityType,
    voucherTitle,
    setVoucherTitle,
    speedLabel,
    setSpeedLabel,
    note,
    setNote,
    showQr,
    setShowQr,
    profiles,
    setProfiles,
    activeProfileId,
    setActiveProfileId,
    editingProfileId,
    setEditingProfileId,
    newProfileName,
    setNewProfileName,
    previewTab,
    setPreviewTab,
    routerType,
    setRouterType,
    routerEnabled,
    setRouterEnabled,
    routerHost,
    setRouterHost,
    routerPort,
    setRouterPort,
    routerUser,
    setRouterUser,
    routerPassword,
    setRouterPassword,
    routerSsl,
    setRouterSsl,
    routerShowPassword,
    setRouterShowPassword,
    routerTestStatus,
    setRouterTestStatus,
    routerTestMsg,
    setRouterTestMsg,
    routerExtra,
    setRouterExtra,
    issueCustomer,
    setIssueCustomer,
    issueDuration,
    setIssueDuration,
    redeemCode,
    setRedeemCode,
    voucherFilter,
    setVoucherFilter,
    activeVendor,
    vouchers,
    vouchersLoading,
    issueMutation,
    redeemMutation,
    syncMutation,
    handleTestConnection,
    handleSave,
    addProfile,
    updateProfile,
    removeProfile,
    activateProfile,
    selectVendor,
    filteredVouchers,
    voucherCounts,
    TABS,
  };
}

export type WifiController = ReturnType<typeof useWifiController>;
