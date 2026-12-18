import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PerformanceRow } from '../../domain/metrics';
import { summarizeRanking } from '../../domain/metrics';
import { RankingTable } from './RankingTable';
import { SummaryStats } from './SummaryStats';

const row = (symbol: string, name: string, changePercent: number): PerformanceRow => ({
  symbol,
  name,
  start: 100,
  end: 100 + changePercent,
  changePercent,
});

const rows = [row('MSFT', 'Microsoft', 4), row('IBM', 'IBM', 1.234), row('ORCL', 'Oracle', -2.5)];

describe('SummaryStats', () => {
  it('shows IBM move, rank and best/weakest performers with signed percentages', () => {
    render(<SummaryStats summary={summarizeRanking(rows, 'IBM')} periodLabel="7 days" />);
    expect(within(screen.getByLabelText('IBM — 7 days')).getByText('+1.23%')).toBeInTheDocument();
    expect(within(screen.getByLabelText('Rank among peers')).getByText('#2 of 3')).toBeInTheDocument();
    const best = screen.getByLabelText('Best performer');
    expect(within(best).getByText('+4.00%')).toBeInTheDocument();
    expect(within(best).getByText('Microsoft (MSFT)')).toBeInTheDocument();
    const worst = screen.getByLabelText('Weakest performer');
    expect(within(worst).getByText('-2.50%')).toHaveClass('down');
  });

  it('shows n/a instead of crashing when there is no data', () => {
    render(<SummaryStats summary={summarizeRanking([], 'IBM')} periodLabel="today" />);
    expect(within(screen.getByLabelText('Rank among peers')).getByText('n/a')).toBeInTheDocument();
    expect(within(screen.getByLabelText('Best performer')).getByText('n/a')).toBeInTheDocument();
  });
});

describe('RankingTable', () => {
  it('renders one row per company in the given order and highlights the primary', () => {
    render(<RankingTable rows={rows} highlight="IBM" startLabel="Start" endLabel="Latest" />);
    const body = screen.getAllByRole('row').slice(1);
    expect(body).toHaveLength(3);
    expect(within(body[0]).getByRole('rowheader')).toHaveTextContent('Microsoft (MSFT)');
    expect(body[1]).toHaveClass('highlight-row');
    expect(within(body[2]).getByText('-2.50%')).toBeInTheDocument();
    expect(within(body[1]).getByText('101.23')).toBeInTheDocument();
  });
});
