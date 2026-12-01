
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) ?? "";

export const NATIVE_TOKEN_KEY = "cafebara_native_token";

export function resolveUrl(url: string): string {
  if (API_BASE && url.startsWith("/")) return `${API_BASE}${url}`;
  return url;
}

export function setNativeToken(token: string) {
  localStorage.setItem(NATIVE_TOKEN_KEY, token);
}

export function clearNativeToken() {
  localStorage.removeItem(NATIVE_TOKEN_KEY);
}

export function getNativeToken(): string | null {
  return localStorage.getItem(NATIVE_TOKEN_KEY) ?? sessionStorage.getItem(NATIVE_TOKEN_KEY);
}

function getAuthHeaders(): Record<string, string> {
  const token = getNativeToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getCredentials(): "include" | "omit" {
  if (API_BASE) return "omit";
  return "include";
}

const UNSAFE_METHODS = new Set(["POST", "PUT", "DELETE", "PATCH"]);

let _csrfTokenCache = "";

export function storeCsrfToken(token: string) {
  if (token) _csrfTokenCache = token;
}

export function clearCsrfToken() {
  _csrfTokenCache = "";
}

function getCsrfToken(): string {
  if (_csrfTokenCache) return _csrfTokenCache;
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
  return match?.[1] ?? "";
}

export function getCsrfHeaders(method: string): Record<string, string> {
  if (!UNSAFE_METHODS.has(method.toUpperCase())) return {};
  if (API_BASE) return {};
  const token = getCsrfToken();
  return token ? { "X-CSRF-Token": token } : {};
}

export class ApiError extends Error {
  status?: number;
  code?: string;
  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const REQUEST_TIMEOUT_MS = 20_000;
const MAX_503_RETRIES = 3;
const BASE_503_DELAY_MS = 1_000;

const NO_REDIRECT_401 = ["/api/auth/", "/api/staff-pin/"];

let _sessionExpiredAt = 0;

let _authenticatedUserId: string | null = null;

export function setAuthenticatedUserId(id: string | null): void {
  _authenticatedUserId = id;
}

function handleUnauthorized(url: string) {
  const isSelfHandled = NO_REDIRECT_401.some((prefix) => url.includes(prefix));
  if (
    !isSelfHandled &&
    _authenticatedUserId &&
    typeof window !== "undefined" &&
    !window.location.pathname.startsWith("/login") &&
    !window.location.pathname.startsWith("/staff-clock-in")
  ) {
    const now = Date.now();
    if (now - _sessionExpiredAt > 3000) {
      _sessionExpiredAt = now;
      window.dispatchEvent(new CustomEvent("auth:session-expired"));
    }
  }
}

function captureServerError(url: string, method: string, status: number, body: unknown) {
  import("@/lib/error-capture")
    .then(({ captureError }) => {
      captureError("api_error", `${method} ${url} → ${status}`, undefined, {
        status,
        method,
        url,
        responseData: body,
      });
    })
    .catch(() => {});
}

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

function retryDelayMs(attempt: number, retryAfter: string | null): number {
  const serverMs = retryAfter ? parseFloat(retryAfter) * 1_000 : null;
  const backoff = Math.min(BASE_503_DELAY_MS * 2 ** attempt, 10_000);
  const jitter = backoff * 0.2 * (Math.random() * 2 - 1);
  return Math.round(serverMs ?? backoff + jitter);
}

async function executeRequest(
  method: string,
  url: string,
  data: unknown,
  signal?: AbortSignal,
): Promise<{ res: Response; text: string }> {
  for (let attempt = 0; ; attempt++) {
    const controller = signal ? null : new AbortController();
    const timer = controller
      ? setTimeout(
          () => controller.abort(new DOMException("Request timed out", "TimeoutError")),
          REQUEST_TIMEOUT_MS,
        )
      : null;

    const headers: Record<string, string> = {
      ...getAuthHeaders(),
      ...getCsrfHeaders(method),
    };
    if (data !== undefined) headers["Content-Type"] = "application/json";

    let res: Response;
    try {
      res = await fetch(url, {
        method,
        credentials: getCredentials(),
        headers,
        body: data === undefined ? undefined : JSON.stringify(data),
        signal: signal ?? controller!.signal,
      });
    } finally {
      if (timer !== null) clearTimeout(timer);
    }

    const echoed = res.headers.get("x-csrf-token");
    if (echoed) storeCsrfToken(echoed);

    if (res.status === 503 && attempt < MAX_503_RETRIES) {
      await sleep(retryDelayMs(attempt, res.headers.get("retry-after")));
      continue;
    }

    const text = await res.text();
    return { res, text };
  }
}

function parseBody(text: string): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export function normaliseError(err: unknown): Error {
  if (err instanceof ApiError) return err;

  const shaped = err as {
    message?: string;
    response?: { status?: number; data?: { code?: unknown; message?: unknown } };
  };
  const status = shaped?.response?.status;
  const body = shaped?.response?.data;
  if (status != null || body) {
    const code = typeof body?.code === "string" ? body.code : undefined;
    const message =
      (typeof body?.message === "string" && body.message) ||
      shaped?.message ||
      (status != null ? `Request failed (${status})` : "Request failed");
    return new ApiError(message, status, code);
  }

  if (err instanceof Error) return err;
  return new Error(String(err));
}

export interface ApiResponse {
  ok: true;
  status: number;
  statusText: string;
  headers: Headers;
  data: any;
  json: () => Promise<any>;
  text: () => Promise<string>;
}

function toApiResponse(res: Response, text: string): ApiResponse {
  const data = parseBody(text) as any;
  return {
    ok: true,
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
    data,
    json: async () => data,
    text: async () => text,
  };
}

async function performRequest(method: string, url: string, data: unknown): Promise<ApiResponse> {
  const { res, text } = await executeRequest(method, url, data);

  if (res.status === 401) handleUnauthorized(url);

  if (!res.ok) {
    const body = parseBody(text) as
      { message?: string; error?: string; code?: unknown } | undefined;
    if (res.status >= 500) captureServerError(url, method, res.status, body);
    throw new ApiError(
      body?.message || body?.error || res.statusText || `Request failed (${res.status})`,
      res.status,
      typeof body?.code === "string" ? body.code : undefined,
    );
  }

  return toApiResponse(res, text);
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown,
): Promise<ApiResponse> {
  const resolved = resolveUrl(url);
  try {
    return await performRequest(method.toUpperCase(), resolved, data);
  } catch (err) {
    throw normaliseError(err);
  }
}

export async function apiGet<T = unknown>(url: string, signal?: AbortSignal): Promise<T> {
  const resolved = resolveUrl(url);
  try {
    const { res, text } = await executeRequest("GET", resolved, undefined, signal);
    if (res.status === 401) handleUnauthorized(url);
    if (!res.ok) {
      const body = parseBody(text) as
        { message?: string; error?: string; code?: unknown } | undefined;
      if (res.status >= 500) captureServerError(url, "GET", res.status, body);
      throw new ApiError(
        body?.message || body?.error || res.statusText || `Request failed (${res.status})`,
        res.status,
        typeof body?.code === "string" ? body.code : undefined,
      );
    }
    return parseBody(text) as T;
  } catch (err) {
    throw normaliseError(err);
  }
}

export async function performLogout(): Promise<Response> {
  const token = getNativeToken();
  return fetch(resolveUrl("/auth/logout"), {
    method: "POST",
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function nativeFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const method = (options.method ?? "GET").toUpperCase();
  const res = await fetch(resolveUrl(url), {
    ...options,
    credentials: getCredentials(),
    headers: {
      ...(options.headers ?? {}),
      ...getAuthHeaders(),
      ...getCsrfHeaders(method),
    },
  });
  const echoed = res.headers.get("x-csrf-token");
  if (echoed) storeCsrfToken(echoed);
  return res;
}
