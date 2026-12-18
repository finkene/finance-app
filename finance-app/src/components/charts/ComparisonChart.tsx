import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { rebaseTo100 } from '../../domain/metrics';
import type { Company, HistoryBySymbol, TimeWindow } from '../../types/market';

const COLORS = ['#0f62fe', '#8a3ffc', '#009d9a', '#ee5396', '#ff832b'];

/** Label for an x-axis tick/tooltip. 7D uses weekday + hour because 30-minute bars repeat the same date. */
export function formatTime(t: number, window: TimeWindow): string {
  const d = new Date(t);
  if (window === '1D') return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (window === '7D') return d.toLocaleString([], { weekday: 'short', hour: 'numeric' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

interface ComparisonChartProps {
  companies: Company[];
  history: HistoryBySymbol;
  window: TimeWindow;
  highlight?: string;
}

/** Multi-line chart of relative performance (each series rebased to 100). */
export function ComparisonChart({ companies, history, window, highlight }: ComparisonChartProps) {
  const rebased = companies.map((c) => ({ company: c, points: rebaseTo100(history[c.symbol] ?? []) }));
  const length = Math.max(0, ...rebased.map((r) => r.points.length));
  const reference = rebased.find((r) => r.points.length === length);
  const rows = Array.from({ length }, (_, i) => {
    const row: Record<string, number> = { t: reference?.points[i]?.t ?? 0 };
    for (const { company, points } of rebased) {
      if (points[i]) row[company.symbol] = Number(points[i].close.toFixed(2));
    }
    return row;
  });

  return (
    <div style={{ width: '100%', height: 320 }}>
      <ResponsiveContainer>
        <LineChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="t" tickFormatter={(t: number) => formatTime(t, window)} minTickGap={32} />
          <YAxis domain={['auto', 'auto']} />
          <Tooltip labelFormatter={(t: number) => formatTime(t, window)} />
          <Legend />
          {companies.map((c, i) => (
            <Line
              key={c.symbol}
              type="monotone"
              dataKey={c.symbol}
              name={c.name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={c.symbol === highlight ? 3 : 1.5}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
