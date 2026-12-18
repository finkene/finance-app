import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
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
