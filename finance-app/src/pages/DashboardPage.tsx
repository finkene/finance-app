import { useState } from 'react';
import { WindowTabs } from '../components/layout/WindowTabs';
import { COMPANIES, PRIMARY_SYMBOL } from '../config/companies';
import type { TimeWindow } from '../types/market';
import { TodayView } from './views/TodayView';
import { TrendView } from './views/TrendView';

export function DashboardPage() {
  const [window, setWindow] = useState<TimeWindow>('1D');

  return (
    <main>
      <h1>Market Dashboard</h1>
      <p className="muted">IBM compared with {COMPANIES.length - 1} competitors</p>

      <WindowTabs value={window} onChange={setWindow} />

      {window === '1D' && <TodayView companies={COMPANIES} primarySymbol={PRIMARY_SYMBOL} />}
      {window === '7D' && <TrendView companies={COMPANIES} primarySymbol={PRIMARY_SYMBOL} window="7D" periodLabel="7 days" />}
      {window === '3M' && <TrendView companies={COMPANIES} primarySymbol={PRIMARY_SYMBOL} window="3M" periodLabel="quarter" />}
    </main>
  );
}
