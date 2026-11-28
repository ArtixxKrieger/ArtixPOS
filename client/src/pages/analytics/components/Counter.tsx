import { useState, useEffect } from "react";

export function Counter({
  value,
  prefix = "",
  decimals,
  compact,
}: {
  value: number;
  prefix?: string;
  decimals?: number;
  compact?: boolean;
}) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (value === 0) {
      setDisplay(0);
      return;
    }
    let start = 0;
    const step = Math.max(0.01, value / 60);
    const t = setInterval(() => {
      start += step;
      if (start >= value) {
        setDisplay(value);
        clearInterval(t);
      } else setDisplay(start);
    }, 14);
    return () => clearInterval(t);
  }, [value]);
  if (compact && display >= 1_000_000)
    return (
      <>
        {prefix}
        {(display / 1_000_000).toFixed(1)}M
      </>
    );
  if (compact && display >= 10_000)
    return (
      <>
        {prefix}
        {(display / 1_000).toFixed(0)}k
      </>
    );
  if (compact && display >= 1_000)
    return (
      <>
        {prefix}
        {(display / 1_000).toFixed(1)}k
      </>
    );
  const d = decimals ?? (value % 1 !== 0 ? 2 : 0);
  return (
    <>
      {prefix}
      {display.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d })}
    </>
  );
}
