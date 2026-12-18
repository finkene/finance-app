import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatPercent } from '../../domain/format';
import type { PerformanceRow } from '../../domain/metrics';

const UP = '#198038';
const DOWN = '#da1e28';

interface PerformanceBarChartProps {
  rows: PerformanceRow[];
  highlight?: string;
}

/**
 * Evenly spaced y-axis ticks that always include 0, with headroom so bar labels
 * (above positive, below negative bars) never collide with the axis or x labels.
 */
export function axisTicks(values: number[]): number[] {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const pad = (max - min) * 0.25;
  const rough = ((max - min) * 1.25 || 1) / 5;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= rough) ?? rough;

  const low = min < 0 ? Math.floor((min - pad) / step) : 0;
  const high = max > 0 ? Math.ceil((max + pad) / step) : 0;
  const count = Math.max(high - low, 1);
  return Array.from({ length: count + 1 }, (_, i) => Number(((low + i) * step).toFixed(10)));
}

/** One bar per company showing % change over the period; green up, red down, non-primary companies slightly faded. */
export function PerformanceBarChart({ rows, highlight }: PerformanceBarChartProps) {
  const data = rows.map((r) => ({ symbol: r.symbol, value: Number(r.changePercent.toFixed(2)) }));
  const ticks = axisTicks(data.map((d) => d.value));
  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="symbol" tickMargin={8} />
          <YAxis
            domain={[ticks[0], ticks[ticks.length - 1]]}
            ticks={ticks}
            tickFormatter={(v: number) => `${Number(v.toFixed(1))}%`}
          />
          <Tooltip formatter={(v: number) => formatPercent(v)} />
          <ReferenceLine y={0} stroke="#8d8d8d" />
          <Bar dataKey="value" name="Change" isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.symbol} fill={d.value >= 0 ? UP : DOWN} fillOpacity={!highlight || d.symbol === highlight ? 1 : 0.6} />
            ))}
            <LabelList dataKey="value" position="top" formatter={(v: number) => formatPercent(v)} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
