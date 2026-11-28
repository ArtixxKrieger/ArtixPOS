import { ALL_DENOMS } from "./constants";
import { type CashAdj, type DenomMap } from "./types";

export function emptyDenoms(): DenomMap {
  return Object.fromEntries(ALL_DENOMS.map((d) => [d, 0]));
}

export function denomTotal(d: DenomMap): number {
  return ALL_DENOMS.reduce((s, v) => s + (d[v] || 0) * v, 0);
}

export function parseDenoms(json: string | null | undefined): DenomMap {
  try {
    return json ? { ...emptyDenoms(), ...JSON.parse(json) } : emptyDenoms();
  } catch {
    return emptyDenoms();
  }
}

export function parseAdjs(json: string | null | undefined): CashAdj[] {
  try {
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
}
