import { useState } from 'react';
import { SymbolForm } from '../components/selector/SymbolForm';
import { WindowTabs } from '../components/layout/WindowTabs';
import { COMPANIES, PRIMARY_SYMBOL } from '../config/companies';
import type { TimeWindow } from '../types/market';
import { SelectedCompanyView } from './views/SelectedCompanyView';
import { TodayView } from './views/TodayView';
import { TrendView } from './views/TrendView';

export function DashboardPage() {
  const [window, setWindow] = useState<TimeWindow>('1D');
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);

  return (
    <main>
      <h1>Market Dashboard</h1>
      <p className="muted">IBM compared with {COMPANIES.length - 1} competitors</p>

      <WindowTabs value={window} onChange={setWindow} />

      <SymbolForm
        suggestions={COMPANIES}
        active={selectedSymbol !== null}
        onSubmit={setSelectedSymbol}
        onClear={() => setSelectedSymbol(null)}
      />
      {selectedSymbol && <SelectedCompanyView symbol={selectedSymbol} window={window} primarySymbol={PRIMARY_SYMBOL} />}

      {window === '1D' && <TodayView companies={COMPANIES} primarySymbol={PRIMARY_SYMBOL} />}
      {window === '7D' && <TrendView companies={COMPANIES} primarySymbol={PRIMARY_SYMBOL} window="7D" periodLabel="7 days" />}
      {window === '3M' && <TrendView companies={COMPANIES} primarySymbol={PRIMARY_SYMBOL} window="3M" periodLabel="quarter" />}
    </main>
  );
}
