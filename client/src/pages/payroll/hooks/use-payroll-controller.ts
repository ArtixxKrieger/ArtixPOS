import { useBranches } from "@/hooks/use-admin";
import { useAuth } from "@/hooks/use-auth";
import { useSettings } from "@/hooks/use-settings";
import { nativeFetch, apiRequest } from "@/lib/queryClient";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  endOfLastMonth,
  endOfLastWeek,
  startOfLastMonth,
  startOfLastWeek,
  startOfMonth,
  startOfWeek,
  todayISO,
} from "../date-utils";
import { downloadCSV } from "../helpers";
import {
  type AnalyticsData,
  type ComputedEntry,
  type HistoryEntry,
  type PayrollEntry,
  type PayrollPeriod,
  type PayrollResponse,
  type StaffWage,
  type WageType,
} from "../types";

export function usePayrollController() {
  const { t } = useTranslation();

  const { user } = useAuth();

  const { data: settings } = useSettings();

  const queryClient = useQueryClient();

  const currency = (settings as any)?.currency || "$";

  const isOwner = user?.role === "owner";

  const [from, setFrom] = useState(startOfMonth());

  const [to, setTo] = useState(todayISO());

  const [preset, setPreset] = useState("thisMonth");

  const [staffSearch, setStaffSearch] = useState("");

  const [wageFilter, setWageFilter] = useState("all");

  const [paystubTarget, setPaystubTarget] = useState<{
    staff: StaffWage;
    entry: ComputedEntry;
  } | null>(null);

  const [editingWage, setEditingWage] = useState<StaffWage | null>(null);

  const [wageForm, setWageForm] = useState({
    wageType: "none" as WageType,
    wageRate: "0",
    commissionPercent: "0",
    staffGroup: "",
  });

  const [quickPayOpen, setQuickPayOpen] = useState(false);

  const [quickPayPreset, setQuickPayPreset] = useState("thisMonth");

  const [quickPayBranchId, setQuickPayBranchId] = useState<number | null>(null);

  const [quickPayMethod, setQuickPayMethod] = useState("cash");

  const [quickPayReference, setQuickPayReference] = useState("");

  const [quickPayDuplicate, setQuickPayDuplicate] = useState<{
    name: string;
    startDate: string;
    endDate: string;
  } | null>(null);

  const [quickPayForce, setQuickPayForce] = useState(false);

  const [markPaidDialog, setMarkPaidDialog] = useState<{
    periodId: number;
    name: string;
    totalAmount: string;
  } | null>(null);

  const [markPaidMethod, setMarkPaidMethod] = useState("cash");

  const [markPaidRef, setMarkPaidRef] = useState("");

  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  const [expandedPeriod, setExpandedPeriod] = useState<number | null>(null);

  const [createPeriodOpen, setCreatePeriodOpen] = useState(false);

  const [periodForm, setPeriodForm] = useState({
    name: "",
    startDate: startOfMonth(),
    endDate: todayISO(),
    notes: "",
  });

  const [editingEntry, setEditingEntry] = useState<PayrollEntry | null>(null);

  const [entryForm, setEntryForm] = useState<Partial<PayrollEntry>>({});

  const [confirmAction, setConfirmAction] = useState<{
    type: string;
    periodId: number;
    name: string;
  } | null>(null);

  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "finalized" | "paid">("all");

  const [addEntryOpen, setAddEntryOpen] = useState(false);

  const [addEntryForm, setAddEntryForm] = useState({
    employeeUserId: "",
    baseAmount: "0",
    commissionAmount: "0",
    tipAmount: "0",
    bonusAmount: "0",
    deductionAmount: "0",
    advanceAmount: "0",
    hoursWorked: "0",
    notes: "",
  });

  const { data: branches = [] } = useBranches();

  const { data: staff = [], isFetching: staffFetching } = useQuery<StaffWage[]>({
    queryKey: ["/api/payroll/staff"],
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    select: (d) => (Array.isArray(d) ? d : []),
  });

  const { data: payroll, isFetching: payrollFetching } = useQuery<PayrollResponse>({
    queryKey: ["/api/payroll/compute", from, to],
    queryFn: async () => {
      const r = await nativeFetch(
        `/api/payroll/compute?from=${encodeURIComponent(`${from}T00:00:00.000Z`)}&to=${encodeURIComponent(`${to}T23:59:59.999Z`)}`,
      );
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });

  const { data: periods = [], isFetching: periodsFetching } = useQuery<PayrollPeriod[]>({
    queryKey: ["/api/payroll/periods"],
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    select: (d) => (Array.isArray(d) ? d : []),
  });

  const { data: periodEntries = [] } = useQuery<PayrollEntry[]>({
    queryKey: ["/api/payroll/periods", expandedPeriod, "entries"],
    queryFn: async () => {
      if (!expandedPeriod) return [];
      const r = await nativeFetch(`/api/payroll/periods/${expandedPeriod}/entries`);
      return r.ok ? r.json() : [];
    },
    enabled: !!expandedPeriod,
  });

  const { data: analytics } = useQuery<AnalyticsData>({
    queryKey: ["/api/payroll/analytics"],
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const staffHistoryId = paystubTarget?.staff.id ?? null;

  const { data: staffHistory = [] } = useQuery<HistoryEntry[]>({
    queryKey: ["/api/payroll/staff", staffHistoryId, "history"],
    queryFn: async () => {
      if (!staffHistoryId) return [];
      const r = await nativeFetch(`/api/payroll/staff/${staffHistoryId}/history`);
      return r.ok ? r.json() : [];
    },
    enabled: !!staffHistoryId,
    staleTime: 1000 * 60,
  });

  const updateWageMutation = useMutation({
    mutationFn: async (v: { id: string; data: typeof wageForm }) =>
      (await apiRequest("PUT", `/api/payroll/staff/${v.id}`, v.data)).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/staff"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/compute"] });
      setEditingWage(null);
    },
    onError: (e: any) => undefined,
  });

  const quickPayMutation = useMutation({
    mutationFn: async (v: {
      name: string;
      from: string;
      to: string;
      branchId?: number | null;
      paymentMethod?: string;
      paymentReference?: string;
      force?: boolean;
    }) => {
      const res = await nativeFetch("/api/payroll/quick-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const data = await res.json();
      if (!res.ok) {
        const err: any = new Error(data.message || "Quick Pay failed");
        if (res.status === 409 && data.conflict) err.conflict = data.conflict;
        throw err;
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/periods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/analytics"] });
      setQuickPayOpen(false);
      setQuickPayDuplicate(null);
      setQuickPayForce(false);
      setQuickPayReference("");
    },
    onError: (e: any) => {
      if ((e as any).conflict) {
        setQuickPayDuplicate((e as any).conflict);
      } else {
      }
    },
  });

  const createPeriodMutation = useMutation({
    mutationFn: async (d: typeof periodForm) =>
      (
        await apiRequest("POST", "/api/payroll/periods", {
          name: d.name,
          from: d.startDate,
          to: d.endDate,
          notes: d.notes,
          entries: [],
        })
      ).json(),
    onSuccess: (p) => {
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/periods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/analytics"] });
      setCreatePeriodOpen(false);
      setPeriodForm({ name: "", startDate: startOfMonth(), endDate: todayISO(), notes: "" });
      setExpandedPeriod(p.period?.id ?? p.id ?? null);
    },
    onError: (e: any) => undefined,
  });

  const updateEntryMutation = useMutation({
    mutationFn: async (v: { id: number; data: Partial<PayrollEntry> }) =>
      (await apiRequest("PUT", `/api/payroll/entries/${v.id}`, v.data)).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/payroll/periods", expandedPeriod, "entries"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/periods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/analytics"] });
      setEditingEntry(null);
    },
    onError: (e: any) => undefined,
  });

  const addEntryMutation = useMutation({
    mutationFn: async (v: { periodId: number; data: any }) =>
      (await apiRequest("POST", `/api/payroll/periods/${v.periodId}/entries`, v.data)).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/payroll/periods", expandedPeriod, "entries"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/periods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/analytics"] });
      setAddEntryOpen(false);
      setAddEntryForm({
        employeeUserId: "",
        baseAmount: "0",
        commissionAmount: "0",
        tipAmount: "0",
        bonusAmount: "0",
        deductionAmount: "0",
        advanceAmount: "0",
        hoursWorked: "0",
        notes: "",
      });
    },
    onError: (e: any) => undefined,
  });

  const deleteEntryMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/payroll/entries/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/payroll/periods", expandedPeriod, "entries"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/periods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/analytics"] });
    },
    onError: (e: any) => undefined,
  });

  const finalizeMutation = useMutation({
    mutationFn: async (id: number) =>
      (await apiRequest("POST", `/api/payroll/periods/${id}/finalize`, {})).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/periods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/analytics"] });
      setConfirmAction(null);
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: async (v: { id: number; paymentMethod?: string; paymentReference?: string }) =>
      (
        await apiRequest("POST", `/api/payroll/periods/${v.id}/pay`, {
          paymentMethod: v.paymentMethod,
          paymentReference: v.paymentReference,
        })
      ).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/periods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/analytics"] });
      setMarkPaidDialog(null);
      setMarkPaidMethod("cash");
      setMarkPaidRef("");
    },
    onError: (e: any) => undefined,
  });

  const deletePeriodMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/payroll/periods/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/periods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/analytics"] });
      if (expandedPeriod === confirmAction?.periodId) setExpandedPeriod(null);
      setConfirmAction(null);
    },
  });

  const entriesByUser = useMemo(() => {
    const m = new Map<string, ComputedEntry>();
    payroll?.entries.forEach((e) => m.set(e.userId, e));
    return m;
  }, [payroll]);

  const filteredStaff = useMemo(
    () =>
      staff.filter((s) => {
        const q = staffSearch.toLowerCase();
        return (
          (!q || (s.name || s.email || "").toLowerCase().includes(q)) &&
          (wageFilter === "all" || (s.wageType ?? "none") === wageFilter)
        );
      }),
    [staff, staffSearch, wageFilter],
  );

  const totals = payroll?.totals ?? {
    totalPayout: 0,
    totalHours: 0,
    totalCommissionable: 0,
    staffCount: 0,
  };

  const filteredPeriods = useMemo(
    () => (statusFilter === "all" ? periods : periods.filter((p) => p.status === statusFilter)),
    [periods, statusFilter],
  );

  const staffInPeriod = useMemo(
    () => new Set(periodEntries.map((e) => e.employeeUserId)),
    [periodEntries],
  );

  const staffNotInPeriod = useMemo(
    () => staff.filter((s) => !staffInPeriod.has(s.id)),
    [staff, staffInPeriod],
  );

  type BranchGroup = {
    branchId: number | null;
    branchName: string;
    departments: [string, StaffWage[]][];
  };

  const staffGroups = useMemo((): BranchGroup[] => {
    const branchMap = new Map<
      number | -1,
      { branchName: string; depts: Map<string, StaffWage[]> }
    >();
    for (const s of filteredStaff) {
      const bKey = s.branchId ?? -1;
      if (!branchMap.has(bKey))
        branchMap.set(bKey, { branchName: s.branchName || "No Branch", depts: new Map() });
      const dept = s.staffGroup?.trim() || "";
      const bg = branchMap.get(bKey)!;
      if (!bg.depts.has(dept)) bg.depts.set(dept, []);
      bg.depts.get(dept)!.push(s);
    }
    const sortDepts = (entries: [string, StaffWage[]][]) =>
      entries.sort(([a], [b]) => (!a && !b ? 0 : !a ? 1 : !b ? -1 : a.localeCompare(b)));
    return Array.from(branchMap.entries())
      .sort(([a], [b]) => (a === -1 ? 1 : b === -1 ? -1 : 0))
      .map(([bKey, { branchName, depts }]) => ({
        branchId: bKey === -1 ? null : (bKey as number),
        branchName,
        departments: sortDepts(Array.from(depts.entries())),
      }));
  }, [filteredStaff]);

  const toggleCollapse = (key: string) =>
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });

  function applyPreset(p: string) {
    setPreset(p);
    const map: Record<string, [string, string]> = {
      thisWeek: [startOfWeek(), todayISO()],
      lastWeek: [startOfLastWeek(), endOfLastWeek()],
      thisMonth: [startOfMonth(), todayISO()],
      lastMonth: [startOfLastMonth(), endOfLastMonth()],
      last30: [todayISO(-30), todayISO()],
    };
    if (map[p]) {
      setFrom(map[p][0]);
      setTo(map[p][1]);
    }
  }

  function roleLabel(role: string) {
    const k = `payroll.roles.${role}`;
    const v = t(k);
    return v === k ? role : v;
  }

  function exportComputeCSV() {
    if (!payroll) return;
    downloadCSV(
      `payroll-${from}-to-${to}.csv`,
      payroll.entries.map((e) => ({
        Employee: e.name || e.email || e.userId,
        Role: roleLabel(e.role),
        WageType: e.wageType,
        HoursWorked: e.hoursWorked,
        SalesAmount: e.salesAmount,
        NetPay: e.payout,
      })),
    );
  }

  function exportPeriodCSV() {
    if (!periodEntries.length) return;
    downloadCSV(
      `payroll-period.csv`,
      periodEntries.map((e) => ({
        Employee: e.employeeName,
        WageType: e.wageType,
        Hours: e.hoursWorked || "0",
        Base: e.baseAmount,
        Commission: e.commissionAmount || "0",
        Tips: e.tipAmount || "0",
        Bonus: e.bonusAmount || "0",
        Deductions: e.deductionAmount || "0",
        Advance: e.advanceAmount || "0",
        Net: e.netAmount,
      })),
    );
  }

  function quickPayDates(p: string): { from: string; to: string; label: string } {
    const now = new Date();
    const ymd = (d: Date) => d.toISOString().slice(0, 10);
    const mon = (d: Date) => {
      const r = new Date(d);
      r.setDate(1);
      return r;
    };
    const eom = (d: Date) => {
      const r = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      return r;
    };
    const dow = now.getDay();
    switch (p) {
      case "thisWeek": {
        const s = new Date(now);
        s.setDate(now.getDate() - dow);
        return { from: ymd(s), to: ymd(now), label: "This Week" };
      }
      case "lastWeek": {
        const e = new Date(now);
        e.setDate(now.getDate() - dow - 1);
        const s = new Date(e);
        s.setDate(e.getDate() - 6);
        return { from: ymd(s), to: ymd(e), label: "Last Week" };
      }
      case "thisMonth":
        return { from: ymd(mon(now)), to: ymd(now), label: "This Month" };
      case "lastMonth": {
        const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return { from: ymd(mon(lm)), to: ymd(eom(lm)), label: "Last Month" };
      }
      default:
        return { from: ymd(mon(now)), to: ymd(now), label: "This Month" };
    }
  }

  function computeEntryNet(f: Record<string, any>) {
    const b = parseFloat(f.baseAmount || "0") || 0;
    const c = parseFloat(f.commissionAmount || "0") || 0;
    const ti = parseFloat(f.tipAmount || "0") || 0;
    const bo = parseFloat(f.bonusAmount || "0") || 0;
    const d = parseFloat(f.deductionAmount || "0") || 0;
    const a = parseFloat(f.advanceAmount || "0") || 0;
    return b + c + ti + bo - d - a;
  }

  return {
    t,
    user,
    settings,
    queryClient,
    currency,
    isOwner,
    from,
    setFrom,
    to,
    setTo,
    preset,
    setPreset,
    staffSearch,
    setStaffSearch,
    wageFilter,
    setWageFilter,
    paystubTarget,
    setPaystubTarget,
    editingWage,
    setEditingWage,
    wageForm,
    setWageForm,
    quickPayOpen,
    setQuickPayOpen,
    quickPayPreset,
    setQuickPayPreset,
    quickPayBranchId,
    setQuickPayBranchId,
    quickPayMethod,
    setQuickPayMethod,
    quickPayReference,
    setQuickPayReference,
    quickPayDuplicate,
    setQuickPayDuplicate,
    quickPayForce,
    setQuickPayForce,
    markPaidDialog,
    setMarkPaidDialog,
    markPaidMethod,
    setMarkPaidMethod,
    markPaidRef,
    setMarkPaidRef,
    collapsedGroups,
    setCollapsedGroups,
    expandedPeriod,
    setExpandedPeriod,
    createPeriodOpen,
    setCreatePeriodOpen,
    periodForm,
    setPeriodForm,
    editingEntry,
    setEditingEntry,
    entryForm,
    setEntryForm,
    confirmAction,
    setConfirmAction,
    statusFilter,
    setStatusFilter,
    addEntryOpen,
    setAddEntryOpen,
    addEntryForm,
    setAddEntryForm,
    branches,
    staff,
    staffFetching,
    payroll,
    payrollFetching,
    periods,
    periodsFetching,
    periodEntries,
    analytics,
    staffHistoryId,
    staffHistory,
    updateWageMutation,
    quickPayMutation,
    createPeriodMutation,
    updateEntryMutation,
    addEntryMutation,
    deleteEntryMutation,
    finalizeMutation,
    markPaidMutation,
    deletePeriodMutation,
    entriesByUser,
    filteredStaff,
    totals,
    filteredPeriods,
    staffInPeriod,
    staffNotInPeriod,
    staffGroups,
    toggleCollapse,
    applyPreset,
    roleLabel,
    exportComputeCSV,
    exportPeriodCSV,
    quickPayDates,
    computeEntryNet,
  };
}

export type PayrollController = ReturnType<typeof usePayrollController>;
