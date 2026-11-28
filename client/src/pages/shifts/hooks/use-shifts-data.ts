import { type Shift } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { type ZReportData } from "../types";

export function useShifts() {
  return useQuery<Shift[]>({
    queryKey: ["/api/shifts"],
    select: (d) => (Array.isArray(d) ? d : []),
  });
}

export function useOpenShift() {
  return useQuery<Shift | null>({ queryKey: ["/api/shifts/open"], refetchInterval: 60000 });
}

export function useZReport(shiftId: number | null) {
  return useQuery<ZReportData>({
    queryKey: ["/api/shifts", shiftId, "z-report"],
    enabled: !!shiftId,
  });
}
