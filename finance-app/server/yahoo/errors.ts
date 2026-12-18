import { MarketDataError } from '../../src/domain/errors';

const NETWORK_PATTERN = /fetch failed|ENOTFOUND|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|network/i;

/**
 * yahoo-finance2 does not export its error classes from the package entry point,
 * so failures are classified by name/message.
 */
export function toMarketDataError(err: unknown): MarketDataError {
  if (err instanceof MarketDataError) return err;

  const message = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : '';

  if (/not found|no data found|\b404\b/i.test(message)) {
    return new MarketDataError('notFound', 'Symbol not found');
  }
  if (/too many requests|\b429\b/i.test(message)) {
    return new MarketDataError('rateLimit', 'Yahoo Finance rate limit reached, try again shortly');
  }
  if (NETWORK_PATTERN.test(message) || NETWORK_PATTERN.test(String((err as { cause?: unknown })?.cause ?? ''))) {
    return new MarketDataError('network', 'Unable to reach Yahoo Finance');
  }
  return new MarketDataError('unknown', name ? `${name}: ${message}` : message);
}
