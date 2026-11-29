import { describe, it, expect } from "vitest";
import { AxiosError } from "axios";
import { normaliseError } from "../client/src/lib/api";

function axiosError(status: number, data: unknown) {
  return new AxiosError("ERR_BAD_REQUEST", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    statusText: "Conflict",
    headers: {},
    config: {} as never,
    data,
  } as never);
}

describe("normaliseError", () => {
  it("preserves body.code so PENDING_ORDER_* handling can match", () => {
    const out = normaliseError(
      axiosError(409, { code: "PENDING_ORDER_GONE", message: "gone" }),
    ) as unknown as { code?: string; status?: number };
    expect(out.status).toBe(409);
    expect(out.code).toBe("PENDING_ORDER_GONE");
  });

  it("falls back to the message when no body code exists", () => {
    const out = normaliseError(axiosError(400, { message: "bad input" }));
    expect(out.message).toBe("bad input");
    expect((out as { code?: string }).code).toBeUndefined();
  });
});
