import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction, Category } from '../../store/transactionStore';
import { useSounds } from '../../hooks/useSounds';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Transaction>) => Promise<void>;
  categories: Category[];
  editingTransaction?: Transaction | null;
}

const CURRENCIES = [
  { code: 'USD', flag: '🇺🇸', label: 'USD — US Dollar' },
  { code: 'EUR', flag: '🇪🇺', label: 'EUR — Euro' },
  { code: 'MXN', flag: '🇲🇽', label: 'MXN — Mexican Peso' },
  { code: 'GBP', flag: '🇬🇧', label: 'GBP — British Pound' },
  { code: 'JPY', flag: '🇯🇵', label: 'JPY — Japanese Yen' },
];

export default function TransactionForm({
  isOpen,
  onClose,
  onSubmit,
  categories,
  editingTransaction,
}: TransactionFormProps) {
  const { play } = useSounds();
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('expense');
  const [formData, setFormData] = useState({
    category_id: '',
    amount: '',
    currency: 'USD',
    description: '',
    date: new Date('2026-03-16').toISOString().split('T')[0],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingTransaction) {
      const type = categories.find(c => String(c.id) === String(editingTransaction.category_id))?.type || 'expense';
      setTransactionType(type as 'income' | 'expense');
      setFormData({
        category_id: String(editingTransaction.category_id),
        amount: String(editingTransaction.amount),
        currency: editingTransaction.currency,
        description: editingTransaction.description || '',
        date: editingTransaction.date,
      });
    } else {
      setTransactionType('expense');
      setFormData({
        category_id: '',
        amount: '',
        currency: 'USD',
        description: '',
        date: new Date('2026-03-16').toISOString().split('T')[0],
      });
    }
    setError('');
  }, [editingTransaction, isOpen]);

  const filteredCategories = categories.filter(c => c.type === transactionType);

  const handleTypeChange = (type: 'income' | 'expense') => {
    setTransactionType(type);
    setFormData(prev => ({ ...prev, category_id: '' }));
    play('click');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await onSubmit({
        category_id: parseInt(formData.category_id) as any,
        amount: parseFloat(formData.amount) as any,
        currency: formData.currency,
        description: formData.description,
        date: formData.date,
      });
      play('chime');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save transaction');
      play('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const accentColor = transactionType === 'income' ? '#10b981' : '#f43f5e';
  const accentBg = transactionType === 'income' ? 'rgba(16,185,129,0.14)' : 'rgba(244,63,94,0.14)';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)' }}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="w-full max-w-lg glass-premium relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div
                className="px-6 pt-6 pb-5 flex items-start justify-between"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div className="flex items-center gap-3">
                  <motion.div
                    key={transactionType}
                    initial={{ scale: 0.7, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{ background: accentBg, border: `1px solid ${accentColor}30` }}
                  >
                    {transactionType === 'income' ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                        <polyline points="17 6 23 6 23 12" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
                        <polyline points="17 18 23 18 23 12" />
                      </svg>
                    )}
                  </motion.div>
                  <div>
                    <h2 className="text-base font-bold text-white leading-tight">
                      {editingTransaction ? 'Edit Transaction' : 'New Transaction'}
                    </h2>
                    <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.38)' }}>
                      {editingTransaction ? 'Update transaction details' : 'Record a new income or expense'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl transition-colors"
                  style={{ color: 'rgba(255,255,255,0.38)', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                {/* Type toggle */}
                <div>
                  <label className="form-label">Transaction Type</label>
                  <div className="type-toggle">
                    <button
                      type="button"
                      onClick={() => handleTypeChange('income')}
                      className={`type-toggle-btn ${transactionType === 'income' ? 'active-income' : ''}`}
                    >
                      <span className="mr-1.5">↑</span> Income
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange('expense')}
                      className={`type-toggle-btn ${transactionType === 'expense' ? 'active-expense' : ''}`}
                    >
                      <span className="mr-1.5">↓</span> Expense
                    </button>
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="form-label">Category</label>
                  <div className="input-group">
                    <span className="input-group-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                        <line x1="7" y1="7" x2="7.01" y2="7" />
                      </svg>
                    </span>
                    <select
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                      className="input-glass"
                      required
                    >
                      <option value="" disabled>Select a category…</option>
                      {filteredCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Amount + Currency row */}
                <div className="grid grid-cols-5 gap-3">
                  <div className="col-span-3">
                    <label className="form-label">Amount</label>
                    <div className="input-group">
                      <span className="input-group-icon">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="12" y1="1" x2="12" y2="23" />
                          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                        </svg>
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className="input-glass"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="form-label">Currency</label>
                    <select
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                      className="input-glass"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="form-label">Description <span style={{ color: 'rgba(255,255,255,0.22)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                  <div className="input-group">
                    <span className="input-group-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="17" y1="10" x2="3" y2="10" />
                        <line x1="21" y1="6" x2="3" y2="6" />
                        <line x1="21" y1="14" x2="3" y2="14" />
                        <line x1="17" y1="18" x2="3" y2="18" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-glass"
                      placeholder="What was this for?"
                    />
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label className="form-label">Date</label>
                  <div className="input-group">
                    <span className="input-group-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                    </span>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="input-glass"
                      required
                    />
                  </div>
                </div>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-2.5 p-3 rounded-xl text-xs"
                      style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.28)', color: '#fb7185' }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions */}
                <div
                  className="flex gap-3 pt-1"
                  style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px', marginTop: '4px' }}
                >
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-primary flex-1"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'spin 0.8s linear infinite' }}>
                          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                        </svg>
                        Saving…
                      </span>
                    ) : editingTransaction ? 'Update Transaction' : 'Add Transaction'}
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
