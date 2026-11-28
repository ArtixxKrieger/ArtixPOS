import { ToggleRight, ToggleLeft } from "lucide-react";

export function Toggle({
  on,
  onToggle,
  testId,
}: {
  on: boolean;
  onToggle: () => void;
  testId?: string;
}) {
  return (
    <button type="button" onClick={onToggle} data-testid={testId} className="shrink-0">
      {on ? (
        <ToggleRight className="h-7 w-7 text-emerald-500" />
      ) : (
        <ToggleLeft className="h-7 w-7 text-muted-foreground/40" />
      )}
    </button>
  );
}
