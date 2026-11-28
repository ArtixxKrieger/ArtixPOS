import { useRef, type ReactNode } from "react";

export function PersistentRoute({
  path,
  currentPath,
  children,
}: {
  path: string;
  currentPath: string;
  children: ReactNode;
}) {
  const activated = useRef(false);
  if (currentPath === path) activated.current = true;
  if (!activated.current) return null;
  const hidden = currentPath !== path;
  return (
    <div aria-hidden={hidden || undefined} style={hidden ? { display: "none" } : undefined}>
      {children}
    </div>
  );
}
