export type Tone = 'up' | 'down' | 'flat';

/** "+1.23%" / "-0.50%" / "0.00%". Rounds first so tiny moves don't show a misleading sign. */
export function formatPercent(value: number): string {
  const rounded = Number(value.toFixed(2));
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(2)}%`;
}

export function toneOf(value: number): Tone {
  const rounded = Number(value.toFixed(2));
  return rounded > 0 ? 'up' : rounded < 0 ? 'down' : 'flat';
}

export function formatPrice(value: number): string {
  return value.toFixed(2);
}

/** "Microsoft (MSFT)", but just "IBM" when the name and ticker are the same. */
export function companyLabel(name: string, symbol: string): string {
  return name === symbol ? name : `${name} (${symbol})`;
}
