import { hashPassword } from "../../crypto";
import { pool } from "../../db";
import { sendVerificationEmail, sendWelcomeEmail } from "../../email";
import { isDisposableEmail } from "../../email-domain-validator";
import { runAsAdmin } from "../../tenant-context";
import { getBaseUrl, setAuthCookie } from "../core";
import { getClientIp, logAuthEvent, validatePasswordStrength } from "../route-helpers";
import { createSession } from "../sessions";
import { users } from "@shared/schema";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import type { Express } from "express";

export function registerRegisterRoutes(app: Express) {
  app.post("/api/auth/register", async (req, res, next) => {
    const { name, email, password } = req.body ?? {};
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ message: "Name must be at least 2 characters." });
    }
    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "A valid email address is required." });
    }
    if (isDisposableEmail(email)) {
      return res.status(400).json({
        message:
          "Temporary or disposable email addresses are not allowed. Please use a permanent email address (e.g. Gmail, Yahoo, Outlook).",
      });
    }
    const pwError = validatePasswordStrength(password, email);
    if (pwError) return res.status(400).json({ message: pwError });
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const userId = `email_${crypto.createHash("sha256").update(normalizedEmail).digest("hex").slice(0, 24)}`;

      const created = await runAsAdmin(pool, async (adminDb) => {
        const [existing] = await adminDb.select().from(users).where(eq(users.id, userId));
        if (existing) return null;

        const passwordHash = await hashPassword(password);
        await adminDb.insert(users).values({
          id: userId,
          email: normalizedEmail,
          name: name.trim(),
          avatar: null,
          provider: "email",
          providerId: normalizedEmail,
          passwordHash,
          emailVerified: true,
        } as any);

        const [row] = await adminDb.select().from(users).where(eq(users.id, userId));
        if (!row) throw new Error("User not found after insert");
        return row;
      });

      if (!created) {
        return res.status(409).json({
          message:
            "Unable to create account. Please try signing in, or use a different email address.",
        });
      }

      const verifyBaseUrl = getBaseUrl();
      const dashboardUrl = `${verifyBaseUrl}/`;
      sendWelcomeEmail(normalizedEmail, name.trim(), dashboardUrl).catch((err) => {
        console.error("[auth] Failed to send welcome email:", err);
      });

      const registerUser = {
        id: created.id,
        name: created.name ?? null,
        email: created.email ?? null,
        avatar: created.avatar ?? null,
        provider: created.provider,
        tenantId: (created as any).tenantId ?? null,
        role: created.role ?? "owner",
        activeBranchId: (created as any).activeBranchId ?? null,
        emailVerified: true,
      };
      const registerToken = setAuthCookie(res, registerUser);
      createSession(registerToken, created.id, getClientIp(req), req.headers["user-agent"]).catch(
        () => {},
      );
      logAuthEvent({
        userId: created.id,
        tenantId: (created as any).tenantId ?? null,
        action: "register",
        metadata: { provider: "email" },
      });
      res.status(201).json({
        ok: true,
        emailVerified: true,
        token: registerToken,
        user: {
          id: created.id,
          name: created.name ?? null,
          email: created.email ?? null,
          avatar: created.avatar ?? null,
          provider: created.provider,
          tenantId: (created as any).tenantId ?? null,
          role: (created as any).role ?? "owner",
          activeBranchId: (created as any).activeBranchId ?? null,
          activeBranch: null,
          emailVerified: true,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  const resendCooldown = new Map<string, number>();
  setInterval(() => {
    const cutoff = Date.now() - 60_000;
    for (const [uid, ts] of resendCooldown) {
      if (ts < cutoff) resendCooldown.delete(uid);
    }
  }, 5 * 60_000).unref();

  app.get("/api/auth/verify-email", async (req, res, next) => {
    const token = req.query.token as string | undefined;
    if (!token) return res.status(400).json({ message: "Token is required.", code: "MISSING" });
    try {
      const [user] = await runAsAdmin(pool, async (adminDb) =>
        adminDb.select().from(users).where(eq(users.emailVerificationToken, token)).limit(1),
      );

      if (!user)
        return res.status(400).json({ message: "Invalid verification link.", code: "INVALID" });
      if ((user as any).emailVerified)
        return res.status(200).json({ ok: true, alreadyVerified: true });

      const expires = (user as any).emailVerificationExpires;
      if (expires && new Date(expires) < new Date()) {
        return res
          .status(400)
          .json({ message: "This link has expired. Please request a new one.", code: "EXPIRED" });
      }

      await runAsAdmin(pool, async (adminDb) =>
        (adminDb.update(users) as any)
          .set({
            emailVerified: true,
            emailVerificationToken: null,
            emailVerificationExpires: null,
          })
          .where(eq(users.id, user.id)),
      );

      const _verifyToken = setAuthCookie(res, {
        id: user.id,
        name: user.name ?? null,
        email: user.email ?? null,
        avatar: user.avatar ?? null,
        provider: user.provider,
        tenantId: (user as any).tenantId ?? null,
        role: user.role ?? "owner",
        activeBranchId: (user as any).activeBranchId ?? null,
        emailVerified: true,
      });
      createSession(_verifyToken, user.id, getClientIp(req), req.headers["user-agent"]).catch(
        () => {},
      );

      logAuthEvent({
        userId: user.id,
        tenantId: (user as any).tenantId ?? null,
        action: "email_verified",
        metadata: {},
      });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/auth/resend-verification", async (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Login required." });
    const userId = req.user.id;
    try {
      const [user] = await runAsAdmin(pool, async (adminDb) =>
        adminDb.select().from(users).where(eq(users.id, userId)).limit(1),
      );
      if (!user) return res.status(404).json({ message: "User not found." });
      if ((user as any).emailVerified)
        return res.status(400).json({ message: "Email is already verified." });
      if (user.provider !== "email")
        return res.status(400).json({ message: "Not an email account." });
      if (!user.email) return res.status(400).json({ message: "No email on record." });

      const last = resendCooldown.get(userId) ?? 0;
      const waitSecs = Math.ceil((last + 60_000 - Date.now()) / 1000);
      if (waitSecs > 0) {
        return res
          .status(429)
          .set("Retry-After", String(waitSecs))
          .json({
            message: `Please wait ${waitSecs} second(s) before requesting another email.`,
          });
      }

      const newToken = crypto.randomBytes(32).toString("hex");
      const newExpires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      await runAsAdmin(pool, async (adminDb) =>
        (adminDb.update(users) as any)
          .set({ emailVerificationToken: newToken, emailVerificationExpires: newExpires })
          .where(eq(users.id, userId)),
      );

      resendCooldown.set(userId, Date.now());

      const currentBaseUrl = getBaseUrl();
      const verifyUrl = `${currentBaseUrl}/verify-email?token=${newToken}`;
      sendVerificationEmail(user.email, verifyUrl).catch((err) => {
        console.error("[auth] resend verification email failed:", err);
      });

      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
}
