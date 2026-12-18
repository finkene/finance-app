import type { TimeWindow } from '../../src/types/market';

export type YahooInterval = '5m' | '30m' | '1d';

export interface YahooWindowSpec {
  /** How far back to request data. */
  lookbackMs: number;
  interval: YahooInterval;
  /** Keep only the most recent trading session (so "current day" still works on weekends/holidays). */
  lastSessionOnly: boolean;
  /** How long a response for this window may be served from cache. */
  cacheTtlMs: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Single place that maps a UI time window to Yahoo chart parameters.
 * Adding a TimeWindow to src/types/market.ts forces an entry here (Record is exhaustive).
 */
export const YAHOO_WINDOWS: Record<TimeWindow, YahooWindowSpec> = {
  // Fetch several days so a weekend/holiday still yields the last session, then trim.
  '1D': { lookbackMs: 5 * DAY_MS, interval: '5m', lastSessionOnly: true, cacheTtlMs: 60_000 },
  '7D': { lookbackMs: 7 * DAY_MS, interval: '30m', lastSessionOnly: false, cacheTtlMs: 5 * 60_000 },
  '3M': { lookbackMs: 92 * DAY_MS, interval: '1d', lastSessionOnly: false, cacheTtlMs: 60 * 60_000 },
};

export const QUOTE_CACHE_TTL_MS = 30_000;
