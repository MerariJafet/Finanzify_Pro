import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useAuthStore } from '../../store/authStore';
import { useCurrencyStore } from '../../store/currencyStore';
import { formatCurrency, CurrencyCode, convertCurrency } from '../../utils/currency';
import { exportToCSV, exportToPDF } from '../../utils/exportReports';
import { useSounds } from '../../hooks/useSounds';
import { Transaction } from '../../store/transactionStore';

export default function ReportsPage() {
  const token = useAuthStore((s) => s.token);
  const { selectedCurrency } = useCurrencyStore();
  const { play } = useSounds();

  const [startDate, setStartDate] = useState('2025-09-01');
  const [endDate, setEndDate] = useState('2026-03-16');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [analysis, setAnalysis] = useState<any[]>([]);
  const [monthly, setMonthly] = useState<any[]>([]);
  const [summary, setSummary] = useState({ income: 0, expenses: 0, net: 0, total: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'category' | 'monthly'>('overview');

  const fetchReports = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const params = new URLSearchParams({ startDate, endDate });

      const [txnRes, analysisRes, monthlyRes] = await Promise.all([
        fetch(`/api/reports/transactions?${params}`, { headers }),
        fetch(`/api/reports/category-analysis?${params}`, { headers }),
        fetch(`/api/reports/monthly?year=2026`, { headers }),
      ]);

      const [txnData, analysisData, monthlyData] = await Promise.all([
        txnRes.json(),
        analysisRes.json(),
        monthlyRes.json(),
      ]);

      setTransactions(txnData.transactions || []);
      setSummary(txnData.summary || { income: 0, expenses: 0, net: 0, total: 0 });
      setAnalysis(analysisData.analysis || []);
      setMonthly(monthlyData.monthly || []);
    } catch (err) {
      console.error('Reports fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [token, startDate, endDate]);

  const handleExportCSV = () => {
    exportToCSV(transactions, 'finanzify_report');
    play('success');
  };

  const handleExportPDF = () => {
    exportToPDF(transactions, summary, selectedCurrency, 'finanzify_report');
    play('success');
  };

  // Prepare pie chart data for expenses
  const pieData = analysis
    .filter((a: any) => a.type === 'expense')
    .map((a: any) => ({ name: a.name, value: a.total_amount, color: a.color, icon: a.icon }))
    .slice(0, 8);

  // Prepare monthly bar chart
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyChartData = monthNames.map((name, i) => {
    const month = String(i + 1).padStart(2, '0');
    const incomeRow = monthly.find((m: any) => m.month === month && m.type === 'income');
    const expenseRow = monthly.find((m: any) => m.month === month && m.type === 'expense');
    return {
      name,
      income: incomeRow?.total || 0,
      expenses: expenseRow?.total || 0,
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div
        className="p-3 rounded-xl text-sm"
        style={{
          background: 'rgba(15,15,35,0.95)',
          border: '1px solid rgba(99,102,241,0.3)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <p className="font-semibold text-white mb-2">{label}</p>
        {payload.map((entry: any) => (
          <div key={entry.name} className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
            <span style={{ color: 'rgba(255,255,255,0.6)' }}>{entry.name}:</span>
            <span className="font-semibold text-white ml-auto">
              {formatCurrency(entry.value, selectedCurrency)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const PieTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const item = payload[0].payload;
    return (
      <div
        className="p-3 rounded-xl text-sm"
        style={{
          background: 'rgba(15,15,35,0.95)',
          border: `1px solid ${item.color}50`,
          backdropFilter: 'blur(20px)',
        }}
      >
        <p className="font-semibold text-white">{item.icon} {item.name}</p>
        <p style={{ color: item.color }} className="font-bold mt-1">
          {formatCurrency(item.value, 'USD')}
        </p>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px' }}>
          {((item.value / summary.expenses) * 100).toFixed(1)}% of expenses
        </p>
      </div>
    );
  };

  return (
    <div className="p-6 h-full overflow-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h1 className="text-2xl font-black text-white">Reports & Analytics</h1>
          <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Financial insights & export tools
          </p>
        </div>
        <div className="flex gap-2">
          <motion.button
            onClick={handleExportCSV}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
            style={{
              background: 'rgba(16,185,129,0.15)',
              border: '1px solid rgba(16,185,129,0.3)',
              color: '#10b981',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            CSV
          </motion.button>
          <motion.button
            onClick={handleExportPDF}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            PDF Report
          </motion.button>
        </div>
      </motion.div>

      {/* Date Range Filter */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-premium p-4 mb-5"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="form-label mb-0" style={{ marginBottom: 0 }}>Date Range</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-glass"
              style={{ fontSize: '12px', width: 'auto', minWidth: '130px' }}
            />
            <span className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.28)' }}>→</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-glass"
              style={{ fontSize: '12px', width: 'auto', minWidth: '130px' }}
            />
          </div>
          <div className="flex gap-2 ml-auto">
            {[
              { label: '1M', start: '2026-02-16', end: '2026-03-16' },
              { label: '3M', start: '2025-12-16', end: '2026-03-16' },
              { label: '6M', start: '2025-09-16', end: '2026-03-16' },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => { setStartDate(preset.start); setEndDate(preset.end); }}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all"
                style={{
                  background: startDate === preset.start ? 'rgba(99,102,241,0.24)' : 'rgba(255,255,255,0.06)',
                  color: startDate === preset.start ? '#a5b4fc' : 'rgba(255,255,255,0.42)',
                  border: startDate === preset.start ? '1px solid rgba(99,102,241,0.38)' : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: startDate === preset.start ? '0 2px 8px rgba(99,102,241,0.18)' : 'none',
                  letterSpacing: '0.04em',
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Income', value: summary.income, color: '#10b981', bg: 'rgba(16,185,129,0.09)', border: 'rgba(16,185,129,0.22)' },
          { label: 'Total Expenses', value: summary.expenses, color: '#f43f5e', bg: 'rgba(244,63,94,0.09)', border: 'rgba(244,63,94,0.22)' },
          { label: 'Net Savings', value: summary.net, color: summary.net >= 0 ? '#10b981' : '#f43f5e', bg: summary.net >= 0 ? 'rgba(16,185,129,0.09)' : 'rgba(244,63,94,0.09)', border: summary.net >= 0 ? 'rgba(16,185,129,0.22)' : 'rgba(244,63,94,0.22)' },
          { label: 'Transactions', value: summary.total, color: '#8b5cf6', bg: 'rgba(139,92,246,0.09)', border: 'rgba(139,92,246,0.22)', isCount: true },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 + 0.15 }}
            className="p-5 rounded-2xl relative overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${card.bg} 0%, rgba(255,255,255,0.02) 100%)`,
              border: `1px solid ${card.border}`,
              borderTop: `1px solid ${card.color}28`,
            }}
          >
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{ background: `radial-gradient(ellipse at 80% 10%, ${card.color}20, transparent 65%)` }}
            />
            <div className="relative">
              <p className="form-label mb-2">{card.label}</p>
              <p className="font-black" style={{ color: card.color, fontSize: '20px', letterSpacing: '-0.02em' }}>
                {(card as any).isCount ? summary.total : formatCurrency(card.value, selectedCurrency)}
              </p>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-0.5 opacity-40"
              style={{ background: `linear-gradient(90deg, transparent, ${card.color}, transparent)` }} />
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-2xl mb-5 w-fit"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}>
        {([
          { id: 'overview', label: 'Overview' },
          { id: 'category', label: 'By Category' },
          { id: 'monthly', label: 'Monthly Trend' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="px-5 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: activeTab === tab.id
                ? 'linear-gradient(135deg, rgba(99,102,241,0.36), rgba(139,92,246,0.24))'
                : 'transparent',
              color: activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.45)',
              border: activeTab === tab.id ? '1px solid rgba(99,102,241,0.36)' : '1px solid transparent',
              boxShadow: activeTab === tab.id ? '0 2px 10px rgba(99,102,241,0.18)' : 'none',
              letterSpacing: '0.01em',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-2 gap-5">
          {/* Expense Breakdown Pie */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-premium p-5"
          >
            <h3 className="section-title mb-1">Expense Distribution</h3>
            <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.38)' }}>By category</p>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} opacity={0.85} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend
                  formatter={(value) => <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '11px' }}>{value}</span>}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Top Categories Table */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.05 }}
            className="glass p-5 rounded-2xl"
          >
            <h3 className="text-sm font-bold text-white mb-1">Category Analysis</h3>
            <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>All transactions</p>
            <div className="space-y-2.5 overflow-y-auto" style={{ maxHeight: 300 }}>
              {analysis.map((cat: any, i: number) => (
                <div key={cat.id} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-sm"
                    style={{ background: `${cat.color}20` }}
                  >
                    {cat.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{cat.name}</p>
                    <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      {cat.transaction_count} transactions
                    </p>
                  </div>
                  <p className="text-sm font-bold" style={{ color: cat.type === 'income' ? '#10b981' : '#f43f5e' }}>
                    {cat.type === 'income' ? '+' : '-'}{formatCurrency(cat.total_amount, 'USD')}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {activeTab === 'monthly' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-5 rounded-2xl"
        >
          <h3 className="text-sm font-bold text-white mb-1">2026 Monthly Overview</h3>
          <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>Income vs Expenses per month</p>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={monthlyChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="name"
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                width={50}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}
                iconType="circle"
                iconSize={8}
              />
              <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.85} />
              <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {activeTab === 'category' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-5 rounded-2xl"
        >
          <h3 className="text-sm font-bold text-white mb-1">Detailed Category Report</h3>
          <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {summary.total} transactions in selected period
          </p>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  {['Category', 'Type', 'Transactions', 'Total', 'Average', 'Min', 'Max'].map((h) => (
                    <th key={h} className="text-left pb-2 pr-4 text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.45)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {analysis.map((cat: any, i: number) => (
                  <motion.tr
                    key={cat.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                  >
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2">
                        <span>{cat.icon}</span>
                        <span className="text-sm font-medium text-white">{cat.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium capitalize"
                        style={{
                          background: cat.type === 'income' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                          color: cat.type === 'income' ? '#10b981' : '#f43f5e',
                        }}
                      >
                        {cat.type}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-sm text-white">{cat.transaction_count}</td>
                    <td className="py-2.5 pr-4 text-sm font-bold" style={{ color: cat.type === 'income' ? '#10b981' : '#f43f5e' }}>
                      {formatCurrency(cat.total_amount, 'USD')}
                    </td>
                    <td className="py-2.5 pr-4 text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
                      {formatCurrency(cat.avg_amount, 'USD')}
                    </td>
                    <td className="py-2.5 pr-4 text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
                      {formatCurrency(cat.min_amount, 'USD')}
                    </td>
                    <td className="py-2.5 text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
                      {formatCurrency(cat.max_amount, 'USD')}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
