import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTransactions } from '../../hooks/useTransactions';
import { useCurrencyStore } from '../../store/currencyStore';
import { useSounds } from '../../hooks/useSounds';
import { Transaction } from '../../store/transactionStore';
import TransactionCard from './TransactionCard';
import TransactionForm from './TransactionForm';
import { formatCurrency, CurrencyCode } from '../../utils/currency';

export default function TransactionList() {
  const {
    transactions,
    categories,
    pagination,
    isLoading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setFilter,
    filters,
  } = useTransactions();
  const { selectedCurrency } = useCurrencyStore();
  const { play } = useSounds();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilter({ search: searchInput, page: 1 });
  };

  const handleEdit = (t: Transaction) => {
    setEditingTransaction(t);
    setIsFormOpen(true);
    play('click');
  };

  const handleAdd = () => {
    setEditingTransaction(null);
    setIsFormOpen(true);
    play('click');
  };

  const handleDelete = async (id: number) => {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }
    try {
      await deleteTransaction(id);
      play('delete');
      setDeleteConfirm(null);
    } catch (err) {
      play('error');
    }
  };

  const handleSubmit = async (data: Partial<Transaction>) => {
    if (editingTransaction) {
      await updateTransaction(editingTransaction.id, data);
      play('success');
    } else {
      await addTransaction(data);
      play('chime');
    }
  };

  const totalIncome = transactions
    .filter((t) => t.category_type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.category_type === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="p-6 h-full overflow-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h1 className="text-2xl font-black text-white">Transactions</h1>
          <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {pagination?.total || 0} total transactions
          </p>
        </div>
        <motion.button
          onClick={handleAdd}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="btn-primary flex items-center gap-2"
          style={{ boxShadow: '0 4px 20px rgba(99,102,241,0.35)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Transaction
        </motion.button>
      </motion.div>

      {/* Summary Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-4 mb-5"
      >
        {[
          { label: 'Income', value: totalIncome, color: '#10b981', bg: 'rgba(16,185,129,0.10)', border: 'rgba(16,185,129,0.20)' },
          { label: 'Expenses', value: totalExpenses, color: '#f43f5e', bg: 'rgba(244,63,94,0.10)', border: 'rgba(244,63,94,0.20)' },
          {
            label: 'Net',
            value: totalIncome - totalExpenses,
            color: totalIncome - totalExpenses >= 0 ? '#10b981' : '#f43f5e',
            bg: totalIncome - totalExpenses >= 0 ? 'rgba(16,185,129,0.10)' : 'rgba(244,63,94,0.10)',
            border: totalIncome - totalExpenses >= 0 ? 'rgba(16,185,129,0.20)' : 'rgba(244,63,94,0.20)',
          },
        ].map((item) => (
          <div
            key={item.label}
            className="p-4 rounded-2xl"
            style={{
              background: `linear-gradient(135deg, ${item.bg} 0%, rgba(255,255,255,0.02) 100%)`,
              border: `1px solid ${item.border}`,
              borderTop: `1px solid ${item.color}28`,
            }}
          >
            <p className="form-label mb-1.5" style={{ marginBottom: '6px' }}>{item.label}</p>
            <p className="font-black" style={{ color: item.color, fontSize: '18px', letterSpacing: '-0.02em' }}>
              {formatCurrency(item.value, 'USD' as CurrencyCode)}
            </p>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="glass-premium p-4 mb-5"
      >
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-52">
            <div className="input-group flex-1">
              <span className="input-group-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search transactions…"
                className="input-glass"
                style={{ fontSize: '13px' }}
              />
            </div>
            <button type="submit" className="btn-secondary" style={{ padding: '0 16px', fontSize: '13px' }}>Search</button>
          </form>

          {/* Category filter */}
          <select
            value={filters.category || ''}
            onChange={(e) => setFilter({ category: e.target.value || undefined, page: 1 })}
            className="input-glass"
            style={{ fontSize: '13px', width: 'auto', minWidth: 148 }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
            ))}
          </select>

          {/* Currency filter */}
          <select
            value={filters.currency || ''}
            onChange={(e) => setFilter({ currency: e.target.value || undefined, page: 1 })}
            className="input-glass"
            style={{ fontSize: '13px', width: 'auto', minWidth: 110 }}
          >
            <option value="">All Currencies</option>
            {['USD', 'EUR', 'MXN', 'GBP', 'JPY'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Clear filters */}
          {(filters.category || filters.currency || filters.search) && (
            <motion.button
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={() => {
                setFilter({ category: undefined, currency: undefined, search: undefined, page: 1 });
                setSearchInput('');
              }}
              className="flex items-center gap-1.5 text-xs px-3 rounded-xl"
              style={{
                color: '#fb7185',
                background: 'rgba(244,63,94,0.10)',
                border: '1px solid rgba(244,63,94,0.22)',
                minHeight: '44px',
                fontWeight: 600,
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Clear
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Transaction List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-8 h-8 rounded-full border-2 border-transparent"
            style={{ borderTopColor: '#6366f1', borderRightColor: '#8b5cf6' }}
          />
        </div>
      ) : transactions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20"
        >
          <div className="text-5xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-white mb-2">No transactions found</h3>
          <p className="text-sm mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {filters.search || filters.category || filters.currency
              ? 'Try adjusting your filters'
              : 'Start by adding your first transaction'}
          </p>
          <button onClick={handleAdd} className="btn-primary">Add Transaction</button>
        </motion.div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {transactions.map((t, i) => (
              <TransactionCard
                key={t.id}
                transaction={t}
                onEdit={handleEdit}
                onDelete={handleDelete}
                index={i}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setFilter({ page: filters.page - 1 })}
            disabled={filters.page <= 1}
            className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Page {filters.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setFilter({ page: filters.page + 1 })}
            disabled={filters.page >= pagination.totalPages}
            className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Transaction Form Modal */}
      <TransactionForm
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingTransaction(null); }}
        onSubmit={handleSubmit}
        categories={categories}
        editingTransaction={editingTransaction}
      />
    </div>
  );
}
