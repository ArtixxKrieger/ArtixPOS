export type SecurityType = "WPA2" | "WPA" | "WEP" | "Open";

export type TabId = "vouchers" | "settings" | "router";

export interface NetworkProfile {
  id: string;
  name: string;
  ssid: string;
  password: string;
  securityType: SecurityType;
}

export type RouterVendorType =
  "mikrotik" | "omada" | "unifi" | "tplink" | "cisco" | "openwrt" | "generic";

export interface VendorInfo {
  type: RouterVendorType;
  label: string;
  description: string;
  icon: React.ElementType;
  defaultPort: number;
  defaultUsername: string;
  defaultUseSsl: boolean;
  extraFields?: { key: string; label: string; placeholder: string; defaultValue: string }[];
  maxDurationMinutes: number | null;
}
