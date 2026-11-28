import { bruteForceGuard } from "../../brute-force";
import { hashPassword } from "../../crypto";
import { pool } from "../../db";
import { sendPasswordResetEmail } from "../../email";
import { runAsAdmin } from "../../tenant-context";
import { getBaseUrl } from "../core";
import { users } from "@shared/schema";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import type { Express } from "express";

export function registerPasswordRoutes(app: Express) {
  app.post("/api/auth/forgot-password", bruteForceGuard, async (req, res, next) => {
    try {
      const { email } = req.body;
      if (!email || typeof email !== "string") {
        return res.status(400).json({ message: "Email is required." });
      }

      const user = await runAsAdmin(pool, async (adminDb) => {
        const [row] = await adminDb
          .select()
          .from(users)
          .where(eq(users.email, email.toLowerCase().trim()))
          .limit(1);
        return row ?? null;
      });

      if (!user) {
        return res.status(404).json({ message: "No account found with that email address." });
      } else {
        const maskedEmail = user.email
          ? user.email.replace(/(.{2})[^@]*(@.*)/, "$1***$2")
          : "(no email)";
        console.log(
          `[auth/forgot-password] user found id=${user.id}, sending reset email to ${maskedEmail}`,
        );

        const token = crypto.randomBytes(32).toString("hex");
        const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();

        await runAsAdmin(pool, async (adminDb) =>
          (adminDb.update(users) as any)
            .set({ resetToken: token, resetTokenExpires: expires })
            .where(eq(users.id, user.id)),
        );

        const currentBaseUrl = getBaseUrl();
        const resetUrl = `${currentBaseUrl}/reset-password?token=${token}`;

        const sent = await sendPasswordResetEmail(user.email!, resetUrl).catch((err) => {
          console.error("[auth] sendPasswordResetEmail threw:", err);
          return false;
        });

        console.log(`[auth/forgot-password] sendPasswordResetEmail result: ${sent}`);

        if (!sent) {
          console.warn(`[auth/forgot-password] email delivery failed for user ${user.id}`);
        }
      }

      res.json({ message: "If an account with that email exists, a reset link has been sent." });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/auth/reset-password", async (req, res, next) => {
    try {
      const { token, password } = req.body;
      if (!token || !password || typeof token !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Token and password are required." });
      }
      if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters." });
      }

      const [user] = await runAsAdmin(pool, async (adminDb) =>
        adminDb.select().from(users).where(eq(users.resetToken, token)).limit(1),
      );

      if (!user || !user.resetTokenExpires) {
        return res.status(400).json({ message: "Invalid or expired reset link." });
      }

      if (new Date(user.resetTokenExpires) < new Date()) {
        return res
          .status(400)
          .json({ message: "Reset link has expired. Please request a new one." });
      }

      const passwordHash = await hashPassword(password);

      await runAsAdmin(pool, async (adminDb) =>
        (adminDb.update(users) as any)
          .set({ passwordHash, resetToken: null, resetTokenExpires: null })
          .where(eq(users.id, user.id)),
      );

      res.json({ message: "Password updated successfully. You can now sign in." });
    } catch (err) {
      next(err);
    }
  });
}
