import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSettings } from "@/hooks/use-settings";
import { getBusinessFeatures } from "@/lib/business-features";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type Appointment,
  type ServiceStaff,
  type Customer,
  type ServiceRoom,
} from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { parse } from "date-fns";
import { Zap } from "lucide-react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { STATUS_CONFIG, formSchema } from "../constants";

export function AppointmentForm({
  initial,
  defaultDate,
  onClose,
}: {
  initial?: Appointment;
  defaultDate: string;
  onClose: () => void;
}) {
  const isEdit = !!initial?.id;
  const { data: staff = [] } = useQuery<ServiceStaff[]>({ queryKey: ["/api/service-staff"] });
  const { data: customers = [] } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });
  const { data: rooms = [] } = useQuery<ServiceRoom[]>({ queryKey: ["/api/service-rooms"] });
  const { data: settings } = useSettings();

  const { terminology, quickSuggestions } = getBusinessFeatures(
    (settings as any)?.businessType,
    (settings as any)?.businessSubType,
  );

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initial?.title ?? "",
      serviceType: initial?.serviceType ?? "",
      date: initial?.date ?? defaultDate,
      startTime: initial?.startTime ?? "09:00",
      endTime: initial?.endTime ?? "",
      duration: initial?.duration ?? 60,
      status: (initial?.status as any) ?? "scheduled",
      customerId: initial?.customerId ?? null,
      staffId: initial?.staffId ?? null,
      roomId: initial?.roomId ?? null,
      price: initial?.price ?? "0",
      tip: initial?.tip ?? "0",
      notes: initial?.notes ?? "",
    },
  });

  const watchedDate = form.watch("date");
  const watchedStartTime = form.watch("startTime");
  const watchedDuration = form.watch("duration");

  const { data: dateAppointments = [] } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments", watchedDate],
    queryFn: async () => {
      if (!watchedDate) return [];
      const res = await apiRequest("GET", `/api/appointments?date=${watchedDate}`);
      return res.json();
    },
    enabled: !!watchedDate,
  });

  const roomAvailability = useMemo(() => {
    const booked = new Set<number>();
    if (!watchedDate || !watchedStartTime || !watchedDuration) return booked;

    const slotStart = parse(`${watchedDate} ${watchedStartTime}`, "yyyy-MM-dd HH:mm", new Date());
    const slotEnd = new Date(slotStart.getTime() + Number(watchedDuration) * 60_000);

    for (const a of dateAppointments as Appointment[]) {
      if (!a.roomId) continue;
      if (a.id === initial?.id) continue;
      if (a.status === "cancelled" || a.status === "no_show") continue;

      const aStart = parse(`${a.date} ${a.startTime}`, "yyyy-MM-dd HH:mm", new Date());
      const aEnd = new Date(aStart.getTime() + Number(a.duration ?? 60) * 60_000);

      if (slotStart < aEnd && slotEnd > aStart) {
        booked.add(a.roomId);
      }
    }
    return booked;
  }, [dateAppointments, watchedDate, watchedStartTime, watchedDuration, initial?.id]);

  const mutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      if (isEdit) {
        await apiRequest("PUT", `/api/appointments/${initial!.id}`, data);
      } else {
        await apiRequest("POST", "/api/appointments", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      onClose();
    },
    onError: () => {},
  });

  const activeStaff = (staff as ServiceStaff[]).filter((s) => s.isActive);
  const currency = settings?.currency ?? "₱";

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((d) => mutation.mutate(d))}
        className="space-y-4 max-h-[72vh] overflow-y-auto pr-1"
      >
        {}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{terminology.service}</FormLabel>
              <FormControl>
                <Input
                  data-testid="input-appt-title"
                  placeholder={
                    quickSuggestions[0]
                      ? `e.g. ${quickSuggestions[0]}`
                      : `Enter ${terminology.service.toLowerCase()}`
                  }
                  {...field}
                />
              </FormControl>
              <FormMessage />
              {quickSuggestions.length > 0 && (
                <div className="flex gap-1.5 flex-wrap mt-1.5">
                  {quickSuggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => form.setValue("title", s)}
                      data-testid={`chip-service-${s.replace(/\s+/g, "-").toLowerCase()}`}
                      className={[
                        "text-xs px-2.5 py-1 rounded-full border transition-all flex items-center gap-0.5",
                        field.value === s
                          ? "border-primary bg-primary/10 text-primary font-medium"
                          : "border-border bg-muted/50 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                      ].join(" ")}
                    >
                      <Zap className="h-2.5 w-2.5 shrink-0" />
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </FormItem>
          )}
        />

        {}
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <Input data-testid="input-appt-date" type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Time</FormLabel>
                <FormControl>
                  <Input data-testid="input-appt-start-time" type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {}
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="duration"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Duration (min)</FormLabel>
                <FormControl>
                  <Input
                    data-testid="input-appt-duration"
                    type="number"
                    min={5}
                    step={5}
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value ?? "scheduled"}>
                  <FormControl>
                    <SelectTrigger data-testid="select-appt-status">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {}
        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{terminology.customer}</FormLabel>
              <Select
                onValueChange={(v) => field.onChange(v === "none" ? null : Number(v))}
                defaultValue={field.value?.toString() ?? "none"}
              >
                <FormControl>
                  <SelectTrigger data-testid="select-appt-customer">
                    <SelectValue
                      placeholder={`Select ${terminology.customer.toLowerCase()} (optional)`}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="none">
                    Walk-in / No {terminology.customer.toLowerCase()}
                  </SelectItem>
                  {(customers as Customer[]).map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      {c.name}
                      {c.phone ? ` · ${c.phone}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        {}
        {activeStaff.length > 0 && (
          <FormField
            control={form.control}
            name="staffId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{terminology.staff}</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(v === "none" ? null : Number(v))}
                  defaultValue={field.value?.toString() ?? "none"}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-appt-staff">
                      <SelectValue
                        placeholder={`Select ${terminology.staff.toLowerCase()} (optional)`}
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Any available</SelectItem>
                    {activeStaff.map((s) => (
                      <SelectItem key={s.id} value={s.id.toString()}>
                        <span className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full inline-block"
                            style={{ backgroundColor: s.color ?? "#6366f1" }}
                          />
                          {s.name}
                          {s.specialty ? ` (${s.specialty})` : ""}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        )}

        {}
        {(rooms as ServiceRoom[]).length > 0 && (
          <FormField
            control={form.control}
            name="roomId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{terminology.room}</FormLabel>
                <div className="grid grid-cols-2 gap-2">
                  {}
                  <button
                    type="button"
                    onClick={() => field.onChange(null)}
                    data-testid="room-card-none"
                    className={[
                      "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all text-left",
                      field.value === null
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                    ].join(" ")}
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40 shrink-0" />
                    Any available
                  </button>

                  {(rooms as ServiceRoom[]).map((r) => {
                    const isBooked = roomAvailability.has(r.id);
                    const isSelected = field.value === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        disabled={isBooked && !isSelected}
                        onClick={() => {
                          if (!isBooked || isSelected) field.onChange(isSelected ? null : r.id);
                        }}
                        data-testid={`room-card-${r.id}`}
                        className={[
                          "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all text-left",
                          isBooked && !isSelected
                            ? "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-muted-foreground opacity-60 cursor-not-allowed"
                            : isSelected
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-card text-foreground hover:border-green-400",
                        ].join(" ")}
                      >
                        <span
                          className={[
                            "h-2.5 w-2.5 rounded-full shrink-0",
                            isBooked ? "bg-red-500" : "bg-green-500",
                          ].join(" ")}
                        />
                        <span className="truncate flex-1">{r.name}</span>
                        {isBooked && (
                          <span className="text-[10px] text-red-500 shrink-0">Booked</span>
                        )}
                        {!isBooked && (
                          <span className="text-[10px] text-green-600 shrink-0">Free</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-green-500 inline-block" /> Free at this
                    time
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-red-500 inline-block" /> Booked at this
                    time
                  </span>
                </p>
              </FormItem>
            )}
          />
        )}

        {}
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price ({currency})</FormLabel>
                <FormControl>
                  <Input
                    data-testid="input-appt-price"
                    type="number"
                    min={0}
                    step={0.01}
                    {...field}
                    value={field.value ?? "0"}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tip"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tip ({currency})</FormLabel>
                <FormControl>
                  <Input
                    data-testid="input-appt-tip"
                    type="number"
                    min={0}
                    step={0.01}
                    {...field}
                    value={field.value ?? "0"}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea
                  data-testid="input-appt-notes"
                  placeholder="Special requests, preferences…"
                  rows={2}
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex gap-2 pt-2">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1"
            disabled={mutation.isPending}
            data-testid="button-save-appt"
          >
            {mutation.isPending ? "Saving…" : isEdit ? `Update` : terminology.bookButton}
          </Button>
        </div>
      </form>
    </Form>
  );
}
