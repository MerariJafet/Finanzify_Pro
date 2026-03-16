import { create } from 'zustand';

export interface Transaction {
  id: number;
  user_id: number;
  category_id: number;
  amount: number;
  currency: string;
  description: string;
  date: string;
  created_at: string;
  category_name: string;
  category_icon: string;
  category_color: string;
  category_type: 'income' | 'expense';
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface TransactionState {
  transactions: Transaction[];
  categories: Category[];
  pagination: Pagination | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    page: number;
    limit: number;
    category?: string;
    currency?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
  };
  fetchTransactions: (token: string) => Promise<void>;
  fetchCategories: (token: string) => Promise<void>;
  addTransaction: (token: string, data: Partial<Transaction>) => Promise<Transaction>;
  updateTransaction: (token: string, id: number, data: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (token: string, id: number) => Promise<void>;
  setFilter: (filters: Partial<TransactionState['filters']>) => void;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  categories: [],
  pagination: null,
  isLoading: false,
  error: null,
  filters: { page: 1, limit: 20 },

  fetchTransactions: async (token: string) => {
    set({ isLoading: true, error: null });
    const { filters } = get();
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.append(key, String(value));
    });

    try {
      const response = await fetch(`/api/transactions?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch transactions');
      const data = await response.json();
      set({ transactions: data.transactions, pagination: data.pagination, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchCategories: async (token: string) => {
    try {
      const response = await fetch('/api/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      set({ categories: data.categories });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  addTransaction: async (token: string, data: Partial<Transaction>) => {
    const response = await fetch('/api/transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create transaction');
    }
    const result = await response.json();
    set((state) => ({
      transactions: [result.transaction, ...state.transactions],
    }));
    return result.transaction;
  },

  updateTransaction: async (token: string, id: number, data: Partial<Transaction>) => {
    const response = await fetch(`/api/transactions/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update transaction');
    const result = await response.json();
    set((state) => ({
      transactions: state.transactions.map((t) => (t.id === id ? result.transaction : t)),
    }));
  },

  deleteTransaction: async (token: string, id: number) => {
    const response = await fetch(`/api/transactions/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Failed to delete transaction');
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }));
  },

  setFilter: (filters) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
  },
}));
