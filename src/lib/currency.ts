// Currency conversion utility (mock rates for demo)
// In production, use real-time exchange rate API
// Note: This is an overseas platform — default display currency is USD ($).
// The currency selector in Paywall lets users choose payment currency.

export const DISPLAY_CURRENCY: CurrencyCode = "USD";

export const CURRENCIES = {
  CNY: { symbol: "¥", code: "CNY", name: "CNY", rate: 1 },
  USD: { symbol: "$", code: "USD", name: "USD", rate: 0.14 },
  EUR: { symbol: "€", code: "EUR", name: "EUR", rate: 0.13 },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

export function convertPrice(priceCNY: number, targetCurrency: CurrencyCode): number {
  const rate = CURRENCIES[targetCurrency].rate;
  const converted = priceCNY * rate;
  // Round to 2 decimal places, minimum 0.99 for non-free items
  if (converted < 1 && converted > 0) return 0.99;
  return Math.round(converted * 100) / 100;
}

/** Format a CNY price as USD for display (e.g. 199 → "$27.86") */
export function formatUSD(priceCNY: number): string {
  const converted = convertPrice(priceCNY, DISPLAY_CURRENCY);
  return `$${converted.toFixed(2)}`;
}

export function formatPrice(priceCNY: number, currency: CurrencyCode, freeLabel = "Free"): string {
  if (priceCNY === 0) return freeLabel;
  const converted = convertPrice(priceCNY, currency);
  const symbol = CURRENCIES[currency].symbol;
  return `${symbol}${converted.toFixed(2)}`;
}
