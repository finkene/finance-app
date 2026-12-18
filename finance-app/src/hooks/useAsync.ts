import { useEffect, useState } from 'react';
import { MarketDataError } from '../domain/errors';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: MarketDataError | null;
}

/**
 * Minimal async-data hook with abort-on-change. Swap for TanStack Query later
 * without changing component props (hooks are the only consumers).
 */
export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true, error: null }));
    load(controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const error = err instanceof MarketDataError ? err : new MarketDataError('unknown', 'Unexpected error');
        setState({ data: null, loading: false, error });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
