import { describe, expect, it } from 'vitest';
import { axisTicks } from './PerformanceBarChart';

describe('axisTicks', () => {
  it('always includes 0 and covers the data with headroom', () => {
    for (const values of [[2.31, -1.09], [1.41, 1.08, -2.09], [0.28, -2.19], [12, -30]]) {
      const ticks = axisTicks(values);
      expect(ticks).toContain(0);
      expect(ticks[0]).toBeLessThan(Math.min(...values));
      expect(ticks[ticks.length - 1]).toBeGreaterThan(Math.max(...values));
    }
  });

  it('is evenly spaced and ascending', () => {
    const ticks = axisTicks([2.31, -1.09]);
    const steps = ticks.slice(1).map((t, i) => Number((t - ticks[i]).toFixed(10)));
    expect(new Set(steps).size).toBe(1);
    expect(steps[0]).toBeGreaterThan(0);
  });

  it('stays anchored at zero when all values are one sign', () => {
    expect(axisTicks([1, 3])[0]).toBe(0);
    expect(axisTicks([-1, -3]).at(-1)).toBe(0);
  });

  it('never returns an empty range', () => {
    expect(axisTicks([0, 0]).length).toBeGreaterThanOrEqual(2);
    expect(axisTicks([]).length).toBeGreaterThanOrEqual(2);
  });
});
