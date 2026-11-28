import type { Request } from "express";

export function getClientIp(req: Request): string {
  return (
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown"
  );
}

const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty123",
  "qwertyui",
  "letmein1",
  "welcome1",
  "admin1234",
  "iloveyou1",
  "monkey123",
  "dragon123",
  "master123",
  "sunshine1",
  "princess1",
  "shadow123",
  "baseball",
  "football",
  "superman1",
  "batman123",
  "trustno1",
  "starwars1",
]);

export function validatePasswordStrength(password: string, email?: string): string | null {
  if (!password || typeof password !== "string") return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password must be under 128 characters.";

  const lower = /[a-z]/.test(password);
  const upper = /[A-Z]/.test(password);
  const digit = /[0-9]/.test(password);
  const symbol = /[^a-zA-Z0-9]/.test(password);
  const classes = [lower, upper, digit, symbol].filter(Boolean).length;

  if (classes < 2) {
    return "Password must include at least two of: uppercase letters, lowercase letters, numbers, or symbols.";
  }

  const normalized = password.toLowerCase();
  if (COMMON_PASSWORDS.has(normalized)) {
    return "This password is too common. Please choose something more unique.";
  }

  if (email) {
    const emailLocal = email.split("@")[0].toLowerCase();
    if (emailLocal.length >= 4 && normalized.includes(emailLocal)) {
      return "Password should not contain your email address.";
    }
  }

  return null;
}

export async function logAuthEvent(opts: {
  userId: string;
  tenantId: string | null;
  action: string;
  metadata?: Record<string, any>;
}): Promise<void> {
  const tid = opts.tenantId ?? "system";
  try {
    const { createAuditLog } = await import("../admin-storage");
    await createAuditLog({
      tenantId: tid,
      userId: opts.userId,
      action: opts.action,
      entity: "auth",
      metadata: opts.metadata,
    });
  } catch {}
}
