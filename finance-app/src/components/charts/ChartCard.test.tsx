import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarketDataError } from '../../domain/errors';
import { ChartCard } from './ChartCard';

describe('ChartCard', () => {
  it('renders its children when there is data', () => {
    render(
      <ChartCard title="Ranking" subtitle="Best first">
        <p>chart body</p>
      </ChartCard>,
    );
    expect(screen.getByRole('region', { name: 'Ranking' })).toBeInTheDocument();
    expect(screen.getByText('Best first')).toBeInTheDocument();
    expect(screen.getByText('chart body')).toBeInTheDocument();
  });

  it('shows a loading status instead of children while loading', () => {
    render(
      <ChartCard title="Ranking" loading>
        <p>chart body</p>
      </ChartCard>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(screen.queryByText('chart body')).not.toBeInTheDocument();
  });

  it('shows the error message as an alert', () => {
    render(
      <ChartCard title="Ranking" error={new MarketDataError('rateLimit', 'Rate limit reached')}>
        <p>chart body</p>
      </ChartCard>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Rate limit reached');
    expect(screen.queryByText('chart body')).not.toBeInTheDocument();
  });

  it('shows an empty message when there is nothing to chart', () => {
    render(
      <ChartCard title="Ranking" empty>
        <p>chart body</p>
      </ChartCard>,
    );
    expect(screen.getByText('No data available.')).toBeInTheDocument();
  });
});
