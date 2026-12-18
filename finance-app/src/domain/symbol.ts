/** Ticker format accepted by the API (e.g. IBM, BRK.B, EURUSD=X). Shared by the UI and the server. */
export const SYMBOL_PATTERN = /^[A-Z0-9][A-Z0-9.\-=^]{0,14}$/;

/** Trims and uppercases user input; returns null when it is not a valid ticker. */
export function normalizeSymbol(input: string | null | undefined): string | null {
  const symbol = input?.trim().toUpperCase() ?? '';
  return SYMBOL_PATTERN.test(symbol) ? symbol : null;
}
