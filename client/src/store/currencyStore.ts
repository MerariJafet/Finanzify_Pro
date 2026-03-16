import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CurrencyCode = 'USD' | 'EUR' | 'MXN' | 'GBP' | 'JPY';

interface CurrencyState {
  selectedCurrency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set) => ({
      selectedCurrency: 'USD',
      setCurrency: (currency) => set({ selectedCurrency: currency }),
    }),
    { name: 'finanzify-currency' }
  )
);
