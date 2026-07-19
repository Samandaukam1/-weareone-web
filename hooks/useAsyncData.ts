import { useCallback, useEffect, useRef, useState } from 'react';

export interface AsyncDataState<T> {
  data: T | null;
  loading: boolean;
  error: boolean;
  reload: () => void;
}

/**
 * Standard load/error/reload pattern used by every data-driven screen.
 * `loader` should be memoized (useCallback) when it captures params.
 */
export function useAsyncData<T>(loader: () => Promise<T>): AsyncDataState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(() => {
    setLoading(true);
    setError(false);
    loader()
      .then((result) => {
        if (!mounted.current) return;
        setData(result);
        setLoading(false);
      })
      .catch(() => {
        if (!mounted.current) return;
        setError(true);
        setLoading(false);
      });
  }, [loader]);

  useEffect(run, [run]);

  return { data, loading, error, reload: run };
}
