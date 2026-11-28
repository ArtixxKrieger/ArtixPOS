import { Shield, Lock, Unlock, Router, Server } from "lucide-react";
import { type SecurityType, type VendorInfo } from "./types";

export const DURATION_PRESETS = [
  { label: "15m", value: 15 },
  { label: "30m", value: 30 },
  { label: "1h", value: 60 },
  { label: "2h", value: 120 },
  { label: "4h", value: 240 },
  { label: "8h", value: 480 },
  { label: "24h", value: 1440 },
];

export const SECURITY_TYPES: {
  type: SecurityType;
  label: string;
  color: string;
  icon: React.ElementType;
}[] = [
  { type: "WPA2", label: "WPA2", color: "text-emerald-600 dark:text-emerald-400", icon: Shield },
  { type: "WPA", label: "WPA", color: "text-amber-600 dark:text-amber-400", icon: Lock },
  { type: "WEP", label: "WEP", color: "text-orange-600 dark:text-orange-400", icon: Lock },
  { type: "Open", label: "Open", color: "text-muted-foreground", icon: Unlock },
];

export const ROUTER_VENDORS: VendorInfo[] = [
  {
    type: "mikrotik",
    label: "MikroTik",
    description: "RouterOS REST API — hotspot user management",
    icon: Router,
    defaultPort: 80,
    defaultUsername: "admin",
    defaultUseSsl: false,
    extraFields: [
      {
        key: "hotspotProfile",
        label: "Hotspot Profile",
        placeholder: "default",
        defaultValue: "default",
      },
    ],
    maxDurationMinutes: null,
  },
  {
    type: "omada",
    label: "TP-Link Omada",
    description: "Omada SDN Controller API",
    icon: Server,
    defaultPort: 8043,
    defaultUsername: "admin",
    defaultUseSsl: true,
    extraFields: [
      { key: "siteId", label: "Site ID", placeholder: "Default", defaultValue: "Default" },
    ],
    maxDurationMinutes: null,
  },
  {
    type: "unifi",
    label: "Ubiquiti UniFi",
    description: "UniFi Controller / Dream Machine",
    icon: Server,
    defaultPort: 8443,
    defaultUsername: "admin",
    defaultUseSsl: true,
    extraFields: [
      { key: "siteId", label: "Site", placeholder: "default", defaultValue: "default" },
    ],
    maxDurationMinutes: null,
  },
  {
    type: "tplink",
    label: "TP-Link Standalone",
    description: "TP-Link router web admin",
    icon: Server,
    defaultPort: 80,
    defaultUsername: "admin",
    defaultUseSsl: false,
    maxDurationMinutes: 1440,
  },
  {
    type: "cisco",
    label: "Cisco",
    description: "Cisco IOS XE / WLC (RESTCONF)",
    icon: Server,
    defaultPort: 443,
    defaultUsername: "admin",
    defaultUseSsl: true,
    maxDurationMinutes: null,
  },
  {
    type: "openwrt",
    label: "OpenWrt",
    description: "OpenWrt / LEDE routers",
    icon: Server,
    defaultPort: 80,
    defaultUsername: "root",
    defaultUseSsl: false,
    maxDurationMinutes: null,
  },
  {
    type: "generic",
    label: "Other (RADIUS)",
    description: "Any router with RADIUS support",
    icon: Router,
    defaultPort: 1812,
    defaultUsername: "",
    defaultUseSsl: false,
    extraFields: [
      { key: "radiusSecret", label: "RADIUS Secret", placeholder: "", defaultValue: "" },
    ],
    maxDurationMinutes: null,
  },
];
