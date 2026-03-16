import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useCurrencyStore } from '../../store/currencyStore';
import { convertCurrency, CurrencyCode } from '../../utils/currency';
import { aggregateByMonth } from '../../utils/aiPrediction';
import QuickStats from './QuickStats';
import SpendingChart from './SpendingChart';
import CashFlowPrediction from './CashFlowPrediction';
import RecentTransactions from './RecentTransactions';
import CurrencyWidget from './CurrencyWidget';

interface DashboardProps {
  onNavigate?: (page: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const { selectedCurrency } = useCurrencyStore();

  const [summary, setSummary] = useState<any>(null);
  const [trend, setTrend] = useState<any[]>([]);
  const [breakdown, setBreakdown] = useState<any[]>([]);
  const [recentTxns, setRecentTxns] = useState<any[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [sumRes, trendRes, breakRes, recentRes, budgetRes] = await Promise.all([
        fetch('/api/dashboard/summary', { headers }),
        fetch('/api/dashboard/monthly-trend', { headers }),
        fetch('/api/dashboard/category-breakdown?months=3', { headers }),
        fetch('/api/dashboard/recent-transactions?limit=8', { headers }),
        fetch('/api/dashboard/budgets', { headers }),
      ]);

      const [sumData, trendData, breakData, recentData, budgetData] = await Promise.all([
        sumRes.json(),
        trendRes.json(),
        breakRes.json(),
        recentRes.json(),
        budgetRes.json(),
      ]);

      setSummary(sumData.summary);
      setTrend(trendData.trend || []);
      setBreakdown(breakData.breakdown || []);
      setRecentTxns(recentData.transactions || []);
      setBudgets(budgetData.budgets || []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  // AI prediction data: aggregate recent transactions by month
  const predictionData = useMemo(() => {
    return aggregateByMonth(
      recentTxns.map((t: any) => ({ date: t.date, amount: t.amount, type: t.category_type }))
    );
  }, [recentTxns]);

  const convertedSummary = useMemo(() => {
    if (!summary) return null;
    const convert = (v: number) => convertCurrency(v, 'USD', selectedCurrency);
    return {
      ...summary,
      totalBalance: convert(summary.totalBalance),
      monthlyIncome: convert(summary.monthlyIncome),
      monthlyExpenses: convert(summary.monthlyExpenses),
      netSavings: convert(summary.netSavings),
    };
  }, [summary, selectedCurrency]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 rounded-full border-2 border-transparent"
          style={{ borderTopColor: '#6366f1', borderRightColor: '#8b5cf6' }}
        />
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h1 className="text-2xl font-black text-white">
            Good morning, <span className="text-gradient">{user?.name?.split(' ')[0] || 'Alex'}</span> 👋
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {new Date('2026-03-16').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{
              background: 'rgba(16,185,129,0.15)',
              color: '#10b981',
              border: '1px solid rgba(16,185,129,0.25)',
            }}
          >
            ● Live
          </div>
        </div>
      </motion.div>

      {/* Bento Grid */}
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: 'repeat(12, 1fr)',
          gridTemplateRows: 'auto',
        }}
      >
        {/* Quick Stats Row — 4 stat cards */}
        {convertedSummary && (
          <div
            className="contents"
            style={{ gridColumn: '1 / -1' }}
          >
            <div
              style={{ gridColumn: '1 / -1' }}
              className="grid grid-cols-4 gap-4"
            >
              <QuickStats summary={convertedSummary} currency={selectedCurrency} />
            </div>
          </div>
        )}

        {/* Spending Chart — col span 8 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass p-5 rounded-2xl"
          style={{ gridColumn: '1 / 9', minHeight: 280 }}
        >
          <SpendingChart data={trend} currency={selectedCurrency} />
        </motion.div>

        {/* Currency Widget — col span 4 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass p-5 rounded-2xl"
          style={{ gridColumn: '9 / 13', minHeight: 280 }}
        >
          <CurrencyWidget />
        </motion.div>

        {/* AI Prediction — col span 6 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass p-5 rounded-2xl"
          style={{ gridColumn: '1 / 7', minHeight: 260 }}
        >
          <CashFlowPrediction historicalData={predictionData} currency={selectedCurrency} />
        </motion.div>

        {/* Recent Transactions — col span 6 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass p-5 rounded-2xl"
          style={{ gridColumn: '7 / 13', minHeight: 260 }}
        >
          <RecentTransactions
            transactions={recentTxns}
            currency={selectedCurrency}
            onViewAll={() => onNavigate?.('transactions')}
          />
        </motion.div>

        {/* Category Breakdown — col span 7 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass p-5 rounded-2xl"
          style={{ gridColumn: '1 / 8' }}
        >
          <div>
            <h3 className="text-base font-bold text-white mb-1">Category Breakdown</h3>
            <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>Last 3 months spending</p>
            <div className="space-y-2.5">
              {breakdown.filter((b: any) => b.type === 'expense').slice(0, 6).map((cat: any, i: number) => {
                const maxAmount = Math.max(...breakdown.filter((b: any) => b.type === 'expense').map((b: any) => b.total));
                const pct = maxAmount > 0 ? (cat.total / maxAmount) * 100 : 0;
                return (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 + 0.4 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{cat.icon}</span>
                        <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.7)' }}>{cat.name}</span>
                      </div>
                      <span className="text-xs font-bold" style={{ color: cat.color }}>${cat.total.toFixed(0)}</span>
                    </div>
                    <div className="progress-bar">
                      <motion.div
                        className="progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: i * 0.05 + 0.5, type: 'spring' }}
                        style={{ background: cat.color }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Budget Overview — col span 5 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="glass p-5 rounded-2xl"
          style={{ gridColumn: '8 / 13' }}
        >
          <div>
            <h3 className="text-base font-bold text-white mb-1">Budget Status</h3>
            <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>March 2026</p>
            <div className="space-y-3">
              {budgets.slice(0, 5).map((b: any, i: number) => {
                const pct = b.amount > 0 ? Math.min((b.spent / b.amount) * 100, 100) : 0;
                const isOver = b.spent > b.amount;
                const color = isOver ? '#f43f5e' : pct > 80 ? '#f59e0b' : '#10b981';
                return (
                  <motion.div
                    key={b.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 + 0.5 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs">{b.category_icon}</span>
                        <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.65)' }}>{b.category_name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold" style={{ color }}>
                          ${b.spent.toFixed(0)}
                        </span>
                        <span className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                          / ${b.amount}
                        </span>
                      </div>
                    </div>
                    <div className="progress-bar">
                      <motion.div
                        className="progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: i * 0.05 + 0.55, type: 'spring' }}
                        style={{ background: color }}
                      />
                    </div>
                    {isOver && (
                      <p className="text-xs mt-0.5" style={{ color: '#f43f5e', fontSize: '10px' }}>
                        Over budget by ${(b.spent - b.amount).toFixed(0)}
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
