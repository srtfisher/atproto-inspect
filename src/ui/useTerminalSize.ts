import { useEffect, useState } from "react";
import { stdout } from "node:process";

export interface Size {
  rows: number;
  columns: number;
}

export function useTerminalSize(): Size {
  const [size, setSize] = useState<Size>({
    rows: stdout.rows ?? 24,
    columns: stdout.columns ?? 80,
  });

  useEffect(() => {
    const onResize = () =>
      setSize({ rows: stdout.rows ?? 24, columns: stdout.columns ?? 80 });
    stdout.on("resize", onResize);
    return () => {
      stdout.off("resize", onResize);
    };
  }, []);

  return size;
}
