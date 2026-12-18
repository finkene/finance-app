import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MarketDataError } from '../domain/errors';
import type { MarketDataClient } from '../services/marketDataClient';
import { MarketDataProvider } from '../services/MarketDataContext';
import { MockMarketDataClient } from '../services/mockMarketDataClient';
import { useHistory } from './useHistory';
import { useQuotes } from './useQuotes';

const wrapperFor = (client: MarketDataClient) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <MarketDataProvider client={client}>{children}</MarketDataProvider>;
  };

describe('useHistory', () => {
  it('starts loading, then returns history keyed by symbol', async () => {
    const { result } = renderHook(() => useHistory(['IBM', 'MSFT'], '7D'), {
      wrapper: wrapperFor(new MockMarketDataClient()),
    });
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(Object.keys(result.current.data ?? {})).toEqual(['IBM', 'MSFT']);
    expect(result.current.error).toBeNull();
  });

  it('surfaces a typed error when any symbol fails', async () => {
    const client: MarketDataClient = {
      getQuotes: vi.fn(),
      getHistory: async (symbol) => {
        if (symbol === 'MSFT') throw new MarketDataError('rateLimit', 'slow down');
        return [{ t: 1, close: 1 }];
      },
    };
    const { result } = renderHook(() => useHistory(['IBM', 'MSFT'], '1D'), { wrapper: wrapperFor(client) });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeNull();
    expect(result.current.error).toMatchObject({ kind: 'rateLimit', message: 'slow down' });
  });

  it('wraps unexpected errors as an unknown MarketDataError', async () => {
    const client: MarketDataClient = {
      getQuotes: async () => {
        throw new Error('boom');
      },
      getHistory: vi.fn(),
    };
    const { result } = renderHook(() => useQuotes(['IBM']), { wrapper: wrapperFor(client) });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeInstanceOf(MarketDataError);
    expect(result.current.error?.kind).toBe('unknown');
  });

  it('reloads when the time window changes', async () => {
    const getHistory = vi.fn(async () => [{ t: 1, close: 1 }]);
    const client: MarketDataClient = { getQuotes: vi.fn(), getHistory };
    const { result, rerender } = renderHook(({ window }) => useHistory(['IBM'], window), {
      wrapper: wrapperFor(client),
      initialProps: { window: '1D' as const } as { window: '1D' | '3M' },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    rerender({ window: '3M' });
    await waitFor(() => expect(getHistory).toHaveBeenCalledTimes(2));
    expect(getHistory).toHaveBeenLastCalledWith('IBM', '3M', expect.any(AbortSignal));
  });
});
