import { getUserByEmail, verifyPassword } from "../admin-storage";
import { AUTH_COOKIE, AUTH_COOKIE_OPTIONS, signToken } from "../auth";
import { bruteForceGuard, recordFailedAttempt, recordSuccessfulLogin } from "../brute-force";
import type { Express } from "express";
import { z } from "zod";

export function registerAdminAuthRoutes(app: Express) {
  app.post("/api/auth/local-login", bruteForceGuard, async (req, res, next) => {
    const ip =
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
      req.socket.remoteAddress ??
      "unknown";
    try {
      const { email, password } = z
        .object({
          email: z.string().email(),
          password: z.string().min(1),
        })
        .parse(req.body);

      const user = await getUserByEmail(email);
      if (!user || !user.passwordHash) {
        recordFailedAttempt(ip);
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        recordFailedAttempt(ip);
        return res.status(401).json({ message: "Invalid credentials" });
      }

      recordSuccessfulLogin(ip);
      const token = signToken({
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        provider: user.provider,
        tenantId: user.tenantId,
        role: user.role ?? "owner",
        activeBranchId: (user as any).activeBranchId ?? null,
      });
      res.cookie(AUTH_COOKIE, token, { ...AUTH_COOKIE_OPTIONS, maxAge: 7 * 24 * 60 * 60 * 1000 });
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          tenantId: user.tenantId,
        },
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.issues[0].message });
      }
      next(err);
    }
  });
}
