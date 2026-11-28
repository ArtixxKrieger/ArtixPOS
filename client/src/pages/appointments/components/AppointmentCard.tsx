import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/use-settings";
import { getBusinessFeatures } from "@/lib/business-features";
import { formatCurrency } from "@/lib/format";
import {
  type Appointment,
  type ServiceStaff,
  type Customer,
  type ServiceRoom,
} from "@shared/schema";
import { Clock, User, DoorOpen, Receipt, Edit, Trash2, CheckCircle2 } from "lucide-react";
import { STATUS_CONFIG } from "../constants";

export function AppointmentCard({
  appt,
  staff,
  customers,
  rooms,
  terminology,
  onEdit,
  onStatusChange,
  onDelete,
  onCheckout,
}: {
  appt: Appointment;
  staff: ServiceStaff[];
  customers: Customer[];
  rooms: ServiceRoom[];
  terminology: ReturnType<typeof getBusinessFeatures>["terminology"];
  onEdit: () => void;
  onStatusChange: (status: string) => void;
  onDelete: () => void;
  onCheckout: () => void;
}) {
  const { data: settings } = useSettings();
  const currency = settings?.currency ?? "₱";
  const sc = STATUS_CONFIG[appt.status ?? "scheduled"] ?? STATUS_CONFIG.scheduled;
  const assignedStaff = staff.find((s) => s.id === appt.staffId);
  const customer = customers.find((c) => c.id === appt.customerId);
  const assignedRoom = rooms.find((r) => r.id === appt.roomId);
  const isCompleted = appt.status === "completed";
  const isCancelled = appt.status === "cancelled" || appt.status === "no_show";

  const totalPaid = Number(appt.price ?? 0) + Number(appt.tip ?? 0);

  return (
    <div
      data-testid={`card-appointment-${appt.id}`}
      className={`border rounded-2xl p-4 transition-all ${sc.bg}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {}
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${sc.bg} ${sc.color}`}
            >
              {sc.label}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {appt.startTime} · {appt.duration ?? 60} min
            </span>
          </div>

          {}
          <p className="font-semibold text-foreground text-base">{appt.title}</p>

          {}
          {customer && (
            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
              <User className="h-3.5 w-3.5 shrink-0" />
              {customer.name}
              {customer.phone ? ` · ${customer.phone}` : ""}
            </p>
          )}

          {}
          {assignedStaff && (
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: assignedStaff.color ?? "#6366f1" }}
              />
              {assignedStaff.name}
              {assignedStaff.specialty ? ` · ${assignedStaff.specialty}` : ""}
            </p>
          )}

          {}
          {assignedRoom && (
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <DoorOpen className="h-3.5 w-3.5 shrink-0" />
              {terminology.room}:{" "}
              <span className="font-medium text-foreground">{assignedRoom.name}</span>
            </p>
          )}

          {}
          {isCompleted && totalPaid > 0 && (
            <p className="text-sm font-semibold text-green-600 dark:text-green-400 mt-1.5 flex items-center gap-1.5">
              <Receipt className="h-3.5 w-3.5 shrink-0" />
              {formatCurrency(totalPaid, currency)}
              {Number(appt.tip ?? 0) > 0 && (
                <span className="text-xs font-normal text-muted-foreground">
                  (incl. {formatCurrency(Number(appt.tip), currency)} tip)
                </span>
              )}
            </p>
          )}
        </div>

        {}
        <div className="flex gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onEdit}
            data-testid={`button-edit-appt-${appt.id}`}
          >
            <Edit className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={onDelete}
            data-testid={`button-delete-appt-${appt.id}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {}
      {appt.notes && <p className="text-xs text-muted-foreground mt-2 italic">"{appt.notes}"</p>}

      {}
      {!isCompleted && !isCancelled && (
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {}
          <button
            onClick={onCheckout}
            data-testid={`button-checkout-${appt.id}`}
            className="text-[11px] px-3 py-1 rounded-full bg-green-600 text-white font-semibold hover:bg-green-700 transition-colors flex items-center gap-1 shadow-sm"
          >
            <CheckCircle2 className="h-3 w-3" /> → Completed
          </button>

          {}
          {["confirmed", "in_progress", "cancelled", "no_show"].map(
            (s) =>
              s !== appt.status && (
                <button
                  key={s}
                  onClick={() => onStatusChange(s)}
                  data-testid={`button-status-${s}-${appt.id}`}
                  className="text-[11px] px-2 py-0.5 rounded-full bg-background/70 border border-border hover:border-foreground/30 text-muted-foreground hover:text-foreground transition-colors"
                >
                  → {STATUS_CONFIG[s]?.label}
                </button>
              ),
          )}
        </div>
      )}
    </div>
  );
}
