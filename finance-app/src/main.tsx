import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { MarketDataProvider } from './services/MarketDataContext';
import { createMarketDataClient } from './services';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MarketDataProvider client={createMarketDataClient()}>
      <App />
    </MarketDataProvider>
  </StrictMode>,
);
