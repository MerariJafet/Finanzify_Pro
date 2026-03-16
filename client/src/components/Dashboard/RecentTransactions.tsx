import React from 'react';
import { motion } from 'framer-motion';
import { Transaction } from '../../store/transactionStore';
import { formatCurrency, CurrencyCode } from '../../utils/currency';

interface RecentTransactionsProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onViewAll?: () => void;
}

export default function RecentTransactions({ transactions, currency, onViewAll }: RecentTransactionsProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-white">Recent Activity</h3>
          <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Latest transactions
          </p>
        </div>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs font-medium px-3 py-1.5 rounded-lg transition-all"
            style={{
              color: '#8b5cf6',
              background: 'rgba(139,92,246,0.12)',
              border: '1px solid rgba(139,92,246,0.2)',
            }}
          >
            View all
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 min-h-0 pr-1">
        {transactions.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>No transactions yet</p>
          </div>
        ) : (
          transactions.map((t, index) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.04 }}
              className="flex items-center gap-3 p-2.5 rounded-xl transition-all hover:bg-white/5"
            >
              {/* Category icon */}
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                style={{ background: `${t.category_color}20`, border: `1px solid ${t.category_color}30` }}
              >
                {t.category_icon}
              </div>

              {/* Description & category */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{t.description}</p>
                <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {t.category_name} · {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
              </div>

              {/* Amount */}
              <div className="text-right flex-shrink-0">
                <p
                  className="text-sm font-bold"
                  style={{ color: t.category_type === 'income' ? '#10b981' : '#f43f5e' }}
                >
                  {t.category_type === 'income' ? '+' : '-'}
                  {formatCurrency(t.amount, t.currency as CurrencyCode)}
                </p>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>{t.currency}</p>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
