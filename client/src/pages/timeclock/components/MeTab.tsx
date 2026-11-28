import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Coffee,
  TrendingUp,
  LogOut,
  LogIn,
  Timer,
  Calendar,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { DAY_LABELS, OT_THRESHOLD_MINS } from "../constants";
import { fmt12, fmtMins, fmtMs, fmtTime, getNetMins } from "../utils";
import type { TimeClockController } from "../hooks/use-timeclock-controller";

export function MeTab({ ctl }: { ctl: TimeClockController }) {
  const {
    now,
    tab,
    setShowClockIn,
    setShowClockOut,
    setClockInNotes,
    setClockOutNotes,
    activeLog,
    clockOutMutation,
    breakStartMutation,
    breakEndMutation,
    isClockedIn,
    isOnBreak,
    grossElapsedMs,
    currentBreakMs,
    netElapsedMs,
    todayNetMins,
    todayOTMins,
    weekNetMins,
    weekDayMins,
    maxDayMins,
    groups,
    isLoading,
  } = ctl;

  return (
    tab === "me" && (
      <>
        {}
        <div className="bg-card border border-border rounded-3xl p-6 flex flex-col items-center gap-5 text-center">
          <div>
            <p className="text-5xl font-bold tracking-tight tabular-nums">
              {now.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </div>

          {isOnBreak ? (
            <div className="flex flex-col items-center gap-1.5">
              <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20 border text-sm px-4 py-1.5">
                <Coffee className="h-3.5 w-3.5 mr-1.5" />
                On Break · {fmtMs(currentBreakMs)}
              </Badge>
              <p className="text-[11px] text-muted-foreground">
                Shift started at {activeLog && fmtTime(activeLog.clockIn)} · {fmtMs(netElapsedMs)}{" "}
                net
              </p>
              {(activeLog?.breakMinutes ?? 0) > 0 && (
                <p className="text-[10px] text-amber-600/70 dark:text-amber-400/70">
                  {activeLog!.breakMinutes}m previously taken
                </p>
              )}
            </div>
          ) : isClockedIn ? (
            <div className="flex flex-col items-center gap-1.5">
              <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 border text-sm px-4 py-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
                Clocked In · {fmtMs(netElapsedMs)}
              </Badge>
              {(activeLog?.breakMinutes ?? 0) > 0 && (
                <p className="text-[11px] text-muted-foreground">
                  {activeLog!.breakMinutes}m break taken · {fmtMs(grossElapsedMs)} gross
                </p>
              )}
              {netElapsedMs > OT_THRESHOLD_MINS * 60000 && (
                <Badge className="bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/20 border text-xs px-3 py-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  OT +{fmtMs(netElapsedMs - OT_THRESHOLD_MINS * 60000)}
                </Badge>
              )}
            </div>
          ) : (
            <Badge className="bg-muted text-muted-foreground border border-border text-sm px-4 py-1.5">
              Clocked Out
            </Badge>
          )}

          {!isLoading &&
            (isClockedIn ? (
              <div className="flex flex-col gap-2.5 w-full max-w-xs">
                {isOnBreak ? (
                  <Button
                    size="lg"
                    className="w-full rounded-2xl gap-2 bg-amber-500 hover:bg-amber-600 text-white"
                    onClick={() => breakEndMutation.mutate()}
                    disabled={breakEndMutation.isPending}
                  >
                    <Coffee className="h-5 w-5" /> End Break
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full rounded-2xl gap-2 border-amber-400/50 text-amber-600 hover:bg-amber-500/10 dark:text-amber-400"
                    onClick={() => breakStartMutation.mutate()}
                    disabled={breakStartMutation.isPending}
                  >
                    <Coffee className="h-5 w-5" /> Start Break
                  </Button>
                )}
                <Button
                  size="lg"
                  variant="destructive"
                  className="w-full rounded-2xl gap-2"
                  onClick={() => {
                    setClockOutNotes("");
                    setShowClockOut(true);
                  }}
                  disabled={isOnBreak || clockOutMutation.isPending}
                  data-testid="button-clock-out"
                >
                  <LogOut className="h-5 w-5" /> Clock Out
                </Button>
                {isOnBreak && (
                  <p className="text-[11px] text-center text-muted-foreground">
                    End your break before clocking out
                  </p>
                )}
              </div>
            ) : (
              <Button
                size="lg"
                className="w-44 rounded-2xl gap-2"
                onClick={() => {
                  setClockInNotes("");
                  setShowClockIn(true);
                }}
                data-testid="button-clock-in"
              >
                <LogIn className="h-5 w-5" /> Clock In
              </Button>
            ))}
        </div>

        {}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1.5">
              <Timer className="h-3.5 w-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wide">Today</span>
            </div>
            <p className="text-xl font-bold tabular-nums">{fmtMins(todayNetMins)}</p>
            <p className="text-[10px] text-muted-foreground">net hours</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wide">This Week</span>
            </div>
            <p className="text-xl font-bold tabular-nums">{fmtMins(weekNetMins)}</p>
            <p className="text-[10px] text-muted-foreground">net hours</p>
          </div>
          <div
            className={cn(
              "border rounded-2xl p-4 transition-colors",
              todayOTMins > 0 ? "bg-orange-500/10 border-orange-400/30" : "bg-card border-border",
            )}
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <TrendingUp
                className={cn(
                  "h-3.5 w-3.5",
                  todayOTMins > 0 ? "text-orange-500" : "text-muted-foreground",
                )}
              />
              <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                Overtime
              </span>
            </div>
            <p
              className={cn(
                "text-xl font-bold tabular-nums",
                todayOTMins > 0 ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground",
              )}
            >
              {todayOTMins > 0 ? fmtMins(todayOTMins) : "—"}
            </p>
            <p className="text-[10px] text-muted-foreground">today</p>
          </div>
        </div>

        {}
        <div className="bg-card border border-border rounded-2xl p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-3">
            This Week
          </h3>
          <div className="grid grid-cols-7 gap-1">
            {DAY_LABELS.map((day, i) => {
              const mins = weekDayMins[i];
              const pct = maxDayMins > 0 ? (mins / maxDayMins) * 100 : 0;
              const isToday = new Date().getDay() === i;
              const hasOT = mins > OT_THRESHOLD_MINS;
              return (
                <div key={day} className="flex flex-col items-center gap-1.5">
                  <div className="w-full flex flex-col justify-end" style={{ height: 72 }}>
                    <div
                      className={cn(
                        "w-full rounded-md transition-all",
                        mins === 0
                          ? "bg-border/40"
                          : hasOT
                            ? "bg-orange-500/70"
                            : isToday
                              ? "bg-primary"
                              : "bg-primary/50",
                      )}
                      style={{ height: mins > 0 ? `${Math.max(6, pct)}%` : 4 }}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-semibold",
                      isToday ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {day}
                  </span>
                  <span className="text-[9px] text-muted-foreground tabular-nums">
                    {mins > 0 ? (mins >= 60 ? `${Math.floor(mins / 60)}h` : `${mins}m`) : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {}
        <div className="space-y-4">
          <h2 className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            History
          </h2>
          {groups.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="h-9 w-9 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No time logs yet</p>
            </div>
          ) : (
            groups.map(({ date, ls }) => {
              const dayNetMins = ls
                .filter((l) => l.clockOut)
                .reduce((s, l) => s + getNetMins(l), 0);
              const dayOT = Math.max(0, dayNetMins - OT_THRESHOLD_MINS);
              return (
                <div key={date} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <p className="text-xs font-semibold text-muted-foreground shrink-0">{date}</p>
                    <div className="flex-1 h-px bg-border" />
                    <div className="flex items-center gap-2 shrink-0">
                      {dayOT > 0 && (
                        <span className="text-[10px] font-bold text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full">
                          +{fmtMins(dayOT)} OT
                        </span>
                      )}
                      <p className="text-xs text-muted-foreground">{fmtMins(dayNetMins)} net</p>
                    </div>
                  </div>
                  {ls.map((log) => {
                    const netMins = getNetMins(log);
                    const brkMins = log.breakMinutes ?? 0;
                    const grossMins = log.clockOut
                      ? Math.floor(
                          (new Date(log.clockOut).getTime() - new Date(log.clockIn).getTime()) /
                            60000,
                        )
                      : 0;
                    return (
                      <div
                        key={log.id}
                        data-testid={`row-timelog-${log.id}`}
                        className="bg-card border border-border rounded-xl px-4 py-3"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={cn(
                                "h-2 w-2 rounded-full shrink-0",
                                log.clockOut ? "bg-emerald-500" : "bg-amber-500 animate-pulse",
                              )}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold">
                                {fmtTime(log.clockIn)} →{" "}
                                {log.clockOut ? fmtTime(log.clockOut) : "Active"}
                              </p>
                              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                                {log.notes && (
                                  <p className="text-xs text-muted-foreground truncate">
                                    {log.notes}
                                  </p>
                                )}
                                {log.clockOutNotes && (
                                  <p className="text-xs text-muted-foreground/70 truncate italic">
                                    {log.clockOutNotes}
                                  </p>
                                )}
                                {brkMins > 0 && (
                                  <span className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                                    <Coffee className="h-2.5 w-2.5" /> {brkMins}m break
                                  </span>
                                )}
                                {(log as any).scheduledStart && (
                                  <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                    <Calendar className="h-2.5 w-2.5" /> sched{" "}
                                    {fmt12((log as any).scheduledStart)}–
                                    {fmt12((log as any).scheduledEnd)}
                                  </span>
                                )}
                                {((log as any).lateMinutes ?? 0) > 0 && (
                                  <span className="text-[10px] text-red-600 dark:text-red-400 flex items-center gap-0.5 font-semibold">
                                    <AlertTriangle className="h-2.5 w-2.5" /> Late{" "}
                                    {fmtMins((log as any).lateMinutes)}
                                  </span>
                                )}
                                {log.clockOut && ((log as any).earlyDepartureMinutes ?? 0) > 0 && (
                                  <span className="text-[10px] text-orange-600 dark:text-orange-400 flex items-center gap-0.5 font-semibold">
                                    <AlertTriangle className="h-2.5 w-2.5" /> Left early{" "}
                                    {fmtMins((log as any).earlyDepartureMinutes)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-bold tabular-nums">
                              {log.clockOut ? fmtMins(netMins) : "—"}
                            </p>
                            {brkMins > 0 && log.clockOut && (
                              <p className="text-[10px] text-muted-foreground tabular-nums">
                                {fmtMins(grossMins)} gross
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </>
    )
  );
}
