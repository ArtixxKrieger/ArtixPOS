import { useState, useEffect } from "react";

export function useGridCols(): 2 | 3 | 4 {
  const get = (): 2 | 3 | 4 => {
    const w = window.innerWidth;
    return w >= 1024 ? 4 : w >= 640 ? 3 : 2;
  };
  const [cols, setCols] = useState<2 | 3 | 4>(get);
  useEffect(() => {
    const handler = () => setCols(get());
    window.addEventListener("resize", handler, { passive: true });
    return () => window.removeEventListener("resize", handler);
  }, []);
  return cols;
}
