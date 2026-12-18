import type { Company, TimeWindow } from '../types/market';

/** IBM plus up to four competitors. Single source of truth for the dashboard. */
export const MAX_COMPANIES = 5;

export const COMPANIES: Company[] = [
  { symbol: 'IBM', name: 'IBM' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'ORCL', name: 'Oracle' },
  { symbol: 'SAP', name: 'SAP' },
  { symbol: 'CRM', name: 'Salesforce' },
].slice(0, MAX_COMPANIES);

export const PRIMARY_SYMBOL = 'IBM';

export const TIME_WINDOWS: { id: TimeWindow; label: string }[] = [
  { id: '1D', label: 'Current day' },
  { id: '7D', label: 'Last 7 days' },
  { id: '3M', label: 'Last quarter' },
];
