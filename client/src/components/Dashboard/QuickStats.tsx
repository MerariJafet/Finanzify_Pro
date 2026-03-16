import React from 'react';
import { motion } from 'framer-motion';
import AnimatedNumber from '../UI/AnimatedNumber';
import { formatCurrency, CurrencyCode } from '../../utils/currency';

interface Summary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  netSavings: number;
  expenseChange: number;
  transactionCount: number;
}

interface QuickStatsProps {
  summary: Summary;
  currency: CurrencyCode;
}

function IconWallet({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      <line x1="12" y1="12" x2="12" y2="16" />
      <line x1="10" y1="14" x2="14" y2="14" />
    </svg>
  );
}

function IconTrendUp({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

function IconTrendDown({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  );
}

function IconSavings({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

function getCurrencyPrefix(currency: CurrencyCode) {
  if (currency === 'JPY') return '¥';
  if (currency === 'EUR') return '€';
  if (currency === 'GBP') return '£';
  if (currency === 'MXN') return 'MX$';
  return '$';
}

export default function QuickStats({ summary, currency }: QuickStatsProps) {
  const prefix = getCurrencyPrefix(currency);
  const decimals = currency === 'JPY' ? 0 : 2;

  const savingsPositive = summary.netSavings >= 0;

  const stats = [
    {
      label: 'Total Balance',
      value: summary.totalBalance,
      IconComponent: IconWallet,
      color: '#6366f1',
      bg: 'rgba(99,102,241,0.10)',
      border: 'rgba(99,102,241,0.22)',
      glowColor: 'rgba(99,102,241,0.20)',
      change: null,
    },
    {
      label: 'Monthly Income',
      value: summary.monthlyIncome,
      IconComponent: IconTrendUp,
      color: '#10b981',
      bg: 'rgba(16,185,129,0.10)',
      border: 'rgba(16,185,129,0.22)',
      glowColor: 'rgba(16,185,129,0.18)',
      change: null,
    },
    {
      label: 'Monthly Expenses',
      value: summary.monthlyExpenses,
      IconComponent: IconTrendDown,
      color: '#f43f5e',
      bg: 'rgba(244,63,94,0.10)',
      border: 'rgba(244,63,94,0.22)',
      glowColor: 'rgba(244,63,94,0.18)',
      change: summary.expenseChange,
    },
    {
      label: 'Net Savings',
      value: summary.netSavings,
      IconComponent: IconSavings,
      color: savingsPositive ? '#10b981' : '#f43f5e',
      bg: savingsPositive ? 'rgba(16,185,129,0.10)' : 'rgba(244,63,94,0.10)',
      border: savingsPositive ? 'rgba(16,185,129,0.22)' : 'rgba(244,63,94,0.22)',
      glowColor: savingsPositive ? 'rgba(16,185,129,0.18)' : 'rgba(244,63,94,0.18)',
      change: null,
    },
  ];

  return (
    <>
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 270, damping: 22, delay: index * 0.08 }}
          whileHover={{ scale: 1.025, y: -4, transition: { type: 'spring', stiffness: 340, damping: 20 } }}
          className="p-5 rounded-2xl relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${stat.bg} 0%, rgba(255,255,255,0.02) 100%)`,
            border: `1px solid ${stat.border}`,
            borderTop: `1px solid ${stat.color}30`,
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Radial glow */}
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 85% 15%, ${stat.glowColor} 0%, transparent 65%)`,
            }}
          />

          <div className="relative z-10">
            {/* Top row: icon + badge */}
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: `${stat.color}18`,
                  border: `1px solid ${stat.color}28`,
                  boxShadow: `0 2px 10px ${stat.color}20`,
                }}
              >
                <stat.IconComponent color={stat.color} />
              </div>

              {stat.change !== null && stat.change !== undefined && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.08 + 0.2, type: 'spring' }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{
                    background: stat.change > 0 ? 'rgba(244,63,94,0.16)' : 'rgba(16,185,129,0.16)',
                    color: stat.change > 0 ? '#fb7185' : '#34d399',
                    border: `1px solid ${stat.change > 0 ? 'rgba(244,63,94,0.24)' : 'rgba(16,185,129,0.24)'}`,
                  }}
                >
                  {stat.change > 0 ? (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M7 14l5-5 5 5H7z"/></svg>
                  ) : (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5H7z"/></svg>
                  )}
                  {Math.abs(stat.change)}%
                </motion.div>
              )}
            </div>

            {/* Value */}
            <div className="mb-1.5">
              <span className="font-black leading-none" style={{ color: stat.color, fontSize: '22px', letterSpacing: '-0.02em' }}>
                <AnimatedNumber
                  value={stat.value}
                  prefix={prefix}
                  decimals={decimals}
                />
              </span>
            </div>

            {/* Label */}
            <p className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.42)', letterSpacing: '0.01em' }}>
              {stat.label}
            </p>
          </div>

          {/* Bottom accent line */}
          <div
            className="absolute bottom-0 left-0 right-0 h-0.5 opacity-40"
            style={{ background: `linear-gradient(90deg, transparent, ${stat.color}, transparent)` }}
          />
        </motion.div>
      ))}
    </>
  );
}
