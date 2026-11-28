import { requireAuth } from "../../middleware";
import { revokeToken } from "../core";
import {
  deleteAllOtherSessions,
  deleteSession,
  getSessionById,
  listUserSessions,
} from "../sessions";
import type { Express } from "express";

export function registerSessionRoutes(app: Express) {
  // -------------------------------------------------------------------------
  // Active sessions — list, revoke one, revoke all others
  // -------------------------------------------------------------------------

  app.get("/api/sessions", requireAuth, async (req, res, next) => {
    try {
      const sessions = await listUserSessions(req.user!.id);
      const currentJti = req.tokenJti;
      res.json(sessions.map((s) => ({ ...s, current: s.jti === currentJti })));
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/sessions/:id", requireAuth, async (req, res, next) => {
    try {
      const session = await getSessionById(String(req.params.id), req.user!.id);
      if (!session) return res.status(404).json({ message: "Session not found" });
      if (session.jti === req.tokenJti)
        return res
          .status(400)
          .json({ message: "Cannot revoke your current session from here. Use Sign Out instead." });
      await revokeToken(session.jti, req.user!.id, session.expiresAt);
      await deleteSession(session.jti);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/sessions", requireAuth, async (req, res, next) => {
    try {
      const currentJti = req.tokenJti;
      if (!currentJti) return res.status(400).json({ message: "Cannot identify current session" });
      const sessions = await listUserSessions(req.user!.id);
      const others = sessions.filter((s) => s.jti !== currentJti);
      await Promise.all(others.map((s) => revokeToken(s.jti, req.user!.id, s.expiresAt)));
      await deleteAllOtherSessions(req.user!.id, currentJti);
      res.json({ ok: true, revoked: others.length });
    } catch (err) {
      next(err);
    }
  });
}
