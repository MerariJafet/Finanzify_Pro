import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useTransactionStore } from '../store/transactionStore';

export function useTransactions() {
  const token = useAuthStore((s) => s.token);
  const {
    transactions,
    categories,
    pagination,
    isLoading,
    error,
    filters,
    fetchTransactions,
    fetchCategories,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setFilter,
  } = useTransactionStore();

  useEffect(() => {
    if (token) {
      fetchTransactions(token);
    }
  }, [token, filters]);

  useEffect(() => {
    if (token && categories.length === 0) {
      fetchCategories(token);
    }
  }, [token]);

  const handleAdd = async (data: any) => {
    if (!token) throw new Error('Not authenticated');
    return addTransaction(token, data);
  };

  const handleUpdate = async (id: number, data: any) => {
    if (!token) throw new Error('Not authenticated');
    return updateTransaction(token, id, data);
  };

  const handleDelete = async (id: number) => {
    if (!token) throw new Error('Not authenticated');
    return deleteTransaction(token, id);
  };

  return {
    transactions,
    categories,
    pagination,
    isLoading,
    error,
    filters,
    addTransaction: handleAdd,
    updateTransaction: handleUpdate,
    deleteTransaction: handleDelete,
    setFilter,
    refresh: () => token && fetchTransactions(token),
  };
}
