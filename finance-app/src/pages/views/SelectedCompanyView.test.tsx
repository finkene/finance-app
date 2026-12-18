import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MarketDataError } from '../../domain/errors';
import type { MarketDataClient } from '../../services/marketDataClient';
import { MarketDataProvider } from '../../services/MarketDataContext';
import { SelectedCompanyView } from './SelectedCompanyView';

const SERIES = [
  { t: 1, close: 100 },
  { t: 2, close: 105 },
];

function renderView(client: MarketDataClient, symbol = 'AAPL', window: '1D' | '7D' | '3M' = '1D') {
  return render(
    <MarketDataProvider client={client}>
      <SelectedCompanyView symbol={symbol} window={window} primarySymbol="IBM" />
    </MarketDataProvider>,
  );
}

const clientWith = (getHistory: MarketDataClient['getHistory']): MarketDataClient => ({ getQuotes: vi.fn(), getHistory });

describe('SelectedCompanyView', () => {
  it('shows loading, then a chart of the selected company against IBM only', async () => {
    const getHistory = vi.fn(async () => SERIES);
    renderView(clientWith(getHistory));
    expect(screen.getByRole('status')).toHaveTextContent('Loading');

    expect(await screen.findByRole('region', { name: 'AAPL vs IBM' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(getHistory).toHaveBeenCalledTimes(2);
    expect(getHistory).toHaveBeenCalledWith('IBM', '1D', expect.any(AbortSignal));
    expect(getHistory).toHaveBeenCalledWith('AAPL', '1D', expect.any(AbortSignal));
  });

  it('names the symbol when no data is found for it', async () => {
    const client = clientWith(async (symbol) => {
      if (symbol === 'ZZZZ') throw new MarketDataError('notFound', 'Symbol not found');
      return SERIES;
    });
    renderView(client, 'ZZZZ');
    expect(await screen.findByRole('alert')).toHaveTextContent('No market data found for ZZZZ');
  });

  it.each([
    ['network', 'Unable to reach the market data service'],
    ['rateLimit', 'Rate limit reached, try again shortly'],
  ] as const)('keeps the %s message distinct from not-found', async (kind, message) => {
    renderView(clientWith(async () => Promise.reject(new MarketDataError(kind, message))));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(message);
    expect(alert).not.toHaveTextContent('No market data found');
  });

  it('shows a no-data message, not IBM alone, when the symbol returns no points', async () => {
    const client = clientWith(async (symbol) => (symbol === 'EMPTY' ? [] : SERIES));
    const { container } = renderView(client, 'EMPTY');
    expect(await screen.findByText(/No data available for EMPTY/)).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('reloads for the new window', async () => {
    const getHistory = vi.fn(async () => SERIES);
    const client = clientWith(getHistory);
    const { rerender } = renderView(client, 'AAPL', '1D');
    await screen.findByRole('region', { name: 'AAPL vs IBM' });
    rerender(
      <MarketDataProvider client={client}>
        <SelectedCompanyView symbol="AAPL" window="3M" primarySymbol="IBM" />
      </MarketDataProvider>,
    );
    await vi.waitFor(() => expect(getHistory).toHaveBeenCalledWith('AAPL', '3M', expect.any(AbortSignal)));
    await screen.findByRole('region', { name: 'AAPL vs IBM' });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('requests IBM once when IBM itself is selected', async () => {
    const getHistory = vi.fn(async () => SERIES);
    renderView(clientWith(getHistory), 'IBM');
    await screen.findByRole('region', { name: 'IBM' });
    expect(getHistory).toHaveBeenCalledTimes(1);
  });
});
