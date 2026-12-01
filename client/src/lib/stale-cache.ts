const SHELL_CACHE_PREFIX = "artix-shell-";

export async function clearShellCaches(): Promise<void> {
  if (!window.caches) return;
  const keys = await caches.keys().catch(() => [] as string[]);
  await Promise.all(
    keys
      .filter((key) => key.startsWith(SHELL_CACHE_PREFIX))
      .map((key) => caches.delete(key).catch(() => false)),
  );
}
