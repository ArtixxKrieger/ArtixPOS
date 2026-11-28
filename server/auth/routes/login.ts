import {
  bruteForceGuard,
  checkEmailBlocked,
  recordEmailFailedAttempt,
  recordEmailSuccessfulLogin,
  recordFailedAttempt,
  recordSuccessfulLogin,
} from "../../brute-force";
import { verifyPassword } from "../../crypto";
import { pool } from "../../db";
import { runAsAdmin } from "../../tenant-context";
import { AUTH_COOKIE, clearAuthCookie, getJwtSecret, revokeToken, setAuthCookie } from "../core";
import { getClientIp, logAuthEvent } from "../route-helpers";
import { createSession, deleteSession } from "../sessions";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { Express } from "express";
import jwt from "jsonwebtoken";

export function registerLoginRoutes(app: Express) {
  app.post("/api/auth/login", bruteForceGuard, async (req, res, next) => {
    const ip = getClientIp(req);
    const { email, password, rememberMe } = req.body ?? {};
    if (!email || typeof email !== "string") {
      return res.status(400).json({ message: "Email is required." });
    }
    if (!password || typeof password !== "string") {
      return res.status(400).json({ message: "Password is required." });
    }
    try {
      const normalizedEmail = email.trim().toLowerCase();

      const emailBlock = await checkEmailBlocked(normalizedEmail);
      if (emailBlock.blocked) {
        return res
          .status(429)
          .set("Retry-After", String(emailBlock.retryAfterSecs))
          .json({
            message: `Too many failed attempts for this account. Try again in ${Math.ceil(emailBlock.retryAfterSecs / 60)} minute(s).`,
            retryAfter: emailBlock.retryAfterSecs,
          });
      }

      // Look up by email, not by the "email_<hash>" id we'd construct for a
      // fresh email/password signup. An account that originally signed up
      // via Google has an id like "google_<id>" — if it later sets a
      // password via "Forgot password", that password lives on the SAME
      // row, keyed by its original google_ id, not an email_ id. Looking up
      // by id here would silently miss that account and always report
      // "Invalid email or password" even with the correct password.
      const user = await runAsAdmin(pool, async (adminDb) => {
        const [row] = await adminDb
          .select()
          .from(users)
          .where(eq(users.email, normalizedEmail))
          .limit(1);
        return row ?? null;
      });

      // Any account with a passwordHash set can log in with a password,
      // regardless of which provider it originally signed up with (e.g. a
      // Google account that later set a password via "Forgot password").
      if (!user || !user.passwordHash) {
        recordFailedAttempt(ip);
        recordEmailFailedAttempt(normalizedEmail);
        return res.status(401).json({ message: "Invalid email or password." });
      }

      if (user.isBanned) {
        return res.status(403).json({
          banned: true,
          message:
            "This account has been suspended for violating our Terms of Service. If you believe this is a mistake, please contact support.",
        });
      }

      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        recordFailedAttempt(ip);
        recordEmailFailedAttempt(normalizedEmail);
        logAuthEvent({
          userId: user.id,
          tenantId: user.tenantId ?? null,
          action: "login_failed",
          metadata: { ip, reason: "invalid_password" },
        });
        return res.status(401).json({ message: "Invalid email or password." });
      }

      recordSuccessfulLogin(ip);
      recordEmailSuccessfulLogin(normalizedEmail);
      const loginToken = setAuthCookie(res, user as any, rememberMe === true);
      createSession(loginToken, user.id, getClientIp(req), req.headers["user-agent"]).catch(
        () => {},
      );
      logAuthEvent({
        userId: user.id,
        tenantId: user.tenantId ?? null,
        action: "login",
        metadata: { provider: "email", ip },
      });
      res.json({
        ok: true,
        token: loginToken,
        user: {
          id: user.id,
          name: user.name ?? null,
          email: user.email ?? null,
          avatar: user.avatar ?? null,
          provider: user.provider,
          tenantId: user.tenantId ?? null,
          role: user.role ?? "owner",
          activeBranchId: (user as any).activeBranchId ?? null,
          activeBranch: null,
          emailVerified: user.emailVerified ?? true,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  app.post("/auth/logout", async (req, res) => {
    const jti = req.tokenJti;
    const exp = req.tokenExp;
    const uid = req.user?.id;
    const tid = req.user?.tenantId ?? null;

    // Revoke the token used to authenticate this request (Bearer or cookie)
    if (jti && uid && exp) {
      const expiresAt = new Date(exp * 1000).toISOString();
      await revokeToken(jti, uid, expiresAt);
      deleteSession(jti).catch(() => {});
      logAuthEvent({ userId: uid, tenantId: tid, action: "logout" });
    }

    // A browser can carry TWO separate sessions at once — a cookie AND a
    // Bearer token in localStorage (e.g. after email verification, invite
    // redemption, or native OAuth) — each with its OWN jti. jwtAuthMiddleware
    // only populates req.tokenJti from ONE of them, so explicitly check both
    // the cookie and the Authorization header here and revoke whichever
    // JTI(s) weren't already covered above.
    const extraTokens: string[] = [];
    const cookieToken = (req as any).cookies?.[AUTH_COOKIE];
    if (cookieToken) extraTokens.push(cookieToken);
    const authHeader = req.headers.authorization;
    if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
      extraTokens.push(authHeader.slice(7));
    }

    for (const t of extraTokens) {
      try {
        const cp = jwt.verify(t, getJwtSecret()) as any;
        if (cp.jti && cp.jti !== jti) {
          await revokeToken(cp.jti, cp.id, new Date(cp.exp * 1000).toISOString());
          deleteSession(cp.jti).catch(() => {});
        }
      } catch {
        // token already expired or invalid — nothing to revoke
      }
    }

    clearAuthCookie(res);
    res.json({ ok: true });
  });
}
