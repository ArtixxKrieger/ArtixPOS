import { sanitizeUserError, sanitizeUserErrorForRedirect } from "../../lib/route-utils";
import { setAuthCookie, signToken } from "../core";
import {
  NATIVE_APP_SCHEME,
  findOrCreateUser,
  generateState,
  popupResultPage,
  verifyAndParseState,
} from "../oauth";
import { getClientIp } from "../route-helpers";
import { createSession } from "../sessions";
import type { Express } from "express";
import passport from "passport";

export function registerGoogleRoutes(app: Express, googleEnabled: boolean) {
  app.get("/auth/google", (req, res, next) => {
    const isNative = req.query.native === "1";
    const isPopup = req.query.popup === "1";
    if (!googleEnabled) {
      if (isPopup) return res.send(popupResultPage({ ok: false, error: "google_not_configured" }));
      return res.redirect("/login?error=google_not_configured");
    }
    try {
      const stateExtra = isNative ? "native" : isPopup ? "popup" : undefined;
      const state = generateState(stateExtra);
      passport.authenticate("google", { scope: ["profile", "email"], state, session: false })(
        req,
        res,
        next,
      );
    } catch (err: unknown) {
      console.error(
        "[auth] Google initiation error:",
        err instanceof Error ? err.message : String(err),
      );
      if (isPopup) return res.send(popupResultPage({ ok: false, error: "google_init" }));
      res.redirect("/login?error=google_init");
    }
  });

  app.get("/auth/google/callback", (req, res, next) => {
    if (!googleEnabled) return res.redirect("/login?error=google_not_configured");

    const state = req.query.state as string | undefined;
    const { valid, extra } = verifyAndParseState(state);
    if (!valid) {
      console.warn("[auth] Google state verification failed");
      return res.redirect("/login?error=state_mismatch");
    }
    const isNative = extra === "native";
    const isPopup = extra === "popup";

    passport.authenticate(
      "google",
      { session: false },
      (err: unknown, user: Express.User | false | null) => {
        if (err) {
          console.error(
            "[auth] Google callback error:",
            err instanceof Error ? err.message : String(err),
          );
          const friendly = sanitizeUserError(err);
          if (isPopup) {
            return res.send(popupResultPage({ ok: false, error: friendly }));
          }
          return res.redirect(
            `/login?error=google_cb&detail=${encodeURIComponent(sanitizeUserErrorForRedirect(err))}`,
          );
        }
        if (!user) {
          console.warn("[auth] Google callback: no user returned");
          if (isPopup) {
            return res.send(popupResultPage({ ok: false, error: "google_no_user" }));
          }
          return res.redirect("/login?error=google_no_user");
        }
        try {
          if (isNative) {
            const token = signToken(user, true);
            return res.redirect(`${NATIVE_APP_SCHEME}://auth?token=${encodeURIComponent(token)}`);
          }
          if (isPopup) {
            const _popupToken = setAuthCookie(res, user, true);
            createSession(_popupToken, user.id, getClientIp(req), req.headers["user-agent"]).catch(
              () => {},
            );
            return res.send(popupResultPage({ ok: true }));
          }
          const _oauthToken = setAuthCookie(res, user, true);
          createSession(_oauthToken, user.id, getClientIp(req), req.headers["user-agent"]).catch(
            () => {},
          );
          return res.redirect("/");
        } catch (cookieErr: any) {
          console.error("[auth] Cookie error:", cookieErr?.message ?? cookieErr);
          return res.redirect("/login?error=cookie");
        }
      },
    )(req, res, next);
  });

  app.post("/api/auth/google/native", async (req, res, next) => {
    const { idToken } = req.body ?? {};
    if (!idToken || typeof idToken !== "string") {
      return res.status(400).json({ message: "idToken is required" });
    }
    try {
      const googleRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
      );
      if (!googleRes.ok) {
        return res.status(401).json({ message: "Invalid Google ID token" });
      }
      const payload = (await googleRes.json()) as any;
      if (!payload.sub) {
        return res.status(401).json({ message: "Invalid token payload" });
      }
      if (process.env.GOOGLE_CLIENT_ID && payload.aud !== process.env.GOOGLE_CLIENT_ID) {
        return res.status(401).json({ message: "Token audience mismatch" });
      }
      const user = await findOrCreateUser({
        id: `google_${payload.sub}`,
        email: payload.email ?? null,
        name: payload.name ?? null,
        avatar: payload.picture ?? null,
        provider: "google",
        providerId: payload.sub,
      });

      const token = signToken(
        {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          provider: user.provider,
          tenantId: user.tenantId,
          role: user.role ?? "owner",
          activeBranchId: (user as any).activeBranchId ?? null,
        },
        true,
      );
      createSession(token, user.id, getClientIp(req), req.headers["user-agent"]).catch(() => {});
      res.json({ token });
    } catch (err) {
      next(err);
    }
  });
}
