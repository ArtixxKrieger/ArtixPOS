import { db } from "../../db";
import { AUTH_COOKIE, _revokedJtis, getJwtSecret, revokeToken, setAuthCookie } from "../core";
import { updateSessionJti } from "../sessions";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { Express } from "express";
import jwt from "jsonwebtoken";

export function registerTokenRoutes(app: Express) {
  app.post("/api/auth/refresh", async (req, res, _next) => {
    let token = (req as any).cookies?.[AUTH_COOKIE];
    if (
      !token &&
      typeof req.headers.authorization === "string" &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.slice(7);
    }
    if (!token) return res.status(401).json({ message: "No token provided" });

    try {
      const payload = jwt.verify(token, getJwtSecret()) as any;

      if (payload.jti && _revokedJtis.has(payload.jti)) {
        return res.status(401).json({ message: "Token has been revoked" });
      }

      if (payload.jti && payload.exp) {
        await revokeToken(payload.jti, payload.id, new Date(payload.exp * 1000).toISOString());
      }

      const [user] = await db.select().from(users).where(eq(users.id, payload.id));
      if (!user) return res.status(401).json({ message: "User not found" });
      if (user.isBanned) {
        return res.status(403).json({ banned: true, message: "Account suspended" });
      }

      const rememberMe = payload.rem === true;
      const newToken = setAuthCookie(res, user as any, rememberMe);
      // Update the existing session row to track the new JTI.
      // createSession would spawn a duplicate; updateSessionJti is correct here
      // because this endpoint always revokes an old token and issues a replacement.
      updateSessionJti(payload.jti, newToken).catch(() => {});
      res.json({ ok: true, token: newToken });
    } catch {
      res.status(401).json({ message: "Invalid or expired token" });
    }
  });
}
