import type { Express } from "express";

export function registerConfigRoutes(app: Express) {
  app.get("/api/auth/config", (_req, res) => {
    res.json({
      googleClientId: process.env.GOOGLE_CLIENT_ID || null,
      facebookAppId: process.env.FACEBOOK_APP_ID || null,
    });
  });
}
