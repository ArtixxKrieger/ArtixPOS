import type { Express } from "express";
import { registerAdminAuthRoutes } from "./admin/auth";
import { registerAdminTenantRoutes } from "./admin/tenant";
import { registerAdminBranchRoutes } from "./admin/branches";
import { registerAdminUserRoutes } from "./admin/users";
import { registerAdminSalesRoutes } from "./admin/sales";
import { registerAdminInsightsRoutes } from "./admin/insights";
import { registerAdminTenantBootstrapRoutes } from "./admin/tenant-bootstrap";

export function registerAdminRoutes(app: Express) {
  registerAdminAuthRoutes(app);
  registerAdminTenantRoutes(app);
  registerAdminBranchRoutes(app);
  registerAdminUserRoutes(app);
  registerAdminSalesRoutes(app);
  registerAdminInsightsRoutes(app);
  registerAdminTenantBootstrapRoutes(app);
}
