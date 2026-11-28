const SHELL_CACHE_PREFIX = "artix-shell-";

/**
 * Clears only the navigation/shell caches (the HTML that pins chunk URLs).
 *
 * Hashed Vite assets are immutable and live in `artix-assets-*`; wiping those
 * throws away the cached vendor bundle (~1.1 MB) and forces every affected user
 * to re-download it after a deploy. Only the stale HTML needs to go.
 */
export async function clearShellCaches(): Promise<void> {
  if (!window.caches) return;
  const keys = await caches.keys().catch(() => [] as string[]);
  await Promise.all(
    keys
      .filter((key) => key.startsWith(SHELL_CACHE_PREFIX))
      .map((key) => caches.delete(key).catch(() => false)),
  );
}
