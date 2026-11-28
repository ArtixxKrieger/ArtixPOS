import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useSettings } from "@/hooks/use-settings";
import { getBusinessFeatures } from "@/lib/business-features";
import { formatCurrency } from "@/lib/format";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  type Appointment,
  type ServiceStaff,
  type Customer,
  type ServiceRoom,
} from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, parseISO, isToday, subDays, addDays } from "date-fns";
import { Plus, ChevronLeft, ChevronRight, CalendarDays, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { AppointmentCard } from "./components/AppointmentCard";
import { AppointmentForm } from "./components/AppointmentForm";
import { CheckoutDialog } from "./components/CheckoutDialog";
import { STATUS_CONFIG } from "./constants";

export default function AppointmentsPage() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | undefined>();
  const [confirmDelete, setConfirmDelete] = useState<Appointment | undefined>();
  const [checkoutAppt, setCheckoutAppt] = useState<Appointment | undefined>();
  const [filterStaff, setFilterStaff] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const { data: settings } = useSettings();
  const { terminology } = getBusinessFeatures(
    (settings as any)?.businessType,
    (settings as any)?.businessSubType,
  );

  const { data: appointments = [], isLoading: _isLoading } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments", selectedDate],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/appointments?date=${selectedDate}`);
      return res.json();
    },
  });

  const { data: staff = [] } = useQuery<ServiceStaff[]>({ queryKey: ["/api/service-staff"] });
  const { data: customers = [] } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });
  const { data: rooms = [] } = useQuery<ServiceRoom[]>({ queryKey: ["/api/service-rooms"] });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) =>
      apiRequest("PUT", `/api/appointments/${id}`, { status }),
    onMutate: async ({ id, status }: { id: number; status: string }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/appointments"] });
      const previous = queryClient.getQueryData<any[]>(["/api/appointments"]);
      queryClient.setQueryData<any[]>(["/api/appointments"], (old) =>
        old ? old.map((a) => (a.id === id ? { ...a, status } : a)) : [],
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(["/api/appointments"], ctx.previous);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/appointments/${id}`),
    onMutate: async (id: number) => {
      await queryClient.cancelQueries({ queryKey: ["/api/appointments"] });
      const previous = queryClient.getQueryData<any[]>(["/api/appointments"]);
      queryClient.setQueryData<any[]>(["/api/appointments"], (old) =>
        old ? old.filter((a) => a.id !== id) : [],
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(["/api/appointments"], ctx.previous);
    },
    onSuccess: () => {
      setConfirmDelete(undefined);
    },
  });

  const parsedDate = parseISO(selectedDate);
  const isSelectedToday = isToday(parsedDate);

  const filtered = (appointments as Appointment[]).filter((a) => {
    if (filterStaff !== "all" && a.staffId?.toString() !== filterStaff) return false;
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    return true;
  });

  const scheduled = filtered.filter((a) => a.status === "scheduled" || a.status === "confirmed");
  const inProgress = filtered.filter((a) => a.status === "in_progress");
  const done = filtered.filter(
    (a) => a.status === "completed" || a.status === "cancelled" || a.status === "no_show",
  );

  const completedToday = (appointments as Appointment[]).filter((a) => a.status === "completed");
  const totalRevenue = completedToday.reduce(
    (s, a) => s + Number(a.price ?? 0) + Number(a.tip ?? 0),
    0,
  );
  const currency = settings?.currency ?? "₱";

  return (
    <div className="space-y-5">
      {}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{terminology.page}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filtered.length}{" "}
            {filtered.length !== 1
              ? terminology.entryPlural.toLowerCase()
              : terminology.entry.toLowerCase()}{" "}
            today
            {totalRevenue > 0 && ` · ${formatCurrency(totalRevenue, currency)} earned`}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(undefined);
            setDialogOpen(true);
          }}
          data-testid="button-add-appointment"
        >
          <Plus className="h-4 w-4 mr-1.5" /> {terminology.bookButton}
        </Button>
      </div>

      {}
      <div className="flex items-center justify-between bg-card border border-border rounded-2xl p-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSelectedDate(format(subDays(parsedDate, 1), "yyyy-MM-dd"))}
          data-testid="button-prev-day"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-center">
          <p className="font-semibold text-foreground">{format(parsedDate, "EEEE, MMMM d")}</p>
          {isSelectedToday && (
            <Badge variant="default" className="text-[10px] mt-0.5">
              Today
            </Badge>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSelectedDate(format(addDays(parsedDate, 1), "yyyy-MM-dd"))}
          data-testid="button-next-day"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[-3, -2, -1, 0, 1, 2, 3].map((offset) => {
          const d = format(addDays(new Date(), offset), "yyyy-MM-dd");
          const isSelected = d === selectedDate;
          const today = isToday(parseISO(d));
          return (
            <button
              key={d}
              onClick={() => setSelectedDate(d)}
              data-testid={`button-day-${d}`}
              className={[
                "flex flex-col items-center min-w-[48px] py-2 px-1 rounded-xl text-xs font-medium transition-all",
                isSelected
                  ? "bg-primary text-white shadow-md shadow-primary/30"
                  : today
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              <span className="text-[10px] uppercase">{format(parseISO(d), "EEE")}</span>
              <span className="text-base font-bold leading-tight">{format(parseISO(d), "d")}</span>
            </button>
          );
        })}
      </div>

      {}
      {(staff as ServiceStaff[]).length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <Select value={filterStaff} onValueChange={setFilterStaff}>
            <SelectTrigger className="w-40 h-8 text-xs" data-testid="select-filter-staff">
              <SelectValue placeholder={`All ${terminology.staff}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All {terminology.staff}</SelectItem>
              {(staff as ServiceStaff[]).map((s) => (
                <SelectItem key={s.id} value={s.id.toString()}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-36 h-8 text-xs" data-testid="select-filter-status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
            <CalendarDays className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="font-semibold text-foreground">{terminology.emptyState}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {terminology.bookButton} a new {terminology.entry.toLowerCase()} for{" "}
            {format(parsedDate, "MMMM d")}
          </p>
          <Button
            className="mt-4"
            onClick={() => {
              setEditing(undefined);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-1.5" /> {terminology.bookButton} {terminology.entry}
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {inProgress.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                In Progress ({inProgress.length})
              </h2>
              <div className="space-y-2">
                {inProgress.map((a) => (
                  <AppointmentCard
                    key={a.id}
                    appt={a}
                    staff={staff as ServiceStaff[]}
                    customers={customers as Customer[]}
                    rooms={rooms as ServiceRoom[]}
                    terminology={terminology}
                    onEdit={() => {
                      setEditing(a);
                      setDialogOpen(true);
                    }}
                    onStatusChange={(s) => statusMutation.mutate({ id: a.id, status: s })}
                    onDelete={() => setConfirmDelete(a)}
                    onCheckout={() => setCheckoutAppt(a)}
                  />
                ))}
              </div>
            </section>
          )}
          {scheduled.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Upcoming ({scheduled.length})
              </h2>
              <div className="space-y-2">
                {scheduled.map((a) => (
                  <AppointmentCard
                    key={a.id}
                    appt={a}
                    staff={staff as ServiceStaff[]}
                    customers={customers as Customer[]}
                    rooms={rooms as ServiceRoom[]}
                    terminology={terminology}
                    onEdit={() => {
                      setEditing(a);
                      setDialogOpen(true);
                    }}
                    onStatusChange={(s) => statusMutation.mutate({ id: a.id, status: s })}
                    onDelete={() => setConfirmDelete(a)}
                    onCheckout={() => setCheckoutAppt(a)}
                  />
                ))}
              </div>
            </section>
          )}
          {done.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Done / Closed ({done.length})
              </h2>
              <div className="space-y-2">
                {done.map((a) => (
                  <AppointmentCard
                    key={a.id}
                    appt={a}
                    staff={staff as ServiceStaff[]}
                    customers={customers as Customer[]}
                    rooms={rooms as ServiceRoom[]}
                    terminology={terminology}
                    onEdit={() => {
                      setEditing(a);
                      setDialogOpen(true);
                    }}
                    onStatusChange={(s) => statusMutation.mutate({ id: a.id, status: s })}
                    onDelete={() => setConfirmDelete(a)}
                    onCheckout={() => setCheckoutAppt(a)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {}
      <Dialog
        open={dialogOpen}
        onOpenChange={(v) => {
          if (!v) setEditing(undefined);
          setDialogOpen(v);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" />
              {editing
                ? `Edit ${terminology.entry}`
                : `${terminology.bookButton} ${terminology.entry}`}
            </DialogTitle>
          </DialogHeader>
          <AppointmentForm
            initial={editing}
            defaultDate={selectedDate}
            onClose={() => {
              setEditing(undefined);
              setDialogOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>

      {}
      <Dialog
        open={!!checkoutAppt}
        onOpenChange={(v) => {
          if (!v) setCheckoutAppt(undefined);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              Complete {terminology.entry}
            </DialogTitle>
          </DialogHeader>
          {checkoutAppt && (
            <CheckoutDialog
              appt={checkoutAppt}
              staff={staff as ServiceStaff[]}
              customers={customers as Customer[]}
              onClose={() => setCheckoutAppt(undefined)}
            />
          )}
        </DialogContent>
      </Dialog>

      {}
      <Dialog
        open={!!confirmDelete}
        onOpenChange={(v) => {
          if (!v) setConfirmDelete(undefined);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete {terminology.entry}?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Delete <strong>{confirmDelete?.title}</strong> on {confirmDelete?.date} at{" "}
            {confirmDelete?.startTime}?
          </p>
          <div className="flex gap-2 mt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setConfirmDelete(undefined)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              disabled={deleteMutation.isPending}
              onClick={() => confirmDelete && deleteMutation.mutate(confirmDelete.id)}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
