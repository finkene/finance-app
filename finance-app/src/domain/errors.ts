export type MarketDataErrorKind = 'network' | 'rateLimit' | 'notFound' | 'unknown';

export class MarketDataError extends Error {
  readonly kind: MarketDataErrorKind;

  constructor(kind: MarketDataErrorKind, message: string) {
    super(message);
    this.name = 'MarketDataError';
    this.kind = kind;
  }
}
