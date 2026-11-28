import { type LucideIcon, Banknote, CreditCard, Wallet } from "lucide-react";

export function downloadCSV(filename: string, rows: Record<string, any>[]) {
  if (!rows.length) return;
  const h = Object.keys(rows[0]);
  const blob = new Blob(
    [
      [h.join(","), ...rows.map((r) => h.map((k) => JSON.stringify(r[k] ?? "")).join(","))].join(
        "\n",
      ),
    ],
    { type: "text/csv" },
  );
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(blob),
    download: filename,
  });
  a.click();
  URL.revokeObjectURL(a.href);
}

export const AVATAR_COLORS = [
  "bg-violet-500",
  "bg-emerald-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-sky-500",
  "bg-indigo-500",
  "bg-pink-500",
  "bg-teal-500",
];

export function avatarColor(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) & 0xffff;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export const PAY_METHODS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "cash", label: "Cash", icon: Banknote },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "ewallet", label: "E-Wallet", icon: Wallet },
];

export function payMethodLabel(m: string) {
  return PAY_METHODS.find((x) => x.id === m)?.label ?? m;
}
