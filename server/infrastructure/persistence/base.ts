import { dbSystem } from "../../db";
import { users } from "@shared/schema";
import { eq, and, isNotNull } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

export const _tenantUserCache = new Map<string, { ids: string[]; at: number }>();
export const TENANT_CACHE_TTL = 5 * 60 * 1000;

export const SCHEDULE_GRACE_MINS = 5;

export function invalidateTenantCache(userId: string): void {
  _tenantUserCache.delete(userId);
  _inflightTenantLookups.delete(userId);
}

const _inflightTenantLookups = new Map<string, Promise<string[]>>();

export async function getTenantUserIds(userId: string): Promise<string[]> {
  const cached = _tenantUserCache.get(userId);
  if (cached && Date.now() - cached.at < TENANT_CACHE_TTL) return cached.ids;

  const inflight = _inflightTenantLookups.get(userId);
  if (inflight) return inflight;

  const promise = (async (): Promise<string[]> => {
    try {
      const anchor = alias(users, "anchor");
      const rows = await dbSystem
        .select({ id: users.id })
        .from(users)
        .innerJoin(
          anchor,
          and(
            eq(anchor.id, userId),
            isNotNull(anchor.tenantId),
            eq(users.tenantId, anchor.tenantId),
          ),
        );
      const ids = rows.length > 0 ? rows.map((r) => r.id) : [userId];
      _tenantUserCache.set(userId, { ids, at: Date.now() });
      return ids;
    } finally {
      _inflightTenantLookups.delete(userId);
    }
  })();

  _inflightTenantLookups.set(userId, promise);
  return promise;
}
