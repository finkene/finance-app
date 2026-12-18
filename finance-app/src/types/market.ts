export type TimeWindow = '1D' | '7D' | '3M';

export interface Company {
  symbol: string;
  name: string;
}

export interface Quote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
}

export interface PricePoint {
  /** Unix epoch milliseconds */
  t: number;
  close: number;
}

export type HistoryBySymbol = Record<string, PricePoint[]>;
