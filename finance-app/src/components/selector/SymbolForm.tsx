import { useState, type FormEvent } from 'react';
import { normalizeSymbol } from '../../domain/symbol';
import type { Company } from '../../types/market';

interface SymbolFormProps {
  /** Known companies offered as suggestions; any valid ticker can still be typed. */
  suggestions: Company[];
  /** True while a company is selected, which enables the clear button. */
  active: boolean;
  onSubmit: (symbol: string) => void;
  onClear: () => void;
}

/** Input for choosing a company to chart against IBM. Validates the ticker format before anything is requested. */
export function SymbolForm({ suggestions, active, onSubmit, onClear }: SymbolFormProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const symbol = normalizeSymbol(text);
    if (!symbol) {
      setError(
        text.trim() === ''
          ? 'Enter a ticker symbol, for example AAPL.'
          : `"${text.trim()}" is not a valid ticker symbol. Use letters and digits only, for example AAPL or BRK.B.`,
      );
      return;
    }
    setError(null);
    setText(symbol);
    onSubmit(symbol);
  }

  function handleClear() {
    setText('');
    setError(null);
    onClear();
  }

  return (
    <form className="card symbol-form" onSubmit={handleSubmit} aria-label="Company selector" noValidate>
      <label htmlFor="symbol-input">Compare another company with IBM</label>
      <div className="symbol-form-row">
        <input
          id="symbol-input"
          type="text"
          list="symbol-suggestions"
          value={text}
          placeholder="Ticker, e.g. AAPL"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'symbol-error' : undefined}
          onChange={(e) => setText(e.target.value)}
        />
        <datalist id="symbol-suggestions">
          {suggestions.map((c) => (
            <option key={c.symbol} value={c.symbol}>
              {c.name}
            </option>
          ))}
        </datalist>
        <button type="submit" className="tab active">
          Show chart
        </button>
        {active && (
          <button type="button" className="tab" onClick={handleClear}>
            Clear
          </button>
        )}
      </div>
      {error && (
        <p id="symbol-error" role="alert" className="down">
          {error}
        </p>
      )}
    </form>
  );
}
