import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Plus,
  Users,
  TrendingUp,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  Pencil,
  Trash2,
} from "lucide-react";
import { OT_THRESHOLD_MINS } from "../constants";
import { fmtDate, fmtMins, fmtTime, isoToLocal } from "../utils";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function TeamTab({ ctl }: { ctl: TimeClockController }) {
  const {
    now,
    tab,
    expandedMembers,
    setDeletingLog,
    setShowManualEntry,
    setManualForm,
    canSeeTeam,
    openEdit,
    toggleMemberExpand,
    today,
    teamByUser,
  } = ctl;

  return (
    tab === "team" &&
    canSeeTeam && (
      <>
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            {teamByUser.length} member{teamByUser.length !== 1 ? "s" : ""}
          </p>
          <button
            data-testid="button-add-manual-entry"
            onClick={() => {
              setManualForm({
                userId: "",
                clockIn: isoToLocal(new Date().toISOString()),
                clockOut: "",
                breakMinutes: 0,
                notes: "",
              });
              setShowManualEntry(true);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> Add Manual Entry
          </button>
        </div>

        <div className="space-y-3">
          {teamByUser.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-9 w-9 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No team activity yet</p>
            </div>
          ) : (
            teamByUser.map((member) => {
              const memberTodayLogs = member.logs.filter(
                (l: any) => new Date(l.clockIn).toDateString() === today,
              );
              const memberActive = member.logs.find((l: any) => !l.clockOut);
              const memberActiveTodayMins =
                memberActive && new Date(memberActive.clockIn).toDateString() === today
                  ? Math.max(
                      0,
                      Math.floor(
                        (now.getTime() - new Date(memberActive.clockIn).getTime()) / 60000,
                      ) - (memberActive.breakMinutes ?? 0),
                    )
                  : 0;
              const memberTodayNet =
                memberTodayLogs
                  .filter((l: any) => l.clockOut)
                  .reduce((s: number, l: any) => {
                    const gross = Math.floor(
                      (new Date(l.clockOut).getTime() - new Date(l.clockIn).getTime()) / 60000,
                    );
                    return s + Math.max(0, gross - (l.breakMinutes ?? 0));
                  }, 0) + memberActiveTodayMins;
              const memberOnBreak = !!memberActive?.breakStart;
              const memberIsOt = memberActiveTodayMins > OT_THRESHOLD_MINS;
              const isExpanded = expandedMembers.has(member.userId);
              const recentLogs = member.logs.slice(0, 15);

              return (
                <div
                  key={member.userId}
                  className={cn(
                    "bg-card border rounded-2xl overflow-hidden transition-colors",
                    memberIsOt ? "border-orange-400/40" : "border-border",
                  )}
                >
                  {}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            "h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0",
                            memberOnBreak
                              ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                              : memberIsOt
                                ? "bg-orange-500/20 text-orange-600 dark:text-orange-400"
                                : memberActive
                                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                                  : "bg-secondary text-muted-foreground",
                          )}
                        >
                          {(member.name || "?")[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm truncate">{member.name}</p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {member.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {memberIsOt && (
                          <Badge className="text-[10px] px-2 py-0.5 border bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-400/30">
                            <TrendingUp className="h-2.5 w-2.5 mr-0.5" />
                            OT +{fmtMins(memberActiveTodayMins - OT_THRESHOLD_MINS)}
                          </Badge>
                        )}
                        <Badge
                          className={cn(
                            "text-[10px] px-2.5 py-0.5 border",
                            memberOnBreak
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-400/30"
                              : memberActive
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-400/30"
                                : "bg-secondary text-muted-foreground border-border",
                          )}
                        >
                          {memberOnBreak ? "On Break" : memberActive ? "Active" : "Off Duty"}
                        </Badge>
                        <button
                          onClick={() => toggleMemberExpand(member.userId)}
                          className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors text-muted-foreground"
                          title={isExpanded ? "Collapse" : "View timecards"}
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-2.5 text-xs text-muted-foreground">
                      <span>
                        <span className="font-semibold text-foreground">
                          {fmtMins(memberTodayNet)}
                        </span>{" "}
                        today
                      </span>
                      {memberActive && (
                        <span>
                          since{" "}
                          <span className="font-semibold text-foreground">
                            {fmtTime(memberActive.clockIn)}
                          </span>
                        </span>
                      )}
                      {memberOnBreak && memberActive?.breakStart && (
                        <span className="text-amber-600 dark:text-amber-400">
                          break since{" "}
                          <span className="font-semibold">{fmtTime(memberActive.breakStart)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {}
                  {isExpanded && (
                    <div className="border-t border-border/60">
                      {recentLogs.length === 0 ? (
                        <p className="text-xs text-muted-foreground text-center py-4">
                          No entries yet
                        </p>
                      ) : (
                        <div className="divide-y divide-border/40">
                          {recentLogs.map((log: any) => {
                            const grossMins = log.clockOut
                              ? Math.floor(
                                  (new Date(log.clockOut).getTime() -
                                    new Date(log.clockIn).getTime()) /
                                    60000,
                                )
                              : 0;
                            const netMins = Math.max(0, grossMins - (log.breakMinutes ?? 0));
                            return (
                              <div key={log.id} className="flex items-center gap-3 px-4 py-2.5">
                                <div
                                  className={cn(
                                    "h-1.5 w-1.5 rounded-full shrink-0",
                                    log.clockOut ? "bg-emerald-500" : "bg-amber-500 animate-pulse",
                                  )}
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold">
                                    {fmtDate(log.clockIn)} · {fmtTime(log.clockIn)} →{" "}
                                    {log.clockOut ? fmtTime(log.clockOut) : "Active"}
                                  </p>
                                  <div className="flex flex-wrap gap-x-3 mt-0.5">
                                    {log.clockOut && (
                                      <span className="text-[10px] text-muted-foreground">
                                        {fmtMins(netMins)} net
                                        {log.breakMinutes ? `, ${log.breakMinutes}m break` : ""}
                                      </span>
                                    )}
                                    {log.notes && (
                                      <span className="text-[10px] text-muted-foreground italic truncate max-w-[14rem]">
                                        {log.notes}
                                      </span>
                                    )}
                                    {((log as any).lateMinutes ?? 0) > 0 && (
                                      <span className="text-[10px] text-red-600 dark:text-red-400 font-semibold flex items-center gap-0.5">
                                        <AlertTriangle className="h-2.5 w-2.5" /> Late{" "}
                                        {fmtMins((log as any).lateMinutes)}
                                      </span>
                                    )}
                                    {log.clockOut &&
                                      ((log as any).earlyDepartureMinutes ?? 0) > 0 && (
                                        <span className="text-[10px] text-orange-600 dark:text-orange-400 font-semibold flex items-center gap-0.5">
                                          <AlertTriangle className="h-2.5 w-2.5" /> Left early{" "}
                                          {fmtMins((log as any).earlyDepartureMinutes)}
                                        </span>
                                      )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    data-testid={`button-edit-log-${log.id}`}
                                    onClick={() => openEdit(log)}
                                    className="h-6 w-6 flex items-center justify-center rounded-md hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                                    title="Edit entry"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    data-testid={`button-delete-log-${log.id}`}
                                    onClick={() => setDeletingLog(log)}
                                    className="h-6 w-6 flex items-center justify-center rounded-md hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                                    title="Delete entry"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div className="px-4 py-2.5 border-t border-border/40">
                        <button
                          onClick={() => {
                            setManualForm({
                              userId: member.userId,
                              clockIn: isoToLocal(new Date().toISOString()),
                              clockOut: "",
                              breakMinutes: 0,
                              notes: "",
                            });
                            setShowManualEntry(true);
                          }}
                          className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
                        >
                          <Plus className="h-3 w-3" /> Add entry for {member.name.split(" ")[0]}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </>
    )
  );
}
