import type { IncomingMessage, ServerResponse } from 'node:http';
import { MarketDataError, type MarketDataErrorKind } from '../src/domain/errors';
import type { MarketDataClient } from '../src/services/marketDataClient';
import type { TimeWindow } from '../src/types/market';
import { YAHOO_WINDOWS } from './yahoo/windows';

const SYMBOL_PATTERN = /^[A-Z0-9][A-Z0-9.\-=^]{0,14}$/;
const MAX_SYMBOLS = 10;

const STATUS_BY_KIND: Record<MarketDataErrorKind, number> = {
  notFound: 404,
  rateLimit: 429,
  network: 502,
  unknown: 500,
};

function send(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function badRequest(res: ServerResponse, message: string): void {
  send(res, 400, { error: { kind: 'badRequest', message } });
}

function parseSymbol(value: string | null): string | null {
  const symbol = value?.trim().toUpperCase() ?? '';
  return SYMBOL_PATTERN.test(symbol) ? symbol : null;
}

/**
 * HTTP API consumed by HttpMarketDataClient:
 *   GET /api/quotes?symbols=IBM,MSFT
 *   GET /api/history?symbol=IBM&window=7D
 * Any valid ticker is accepted (not just the configured competitors) so new companies need no server change.
 */
export function createApiHandler(provider: MarketDataClient) {
  return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    const url = new URL(req.url ?? '/', 'http://localhost');

    if (req.method !== 'GET') return send(res, 405, { error: { kind: 'badRequest', message: 'Method not allowed' } });

    try {
      if (url.pathname === '/api/quotes') {
        const raw = (url.searchParams.get('symbols') ?? '').split(',').filter(Boolean);
        const symbols = raw.map((s) => parseSymbol(s));
        if (symbols.length === 0 || symbols.length > MAX_SYMBOLS || symbols.some((s) => s === null)) {
          return badRequest(res, `Provide 1-${MAX_SYMBOLS} valid, comma-separated ticker symbols`);
        }
        return send(res, 200, await provider.getQuotes(symbols as string[]));
      }

      if (url.pathname === '/api/history') {
        const symbol = parseSymbol(url.searchParams.get('symbol'));
        const window = url.searchParams.get('window') as TimeWindow | null;
        if (!symbol) return badRequest(res, 'Provide a valid ticker symbol');
        if (!window || !(window in YAHOO_WINDOWS)) {
          return badRequest(res, `window must be one of: ${Object.keys(YAHOO_WINDOWS).join(', ')}`);
        }
        return send(res, 200, await provider.getHistory(symbol, window));
      }

      return send(res, 404, { error: { kind: 'notFound', message: 'Unknown endpoint' } });
    } catch (err) {
      const error = err instanceof MarketDataError ? err : new MarketDataError('unknown', 'Unexpected server error');
      return send(res, STATUS_BY_KIND[error.kind], { error: { kind: error.kind, message: error.message } });
    }
  };
}
