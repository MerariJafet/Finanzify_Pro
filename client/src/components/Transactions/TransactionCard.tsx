import React from 'react';
import { motion } from 'framer-motion';
import { Transaction } from '../../store/transactionStore';
import { formatCurrency, CurrencyCode } from '../../utils/currency';

interface TransactionCardProps {
  transaction: Transaction;
  onEdit: (t: Transaction) => void;
  onDelete: (id: number) => void;
  index?: number;
}

export default function TransactionCard({ transaction: t, onEdit, onDelete, index = 0 }: TransactionCardProps) {
  const isIncome = t.category_type === 'income';
  const typeColor = isIncome ? '#10b981' : '#f43f5e';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0 }}
      transition={{ delay: index * 0.03, type: 'spring', stiffness: 300, damping: 26 }}
      className="flex items-center gap-4 px-4 py-3.5 rounded-2xl group transition-all"
      style={{
        background: 'rgba(255,255,255,0.045)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderLeft: `3px solid ${typeColor}55`,
      }}
      whileHover={{
        background: 'rgba(255,255,255,0.07)',
        borderColor: `${typeColor}30`,
        x: 2,
      }}
    >
      {/* Category icon */}
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
        style={{
          background: `${t.category_color}18`,
          border: `1px solid ${t.category_color}28`,
        }}
      >
        {t.category_icon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate leading-tight">
          {t.description || t.category_name}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span
            className="badge text-xs"
            style={{
              background: `${t.category_color}15`,
              color: t.category_color,
              border: `1px solid ${t.category_color}22`,
              padding: '2px 8px',
              borderRadius: '100px',
              fontSize: '11px',
              fontWeight: 600,
            }}
          >
            {t.category_icon} {t.category_name}
          </span>
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.30)' }}>
            {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Amount */}
      <div className="text-right flex-shrink-0 mr-1">
        <p
          className="font-black leading-tight"
          style={{ color: typeColor, fontSize: '15px' }}
        >
          {isIncome ? '+' : '−'}{formatCurrency(t.amount, t.currency as CurrencyCode)}
        </p>
        <p className="text-xs font-semibold mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
          {t.currency}
        </p>
      </div>

      {/* Actions — slide in on hover */}
      <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0">
        <motion.button
          onClick={() => onEdit(t)}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.9 }}
          className="p-2 rounded-xl"
          style={{
            color: 'rgba(255,255,255,0.55)',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.10)',
          }}
          title="Edit"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </motion.button>
        <motion.button
          onClick={() => onDelete(t.id)}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.9 }}
          className="p-2 rounded-xl"
          style={{
            color: '#fb7185',
            background: 'rgba(244,63,94,0.10)',
            border: '1px solid rgba(244,63,94,0.18)',
          }}
          title="Delete"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </motion.button>
      </div>
    </motion.div>
  );
}
