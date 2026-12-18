import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MarketDataError } from '../domain/errors';
import type { MarketDataClient } from '../services/marketDataClient';
import { MockMarketDataClient } from '../services/mockMarketDataClient';
import { MarketDataProvider } from '../services/MarketDataContext';
import { DashboardPage } from './DashboardPage';

function renderDashboard(client: MarketDataClient = new MockMarketDataClient()) {
  return render(
    <MarketDataProvider client={client}>
      <DashboardPage />
    </MarketDataProvider>,
  );
}

const NAMES = ['IBM', 'Microsoft', 'Oracle', 'SAP', 'Salesforce'];

describe('DashboardPage', () => {
  it('current day: summary cards, a quote card per company, and the intraday chart', async () => {
    renderDashboard();
    const summary = await screen.findByRole('region', { name: 'Market summary' });
    for (const label of ['Rank among peers', 'Best performer', 'Weakest performer']) {
      expect(within(summary).getByLabelText(label)).toBeInTheDocument();
    }
    for (const name of NAMES) {
      expect(within(summary).getByLabelText(`${name} quote`)).toBeInTheDocument();
    }
    expect(screen.getByRole('region', { name: 'Who is moving today' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Intraday trend' })).toBeInTheDocument();
  });

  it('last 7 days: summary, trend comparison and a ranking table covering every company', async () => {
    renderDashboard();
    await userEvent.click(screen.getByRole('tab', { name: 'Last 7 days' }));

    expect(await screen.findByRole('region', { name: 'Performance summary' })).toBeInTheDocument();
    expect(screen.getByText(/Last 7 days — each series rebased to 100/)).toBeInTheDocument();
    const table = within(await screen.findByRole('region', { name: 'Ranking' })).getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(NAMES.length + 1);
    expect(within(table).getByRole('rowheader', { name: /IBM/ })).toBeInTheDocument();
  });

  it('last quarter: uses quarter wording and shows the ranking', async () => {
    renderDashboard();
    await userEvent.click(screen.getByRole('tab', { name: 'Last quarter' }));

    expect(screen.getByRole('tab', { name: 'Last quarter' })).toHaveAttribute('aria-selected', 'true');
    expect(await screen.findByText(/Last quarter — each series rebased to 100/)).toBeInTheDocument();
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  describe('user-selected company chart', () => {
    const SERIES = [
      { t: 1, close: 100 },
      { t: 2, close: 104 },
    ];
    const withExtra = (extra: Partial<MarketDataClient> = {}): MarketDataClient => {
      const mock = new MockMarketDataClient();
      return {
        getQuotes: (symbols) => mock.getQuotes(symbols),
        getHistory: async (symbol, window) => (symbol === 'AAPL' ? SERIES : mock.getHistory(symbol, window)),
        ...extra,
      };
    };
    const select = async (text: string) => {
      await userEvent.type(screen.getByLabelText('Compare another company with IBM'), text);
      await userEvent.click(screen.getByRole('button', { name: 'Show chart' }));
    };

    it('adds a chart against IBM and leaves every existing section in place', async () => {
      renderDashboard(withExtra());
      await screen.findByRole('region', { name: 'Intraday trend' });
      await select('aapl');

      expect(await screen.findByRole('region', { name: 'AAPL vs IBM' })).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Market summary' })).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Who is moving today' })).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Intraday trend' })).toBeInTheDocument();
      expect(screen.getByText('IBM compared with 4 competitors')).toBeInTheDocument();
    });

    it('shows a clear message for an unsupported symbol while the dashboards stay visible', async () => {
      renderDashboard(); // mock client only knows the five configured companies
      await screen.findByRole('region', { name: 'Intraday trend' });
      await select('zzzz');

      expect(await screen.findByText(/No market data found for ZZZZ/)).toBeInTheDocument();
      const card = screen.getByRole('region', { name: 'ZZZZ vs IBM' });
      expect(within(card).getByRole('alert')).toHaveTextContent('No market data found for ZZZZ');
      expect(card.querySelector('svg')).toBeNull();
      expect(within(screen.getByRole('region', { name: 'Market summary' })).getByLabelText('IBM quote')).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Intraday trend' })).toBeInTheDocument();
    });

    it('rejects a malformed symbol without requesting data', async () => {
      const getHistory = vi.fn(async () => SERIES);
      renderDashboard(withExtra({ getHistory }));
      await screen.findByRole('region', { name: 'Intraday trend' });
      getHistory.mockClear();
      await select('IBM MSFT');

      expect(screen.getByRole('alert')).toHaveTextContent('not a valid ticker symbol');
      expect(getHistory).not.toHaveBeenCalled();
      expect(screen.queryByRole('region', { name: /vs IBM/ })).not.toBeInTheDocument();
    });

    it('keeps the selection when switching time windows, and Clear removes the chart', async () => {
      renderDashboard(withExtra());
      await select('aapl');
      await screen.findByRole('region', { name: 'AAPL vs IBM' });

      await userEvent.click(screen.getByRole('tab', { name: 'Last 7 days' }));
      expect(await screen.findByRole('region', { name: 'AAPL vs IBM' })).toBeInTheDocument();
      expect(await screen.findByRole('region', { name: 'Ranking' })).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(screen.queryByRole('region', { name: 'AAPL vs IBM' })).not.toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Ranking' })).toBeInTheDocument();
    });

    it('replaces the chart when another symbol is chosen', async () => {
      renderDashboard(withExtra());
      await select('aapl');
      await screen.findByRole('region', { name: 'AAPL vs IBM' });
      await userEvent.clear(screen.getByLabelText('Compare another company with IBM'));
      await select('msft');
      expect(await screen.findByRole('region', { name: 'Microsoft vs IBM' })).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'AAPL vs IBM' })).not.toBeInTheDocument();
    });
  });


  it('shows an error instead of a blank page when data cannot be loaded', async () => {
    const failing: MarketDataClient = {
      getQuotes: () => Promise.reject(new MarketDataError('network', 'Unable to reach the market data service')),
      getHistory: () => Promise.reject(new MarketDataError('network', 'Unable to reach the market data service')),
    };
    renderDashboard(failing);
    expect((await screen.findAllByRole('alert')).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Unable to reach the market data service/).length).toBeGreaterThan(0);
    expect(screen.getByRole('tab', { name: 'Last quarter' })).toBeInTheDocument();
  });
});
