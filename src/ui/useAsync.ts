import { useCallback, useEffect, useState } from "react";

export interface AsyncState<T> {
  loading: boolean;
  error: string | null;
  data: T | null;
  reload: () => void;
}

/** Run an async function on mount (and when deps change); expose loading/error/data + reload. */
export function useAsync<T>(
  fn: () => Promise<T>,
  deps: React.DependencyList,
): AsyncState<T> {
  const [state, setState] = useState<{
    loading: boolean;
    error: string | null;
    data: T | null;
  }>({ loading: true, error: null, data: null });
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, error: null, data: null });
    fn()
      .then((data) => {
        if (!cancelled) setState({ loading: false, error: null, data });
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setState({
            loading: false,
            error: err instanceof Error ? err.message : String(err),
            data: null,
          });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  return { ...state, reload };
}
