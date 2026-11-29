import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiRequest } from "@/lib/api";

export interface ActiveSession {
  id: string;
  jti: string;
  userId: string;
  deviceName: string | null;
  ipAddress: string | null;
  createdAt: string | null;
  lastSeenAt: string | null;
  expiresAt: string;
  current: boolean;
}

const QK = ["sessions"] as const;

export function useSessions() {
  return useQuery<ActiveSession[]>({
    queryKey: QK,
    queryFn: async () => {
      return await apiGet<ActiveSession[]>("/api/sessions");
    },
    staleTime: 30_000,
  });
}

export function useRevokeSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => apiRequest("DELETE", `/api/sessions/${sessionId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK });
    },
    onError: () => {},
  });
}

export function useRevokeAllOtherSessions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest("DELETE", "/api/sessions"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK });
    },
    onError: () => {},
  });
}
