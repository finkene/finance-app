# Finance App — Market Dashboard

React + TypeScript + Vite dashboard comparing IBM with up to four competitors over three time windows (current day, last 7 days, last quarter).

## Run and validate

```bash
npm install
npm run dev          # http://localhost:5173 (uses mock data by default)
npm run check        # everything below, in order, stops at the first failure
```

Or run the checks one at a time (this is exactly what CI runs):

```bash
npm run lint         # ESLint, no warnings or errors
npm run typecheck    # tsc --noEmit, no output
npm run test:run     # Vitest, one pass (use `npm test` for watch mode)
npm run build        # typecheck + production bundle in dist/
```

**Success looks like:** every command exits with code 0, Vitest reports all test files and tests passed, and
`vite build` ends with `✓ built in …ms`. The "chunks are larger than 500 kB" notice is a known size hint, not a failure.

### What the tests cover

Tests never touch the network: the UI uses `MockMarketDataClient`, `fetch` is stubbed, and Yahoo is faked.

| Layer | Tests | Checks |
| --- | --- | --- |
| Data transformation | `server/yahoo/normalize.test.ts` | Yahoo to domain mapping, rounding, missing or non-finite values, zero previous close, last-session trimming |
| Calculations | `src/domain/metrics.test.ts`, `format.test.ts` | percent change, rebase to 100, ranking, zero-baseline guards, signed formatting |
| Data services | `src/services/*.test.ts`, `server/*.test.ts` | HTTP status to typed error mapping, abort handling, client factory, cache, API validation |
| Hooks | `src/hooks/useHistory.test.tsx` | loading, success, typed and unknown errors, reload on window change |
| Components | `src/components/**/*.test.tsx` | loading, error and empty states, n/a handling, ranking table |
| UI paths | `src/pages/DashboardPage.test.tsx` | all three tabs render, and an error shows an alert instead of a blank page |
| Config | `src/config/companies.test.ts` | IBM plus at most 4 competitors, unique symbols, three windows |

### Optional live check

Not part of CI because it needs the internet:

```bash
npm run dev:server                                   # terminal 1
VITE_DATA_SOURCE=http npm run dev                    # terminal 2
curl "http://127.0.0.1:5173/api/quotes?symbols=IBM"  # JSON with a price and changePercent
```

## Data sources

Selected with `VITE_DATA_SOURCE` (see `.env.example`):

- `mock` (default) — deterministic generated data; no network needed. Used by tests.
- `http` — calls the backend in `server/`, which fetches live data from Yahoo Finance via [`yahoo-finance2`](https://github.com/gadicc/yahoo-finance2) (unofficial API, Node 22+). Yahoo cannot be called from the browser (CORS).

Run against live data (two terminals):

```bash
npm run dev:server                       # API on http://127.0.0.1:3001/api
VITE_DATA_SOURCE=http npm run dev        # Vite proxies /api to the server
```

### Data layer

```
UI hooks ─► MarketDataClient ─┬─ MockMarketDataClient            (default, tests)
                              └─ HttpMarketDataClient ─► server/app.ts (GET /api/quotes, /api/history)
                                                            └─ CachedMarketDataProvider (TTL + in-flight de-dupe)
                                                                 └─ YahooMarketDataProvider ─► YahooClient ─► yahoo-finance2
```

- `server/yahoo/windows.ts` — maps each time window to Yahoo parameters (`1D`: 5m bars, last regular session only; `7D`: 30m bars; `3M`: daily bars) and cache TTLs.
- `server/yahoo/normalize.ts` — pure functions turning raw Yahoo data into `Quote` / `PricePoint` (drops null bars, sorts, rounds, derives missing change).
- `server/yahoo/errors.ts` — classifies upstream failures into `MarketDataError` kinds (`notFound`, `rateLimit`, `network`, `unknown`); the API maps these to 404 / 429 / 502 / 500.
- The API accepts any valid ticker, so adding a company only requires editing `src/config/companies.ts` (and the mock price table if you use mock data).

## Layout and where to change what

| Path | Responsibility |
|---|---|
| `src/config/companies.ts` | Company list (max 5) and time-window labels. Add/remove competitors here. |
| `src/types/market.ts` | Shared domain types (`Quote`, `PricePoint`, `TimeWindow`). |
| `src/domain/` | Pure logic (`metrics.ts`) and `MarketDataError`. |
| `server/` | Yahoo Finance backend: API handler, cache, `yahoo/` adapter + normalization. |
| `src/services/` | `MarketDataClient` interface, mock + HTTP implementations, React context provider. |
| `src/hooks/` | `useAsync`, `useQuotes`, `useHistory`. Components never call services directly. |
| `src/components/charts/` | `ChartCard` (reusable frame with loading/error/empty states), `ComparisonChart` (rebased lines), `PerformanceBarChart` (% change per company). |
| `src/components/cards/`, `layout/` | `StatCard`, `SummaryStats`, `QuoteCardGrid`, `RankingTable`, `WindowTabs`. |
| `src/pages/DashboardPage.tsx` | Tab shell: picks the view for the selected time window. |
| `src/pages/views/` | `TodayView` (current day) and `TrendView` (shared by last 7 days and last quarter). |

## Dashboard views

| Tab | Contents |
|---|---|
| Current day | Headline cards (IBM move, rank, best, weakest), a quote card per company, bar chart of today's % change, intraday trend lines. |
| Last 7 days | Headline cards, rebased trend lines, ranking bar chart and table. |
| Last quarter | Same layout as 7 days over the quarter. |

IBM is highlighted throughout (blue outline, thicker line, highlighted table row). All views are driven by `rowsFromQuotes` / `rowsFromHistory` in `src/domain/metrics.ts`.

## Extending

- New chart: wrap it in `ChartCard`, feed it from `useHistory`.
- New data source: implement `MarketDataClient` and register it in `src/services/index.ts`.
- New time window: extend `TimeWindow`, `TIME_WINDOWS`, and the mock/HTTP clients.
