import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { type Branch, useBranchStats, useSwitchBranch } from "@/hooks/use-admin";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import {
  Building2,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  Pencil,
  MapPin,
  Phone,
  Mail,
  Globe,
  ExternalLink,
  Percent,
  DollarSign,
  TrendingUp,
  ShoppingCart,
  Users,
  BarChart2,
} from "lucide-react";
import { ResponsiveContainer, BarChart, XAxis, YAxis, Tooltip, Bar, Cell } from "recharts";
import { DAYS } from "../constants";
import { fmt, isOpenNow } from "../format";

export function BranchDetailDrawer({
  branch,
  open,
  onClose,
  onEdit,
}: {
  branch: Branch | null;
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
}) {
  const { data: stats, isLoading: _statsLoading } = useBranchStats(
    open && branch ? branch.id : null,
  );
  const switchBranch = useSwitchBranch();
  const { user } = useAuth();

  const openStatus = branch ? isOpenNow(branch.openingHours, branch.timezone) : null;
  const color = branch?.color ?? "#8b5cf6";

  async function handleSwitch() {
    if (!branch) return;
    try {
      await switchBranch.mutateAsync(branch.id);
      onClose();
      setTimeout(() => window.location.reload(), 150);
    } catch {}
  }

  function _handleCopyLink() {
    if (!branch) return;
    const url = `${window.location.origin}/b/${branch.id}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {})
      .catch(() => {});
  }

  const chartData =
    stats?.last7Days.map((d) => ({
      day: new Date(d.day).toLocaleDateString("en-US", { weekday: "short" }),
      revenue: d.revenue,
      orders: d.orders,
    })) ?? [];

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto p-0">
        {}
        {branch && (
          <>
            <div className="h-2 w-full" style={{ backgroundColor: color }} />
            <div className="p-5 space-y-4">
              <SheetHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-11 w-11 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0"
                      style={{ backgroundColor: color }}
                    >
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <SheetTitle className="text-lg font-black">{branch.name}</SheetTitle>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {branch.isMain && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            <Star className="h-2.5 w-2.5 fill-primary" />
                            Main
                          </span>
                        )}
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                            branch.isActive
                              ? "bg-emerald-500/10 text-emerald-600"
                              : "bg-secondary text-muted-foreground",
                          )}
                        >
                          {branch.isActive ? (
                            <>
                              <CheckCircle className="h-2.5 w-2.5" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircle className="h-2.5 w-2.5" />
                              Inactive
                            </>
                          )}
                        </span>
                        {openStatus !== null && (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                              openStatus
                                ? "bg-emerald-500/10 text-emerald-600"
                                : "bg-rose-500/10 text-rose-500",
                            )}
                          >
                            <Clock className="h-2.5 w-2.5" />
                            {openStatus ? "Open Now" : "Closed"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {user?.role === "owner" && branch.id !== user?.activeBranchId && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs"
                        onClick={handleSwitch}
                        disabled={switchBranch.isPending}
                        data-testid="button-switch-branch-drawer"
                      >
                        {switchBranch.isPending ? "Switching…" : "Switch"}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={onEdit}
                      data-testid="button-edit-branch-drawer"
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                  </div>
                </div>
              </SheetHeader>

              {}
              <div className="grid grid-cols-1 gap-1.5">
                {branch.address && (
                  <div className="flex items-start gap-2 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{branch.address}</span>
                  </div>
                )}
                {branch.phone && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{branch.phone}</span>
                  </div>
                )}
                {branch.email && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <a href={`mailto:${branch.email}`} className="hover:underline">
                      {branch.email}
                    </a>
                  </div>
                )}
                {branch.website && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Globe className="h-3.5 w-3.5 shrink-0" />
                    <a
                      href={branch.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline flex items-center gap-1"
                    >
                      {branch.website.replace(/^https?:\/\//, "")}
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                )}
                {branch.timezone && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{branch.timezone.replace(/_/g, " ")}</span>
                  </div>
                )}
                {branch.taxRate && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Percent className="h-3.5 w-3.5 shrink-0" />
                    <span>{branch.taxRate}% tax rate</span>
                  </div>
                )}
              </div>

              {branch.description && (
                <div className="rounded-xl bg-secondary/40 border border-border/30 p-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {branch.description}
                  </p>
                </div>
              )}

              {}
              {stats ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-card rounded-2xl p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
                        <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
                        Today's Revenue
                      </div>
                      <p
                        className="text-xl font-black text-foreground"
                        data-testid="text-branch-today-revenue"
                      >
                        {fmt(stats.today.revenue)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {stats.today.orders} orders
                      </p>
                    </div>
                    <div className="glass-card rounded-2xl p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
                        <TrendingUp className="h-3.5 w-3.5 text-blue-500" />
                        This Month
                      </div>
                      <p className="text-xl font-black text-foreground">
                        {fmt(stats.thisMonth.revenue)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {stats.thisMonth.orders} orders
                      </p>
                    </div>
                    <div className="glass-card rounded-2xl p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
                        <ShoppingCart className="h-3.5 w-3.5 text-violet-500" />
                        All-Time Orders
                      </div>
                      <p className="text-xl font-black text-foreground">
                        {stats.allTime.orders.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {fmt(stats.allTime.revenue)} total
                      </p>
                    </div>
                    <div className="glass-card rounded-2xl p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
                        <Users className="h-3.5 w-3.5 text-amber-500" />
                        Staff Assigned
                      </div>
                      <p className="text-xl font-black text-foreground">{stats.staffCount}</p>
                      <p className="text-[11px] text-muted-foreground">
                        team member{stats.staffCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  {/* 7-day chart */}
                  {chartData.length > 0 && (
                    <div className="glass-card rounded-2xl p-4 space-y-2">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <BarChart2 className="h-3.5 w-3.5" />
                        Last 7 Days Revenue
                      </p>
                      <ResponsiveContainer width="100%" height={120}>
                        <BarChart data={chartData} barSize={20}>
                          <XAxis
                            dataKey="day"
                            tick={{ fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis hide />
                          <Tooltip
                            formatter={(v) => [`$${Number(v || 0).toFixed(2)}`, "Revenue"]}
                            contentStyle={{ fontSize: 11, borderRadius: 8 }}
                          />
                          <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                            {chartData.map((_, i) => (
                              <Cell key={i} fill={color} fillOpacity={0.7 + i * 0.04} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Top products */}
                  {stats.topProducts.length > 0 && (
                    <div className="glass-card rounded-2xl p-4 space-y-2">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        Top Products
                      </p>
                      <div className="space-y-1.5">
                        {stats.topProducts.map((p, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-muted-foreground w-4">
                              {i + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium truncate">{p.name}</span>
                                <span className="text-[11px] text-muted-foreground shrink-0">
                                  {p.qty} sold
                                </span>
                              </div>
                              <div className="mt-1 h-1 rounded-full bg-secondary overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${(p.qty / stats.topProducts[0].qty) * 100}%`,
                                    backgroundColor: color,
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : null}

              {/* Opening Hours summary */}
              {branch.openingHours && (
                <div className="glass-card rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Opening Hours
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {DAYS.map(({ key, label }) => {
                      const h = branch.openingHours![key];
                      return (
                        <div key={key} className="flex items-center gap-2 text-xs">
                          <span className="w-7 text-muted-foreground font-medium">{label}</span>
                          {!h || h.closed ? (
                            <span className="text-rose-500 font-medium">Closed</span>
                          ) : (
                            <span className="text-foreground">
                              {h.open} – {h.close}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
