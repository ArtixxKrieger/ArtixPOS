export const INVITE_STORAGE_KEY = "artixpos_pending_invite";
export const OAUTH_FLOW_KEY = "artixpos_oauth_flow";

// Paths handled by PersistentRoute (keep-alive) or inline {location === "..." && ...} blocks.
// The Switch/NotFound block must not render for any of these.
export const HANDLED_PATHS = new Set([
  "/",
  "/pos",
  "/pending",
  "/settings",
  "/settings/notifications",
  "/analytics",
  "/products",
]);

export const pageFallback = null;
