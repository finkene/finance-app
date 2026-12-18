import { companyLabel, formatPercent, formatPrice, toneOf } from '../../domain/format';
import type { PerformanceRow } from '../../domain/metrics';

interface RankingTableProps {
  rows: PerformanceRow[];
  highlight?: string;
  startLabel: string;
  endLabel: string;
}

/** Accessible, text version of the bar chart: rows are expected best-first. */
export function RankingTable({ rows, highlight, startLabel, endLabel }: RankingTableProps) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th scope="col">#</th>
          <th scope="col">Company</th>
          <th scope="col">{startLabel}</th>
          <th scope="col">{endLabel}</th>
          <th scope="col">Change</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={row.symbol} className={row.symbol === highlight ? 'highlight-row' : undefined}>
            <td>{i + 1}</td>
            <th scope="row">{companyLabel(row.name, row.symbol)}</th>
            <td>{formatPrice(row.start)}</td>
            <td>{formatPrice(row.end)}</td>
            <td className={toneOf(row.changePercent)}>{formatPercent(row.changePercent)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
