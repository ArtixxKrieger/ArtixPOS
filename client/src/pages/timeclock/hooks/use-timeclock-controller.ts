import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { type TimeLog } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { DAY_LABELS, OT_THRESHOLD_MINS } from "../constants";
import { fmtDate, fmtTime, getNetMins, getWeekBounds, isoToLocal } from "../utils";

export function useTimeClockController() {
  const { user, isManagerOrAbove, isAdminOrAbove } = useAuth();

  const isPinSession = !!(user as any)?.pinSession;

  const [now, setNow] = useState(new Date());

  const [tab, setTab] = useState<"me" | "team">("me");

  const [, setLocation] = useLocation();

  const [showClockIn, setShowClockIn] = useState(false);

  const [showClockOut, setShowClockOut] = useState(false);

  const [clockInNotes, setClockInNotes] = useState("");

  const [clockOutNotes, setClockOutNotes] = useState("");

  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(new Set());

  const [editingLog, setEditingLog] = useState<any | null>(null);

  const [editForm, setEditForm] = useState({
    clockIn: "",
    clockOut: "",
    breakMinutes: 0,
    notes: "",
    clockOutNotes: "",
  });

  const [deletingLog, setDeletingLog] = useState<any | null>(null);

  const [showManualEntry, setShowManualEntry] = useState(false);

  const [manualForm, setManualForm] = useState({
    userId: "",
    clockIn: "",
    clockOut: "",
    breakMinutes: 0,
    notes: "",
  });

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const { data: logs = [], isLoading: logsLoading } = useQuery<TimeLog[]>({
    queryKey: ["/api/time-logs"],
    select: (d: any) => (Array.isArray(d) ? d : []),
  });

  const { data: activeLog, isLoading: activeLoading } = useQuery<TimeLog | null>({
    queryKey: ["/api/time-logs/active"],
    refetchInterval: 30000,
  });

  const canSeeTeam = isManagerOrAbove || isAdminOrAbove;

  const { data: teamLogs = [] } = useQuery<any[]>({
    queryKey: ["/api/time-logs/team"],
    enabled: canSeeTeam,
    select: (d: any) => (Array.isArray(d) ? d : []),
  });

  function invalidateLogs() {
    queryClient.invalidateQueries({ queryKey: ["/api/time-logs"] });
    queryClient.invalidateQueries({ queryKey: ["/api/time-logs/active"] });
    queryClient.invalidateQueries({ queryKey: ["/api/time-logs/team"] });
  }

  const clockInMutation = useMutation({
    mutationFn: (notes: string) => apiRequest("POST", "/api/time-logs/clock-in", { notes }),
    onSuccess: () => {
      invalidateLogs();
      setShowClockIn(false);
      setClockInNotes("");
    },
    onError: (e: any) => undefined,
  });

  const clockOutMutation = useMutation({
    mutationFn: async (notes: string) => {
      if (isPinSession) return apiRequest("POST", "/api/staff-pin/clockout", { notes });
      return apiRequest("POST", "/api/time-logs/clock-out", { notes });
    },
    onSuccess: async () => {
      setShowClockOut(false);
      setClockOutNotes("");
      await queryClient.cancelQueries();
      queryClient.clear();
      window.location.replace("/staff-clock-in");
    },
    onError: () => {},
  });

  const breakStartMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/time-logs/break-start", {}),
    onSuccess: async () => {
      if (isPinSession) {
        try {
          await apiRequest("POST", "/api/staff-pin/lock-screen", {});
        } catch {}
        await queryClient.cancelQueries();
        queryClient.clear();
        window.location.replace("/staff-clock-in");
      } else {
        queryClient.invalidateQueries({ queryKey: ["/api/time-logs/active"] });
      }
    },
    onError: () => {},
  });

  const lockScreenMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/staff-pin/lock-screen", {}),
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      window.location.replace("/staff-clock-in");
    },
    onError: () => {},
  });

  const breakEndMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/time-logs/break-end", {}),
    onSuccess: () => {
      invalidateLogs();
    },
    onError: () => {},
  });

  const editLogMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      apiRequest("PUT", `/api/time-logs/${id}`, data),
    onSuccess: () => {
      invalidateLogs();
      setEditingLog(null);
    },
    onError: (e: any) => undefined,
  });

  const deleteLogMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/time-logs/${id}`, {}),
    onSuccess: () => {
      invalidateLogs();
      setDeletingLog(null);
    },
    onError: () => {},
  });

  const manualEntryMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/time-logs/manual", data),
    onSuccess: () => {
      invalidateLogs();
      setShowManualEntry(false);
      setManualForm({ userId: "", clockIn: "", clockOut: "", breakMinutes: 0, notes: "" });
    },
    onError: (e: any) => undefined,
  });

  function openEdit(log: any) {
    setEditForm({
      clockIn: isoToLocal(log.clockIn),
      clockOut: log.clockOut ? isoToLocal(log.clockOut) : "",
      breakMinutes: log.breakMinutes ?? 0,
      notes: log.notes ?? "",
      clockOutNotes: log.clockOutNotes ?? "",
    });
    setEditingLog(log);
  }

  function submitEdit() {
    if (!editingLog) return;
    const clockOut = editForm.clockOut ? new Date(editForm.clockOut).toISOString() : null;
    editLogMutation.mutate({
      id: editingLog.id,
      data: {
        clockIn: new Date(editForm.clockIn).toISOString(),
        clockOut,
        breakMinutes: Number(editForm.breakMinutes),
        notes: editForm.notes || null,
        clockOutNotes: editForm.clockOutNotes || null,
      },
    });
  }

  function submitManualEntry() {
    if (!manualForm.userId || !manualForm.clockIn) return;
    manualEntryMutation.mutate({
      userId: manualForm.userId,
      clockIn: new Date(manualForm.clockIn).toISOString(),
      clockOut: manualForm.clockOut ? new Date(manualForm.clockOut).toISOString() : null,
      breakMinutes: Number(manualForm.breakMinutes),
      notes: manualForm.notes || null,
    });
  }

  function toggleMemberExpand(userId: string) {
    setExpandedMembers((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  }

  const isClockedIn = !!activeLog;

  const isOnBreak = !!activeLog?.breakStart;

  const grossElapsedMs = activeLog ? now.getTime() - new Date(activeLog.clockIn).getTime() : 0;

  const breakAccumMs = (activeLog?.breakMinutes ?? 0) * 60000;

  const currentBreakMs =
    isOnBreak && activeLog?.breakStart
      ? now.getTime() - new Date(activeLog.breakStart).getTime()
      : 0;

  const netElapsedMs = Math.max(0, grossElapsedMs - breakAccumMs - currentBreakMs);

  const today = new Date().toDateString();

  const todayLogs = logs.filter((l) => new Date(l.clockIn).toDateString() === today);

  const todayNetMins = todayLogs.filter((l) => l.clockOut).reduce((s, l) => s + getNetMins(l), 0);

  const todayOTMins = Math.max(0, todayNetMins - OT_THRESHOLD_MINS);

  const { start: weekStart, end: weekEnd } = getWeekBounds();

  const thisWeekLogs = logs.filter((l) => {
    const d = new Date(l.clockIn);
    return d >= weekStart && d <= weekEnd;
  });

  const weekNetMins = thisWeekLogs.filter((l) => l.clockOut).reduce((s, l) => s + getNetMins(l), 0);

  const weekDayMins = DAY_LABELS.map((_, i) => {
    return thisWeekLogs
      .filter((l) => new Date(l.clockIn).getDay() === i && l.clockOut)
      .reduce((s, l) => s + getNetMins(l), 0);
  });

  const maxDayMins = Math.max(...weekDayMins, OT_THRESHOLD_MINS);

  const groups = useMemo(() => {
    const map = new Map<string, TimeLog[]>();
    for (const log of logs.slice(0, 80)) {
      const date = fmtDate(log.clockIn);
      if (!map.has(date)) map.set(date, []);
      map.get(date)!.push(log);
    }
    return Array.from(map.entries()).map(([date, ls]) => ({ date, ls }));
  }, [logs]);

  const teamByUser = useMemo(() => {
    const map = new Map<string, { userId: string; name: string; email: string; logs: any[] }>();
    for (const log of teamLogs) {
      if (!map.has(log.userId))
        map.set(log.userId, {
          userId: log.userId,
          name: log.userName || "Unknown",
          email: log.userEmail || "",
          logs: [],
        });
      map.get(log.userId)!.logs.push(log);
    }
    return Array.from(map.values());
  }, [teamLogs]);

  const teamOtCount = teamByUser.reduce((count, member) => {
    const active = member.logs.find((l: any) => !l.clockOut);
    if (!active) return count;
    const activeMins = Math.max(
      0,
      Math.floor((now.getTime() - new Date(active.clockIn).getTime()) / 60000) -
        (active.breakMinutes ?? 0),
    );
    return activeMins > OT_THRESHOLD_MINS ? count + 1 : count;
  }, 0);

  function exportCSV() {
    const rows = [
      [
        "Date",
        "Clock In",
        "Clock Out",
        "Break (min)",
        "Net Hours",
        "Clock-In Notes",
        "Clock-Out Notes",
      ],
      ...logs
        .filter((l) => l.clockOut)
        .map((l) => [
          new Date(l.clockIn).toLocaleDateString(),
          fmtTime(l.clockIn),
          l.clockOut ? fmtTime(l.clockOut) : "",
          String(l.breakMinutes ?? 0),
          (getNetMins(l) / 60).toFixed(2),
          l.notes ?? "",
          l.clockOutNotes ?? "",
        ]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `timesheet-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const isLoading = activeLoading || logsLoading;

  return {
    user,
    isManagerOrAbove,
    isAdminOrAbove,
    isPinSession,
    now,
    setNow,
    tab,
    setTab,
    setLocation,
    showClockIn,
    setShowClockIn,
    showClockOut,
    setShowClockOut,
    clockInNotes,
    setClockInNotes,
    clockOutNotes,
    setClockOutNotes,
    expandedMembers,
    setExpandedMembers,
    editingLog,
    setEditingLog,
    editForm,
    setEditForm,
    deletingLog,
    setDeletingLog,
    showManualEntry,
    setShowManualEntry,
    manualForm,
    setManualForm,
    logs,
    logsLoading,
    activeLog,
    activeLoading,
    canSeeTeam,
    teamLogs,
    invalidateLogs,
    clockInMutation,
    clockOutMutation,
    breakStartMutation,
    lockScreenMutation,
    breakEndMutation,
    editLogMutation,
    deleteLogMutation,
    manualEntryMutation,
    openEdit,
    submitEdit,
    submitManualEntry,
    toggleMemberExpand,
    isClockedIn,
    isOnBreak,
    grossElapsedMs,
    breakAccumMs,
    currentBreakMs,
    netElapsedMs,
    today,
    todayLogs,
    todayNetMins,
    todayOTMins,
    weekStart,
    weekEnd,
    thisWeekLogs,
    weekNetMins,
    weekDayMins,
    maxDayMins,
    groups,
    teamByUser,
    teamOtCount,
    exportCSV,
    isLoading,
  };
}

export type TimeClockController = ReturnType<typeof useTimeClockController>;
