import { createServer } from 'node:http';
import { createApiHandler } from './app';
import { CachedMarketDataProvider } from './cachedProvider';
import { YahooMarketDataProvider } from './yahoo/yahooProvider';
import { createYahooClient } from './yahoo/yahooClient';

const port = Number(process.env.PORT ?? 3001);

const provider = new CachedMarketDataProvider(new YahooMarketDataProvider(createYahooClient()));
createServer(createApiHandler(provider)).listen(port, '127.0.0.1', () => {
  console.log(`Market data API listening on http://127.0.0.1:${port}/api`);
});
