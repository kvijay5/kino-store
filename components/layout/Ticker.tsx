const TICKER_MESSAGE =
  "FREE DELIVERY ON ORDERS ABOVE ₹999 · 35MM STOCK FRESH FROM COLD STORAGE";

const REPEATED_ITEMS = [0, 1, 2, 3, 4];

export function Ticker() {
  return (
    <div
      role="region"
      aria-label="Shipping and stock announcement"
      className="kino-ticker-region w-full min-h-8 overflow-hidden border-b border-kino-border bg-kino-surface text-kino-muted flex items-center"
    >
      <div className="kino-ticker-track w-max py-1.5 motion-reduce:w-full motion-reduce:px-3">
        <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] whitespace-nowrap px-6 motion-reduce:px-0 motion-reduce:whitespace-normal motion-reduce:text-center motion-reduce:block">
          {TICKER_MESSAGE}
        </span>

        {REPEATED_ITEMS.map((index) => (
          <span
            key={index}
            aria-hidden="true"
            className="kino-ticker-clone font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] whitespace-nowrap px-6"
          >
            {TICKER_MESSAGE}
          </span>
        ))}
      </div>
    </div>
  );
}
