import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import type { Express } from "express";
import crypto from "crypto";
import { getBaseUrl } from "./core";
import { findOrCreateUser } from "./oauth";
import { registerConfigRoutes } from "./routes/config";
import { registerGoogleRoutes } from "./routes/google";
import { registerRegisterRoutes } from "./routes/register";
import { registerLoginRoutes } from "./routes/login";
import { registerSessionRoutes } from "./routes/session-routes";
import { registerTokenRoutes } from "./routes/token";
import { registerAccountRoutes } from "./routes/account";
import { registerPasswordRoutes } from "./routes/password";

export function setupAuth(app: Express) {
  const baseUrl = getBaseUrl();
  console.log(`[auth] Using base URL: ${baseUrl}`);

  const googleEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  if (googleEnabled) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          callbackURL: `${baseUrl}/auth/google/callback`,
          store: {
            store: (
              _req: unknown,
              _state: unknown,
              _meta: unknown,
              cb: (err: unknown, code: string) => void,
            ) => cb(null, crypto.randomBytes(4).toString("hex")),
            verify: (
              _req: unknown,
              _state: unknown,
              cb: (err: unknown, valid: boolean, meta: unknown) => void,
            ) => cb(null, true, {}),
          } as any,
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            const user = await findOrCreateUser({
              id: `google_${profile.id}`,
              email: profile.emails?.[0]?.value ?? null,
              name: profile.displayName ?? null,
              avatar: profile.photos?.[0]?.value ?? null,
              provider: "google",
              providerId: profile.id,
            });
            return done(null, user as any);
          } catch (err: unknown) {
            console.error(
              "[auth] Google strategy error:",
              err instanceof Error ? err.message : String(err),
            );
            return done(err as Error);
          }
        },
      ),
    );
    console.log("[auth] Google OAuth strategy registered");
  } else {
    console.log(
      "[auth] Google OAuth not configured (GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET missing)",
    );
  }

  registerConfigRoutes(app);
  registerGoogleRoutes(app, googleEnabled);
  registerRegisterRoutes(app);
  registerLoginRoutes(app);
  registerSessionRoutes(app);
  registerTokenRoutes(app);
  registerAccountRoutes(app);
  registerPasswordRoutes(app);
}
