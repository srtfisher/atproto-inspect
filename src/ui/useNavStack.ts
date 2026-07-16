import { useCallback, useState } from "react";
import type { Nav, Screen } from "./context.js";

export function useNavStack(initial: Screen): Nav {
  const [stack, setStack] = useState<Screen[]>([initial]);

  const push = useCallback((screen: Screen) => {
    setStack((s) => [...s, screen]);
  }, []);

  const pop = useCallback(() => {
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  }, []);

  const replace = useCallback((screen: Screen) => {
    setStack((s) => [...s.slice(0, -1), screen]);
  }, []);

  return { stack, depth: stack.length, push, pop, replace };
}
