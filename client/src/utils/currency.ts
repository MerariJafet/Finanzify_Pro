export type CurrencyCode = 'USD' | 'EUR' | 'MXN' | 'GBP' | 'JPY';

export const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  MXN: 17.15,
  GBP: 0.79,
  JPY: 149.50,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EUR: '€',
  MXN: 'MX$',
  GBP: '£',
  JPY: '¥',
};

export const CURRENCY_NAMES: Record<CurrencyCode, string> = {
  USD: 'US Dollar',
  EUR: 'Euro',
  MXN: 'Mexican Peso',
  GBP: 'British Pound',
  JPY: 'Japanese Yen',
};

export function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  if (from === to) return amount;
  // Convert to USD first, then to target currency
  const amountInUSD = amount / EXCHANGE_RATES[from];
  return amountInUSD * EXCHANGE_RATES[to];
}

export function formatCurrency(amount: number, currency: CurrencyCode = 'USD'): string {
  const symbol = CURRENCY_SYMBOLS[currency];
  const decimals = currency === 'JPY' ? 0 : 2;

  if (Math.abs(amount) >= 1000000) {
    return `${symbol}${(amount / 1000000).toFixed(2)}M`;
  }
  if (Math.abs(amount) >= 1000) {
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  }
  return `${symbol}${amount.toFixed(decimals)}`;
}

export function convertAndFormat(amount: number, from: CurrencyCode, to: CurrencyCode): string {
  const converted = convertCurrency(amount, from, to);
  return formatCurrency(converted, to);
}

export function getExchangeRateDisplay(from: CurrencyCode, to: CurrencyCode): string {
  const rate = EXCHANGE_RATES[to] / EXCHANGE_RATES[from];
  const symbol = CURRENCY_SYMBOLS[to];
  if (to === 'JPY') {
    return `1 ${from} = ${symbol}${rate.toFixed(2)}`;
  }
  return `1 ${from} = ${symbol}${rate.toFixed(4)}`;
}

// For display purposes - convert to selected display currency
export function toDisplayCurrency(amount: number, sourceCurrency: CurrencyCode, displayCurrency: CurrencyCode): number {
  return convertCurrency(amount, sourceCurrency, displayCurrency);
}
