import { TIME_WINDOWS } from '../../config/companies';
import type { TimeWindow } from '../../types/market';

interface WindowTabsProps {
  value: TimeWindow;
  onChange: (window: TimeWindow) => void;
}

export function WindowTabs({ value, onChange }: WindowTabsProps) {
  return (
    <div role="tablist" aria-label="Time window" className="tabs">
      {TIME_WINDOWS.map((w) => (
        <button
          key={w.id}
          role="tab"
          aria-selected={w.id === value}
          className={w.id === value ? 'tab active' : 'tab'}
          onClick={() => onChange(w.id)}
        >
          {w.label}
        </button>
      ))}
    </div>
  );
}
