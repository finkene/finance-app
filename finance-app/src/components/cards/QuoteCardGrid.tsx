import type { Company, Quote } from '../../types/market';
import { companyLabel, formatPercent, formatPrice, toneOf } from '../../domain/format';

interface QuoteCardGridProps {
  companies: Company[];
  quotes: Quote[];
  highlight?: string;
}

export function QuoteCardGrid({ companies, quotes, highlight }: QuoteCardGridProps) {
  return (
    <div className="grid">
      {companies.map((company) => {
        const quote = quotes.find((q) => q.symbol === company.symbol);
        return (
          <article
            className={company.symbol === highlight ? 'card highlight' : 'card'}
            key={company.symbol}
            aria-label={`${company.name} quote`}
          >
            <h3>{companyLabel(company.name, company.symbol)}</h3>
            {quote ? (
              <>
                <p className="price">
                  {formatPrice(quote.price)} {quote.currency}
                </p>
                <p className={toneOf(quote.changePercent)}>
                  {quote.change > 0 ? '+' : ''}
                  {formatPrice(quote.change)} ({formatPercent(quote.changePercent)})
                </p>
              </>
            ) : (
              <p className="muted">No quote</p>
            )}
          </article>
        );
      })}
    </div>
  );
}
