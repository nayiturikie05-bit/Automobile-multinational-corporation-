import { CurrencyCode } from '../types/corp';

export const CURRENCY_RATES: Record<CurrencyCode, { rate: number; symbol: string; label: string; decimals: number }> = {
  USD: { rate: 1, symbol: '$', label: 'US Dollar', decimals: 0 },
  RWF: { rate: 1385, symbol: 'RWF ', label: 'Rwandan Franc', decimals: 0 },
  EUR: { rate: 0.92, symbol: '€', label: 'Euro', decimals: 0 },
  KES: { rate: 129, symbol: 'KES ', label: 'Kenyan Shilling', decimals: 0 },
  GBP: { rate: 0.79, symbol: '£', label: 'British Pound', decimals: 0 },
};

export function formatMoney(amountUsd: number, currency: CurrencyCode, compact = false): string {
  const cfg = CURRENCY_RATES[currency];
  const converted = amountUsd * cfg.rate;

  if (compact) {
    if (converted >= 1_000_000_000) {
      return `${cfg.symbol}${(converted / 1_000_000_000).toFixed(2)}B`;
    }
    if (converted >= 1_000_000) {
      return `${cfg.symbol}${(converted / 1_000_000).toFixed(1)}M`;
    }
    if (converted >= 1_000) {
      return `${cfg.symbol}${(converted / 1_000).toFixed(0)}K`;
    }
  }

  return `${cfg.symbol}${Math.round(converted).toLocaleString('en-US')}`;
}

export function formatDateShort(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function generateId(prefix: string): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const tail = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${tail}${rand}`;
}
