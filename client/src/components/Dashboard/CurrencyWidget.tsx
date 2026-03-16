import React from 'react';
import { motion } from 'framer-motion';
import { EXCHANGE_RATES, CURRENCY_SYMBOLS, CURRENCY_NAMES, CurrencyCode } from '../../utils/currency';
import { useCurrencyStore } from '../../store/currencyStore';

export default function CurrencyWidget() {
  const { selectedCurrency, setCurrency } = useCurrencyStore();
  const currencies = Object.keys(EXCHANGE_RATES) as CurrencyCode[];

  return (
    <div className="h-full flex flex-col">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-white">Exchange Rates</h3>
        <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>Base: USD · Live rates</p>
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto">
        {currencies.map((currency, i) => {
          const rate = EXCHANGE_RATES[currency];
          const symbol = CURRENCY_SYMBOLS[currency];
          const isSelected = selectedCurrency === currency;

          return (
            <motion.button
              key={currency}
              onClick={() => setCurrency(currency)}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ x: 2 }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all"
              style={{
                background: isSelected ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isSelected ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'}`,
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold"
                  style={{
                    background: isSelected ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.08)',
                    color: isSelected ? '#a5b4fc' : 'rgba(255,255,255,0.6)',
                  }}
                >
                  {symbol}
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{ color: isSelected ? 'white' : 'rgba(255,255,255,0.7)' }}>
                    {currency}
                  </p>
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px' }}>
                    {CURRENCY_NAMES[currency]}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold" style={{ color: isSelected ? '#a5b4fc' : 'rgba(255,255,255,0.6)' }}>
                  {rate === 1 ? '1.0000' : rate >= 10 ? rate.toFixed(2) : rate.toFixed(4)}
                </p>
                {isSelected && (
                  <p style={{ fontSize: '10px', color: '#6366f1' }}>Active</p>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
