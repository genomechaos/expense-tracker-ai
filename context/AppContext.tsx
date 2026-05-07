'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Expense, ExpenseFormData, ExpenseFilters, Category } from '@/types/expense';
import { generateId, getTodayString, getCurrentMonthKey } from '@/lib/utils';

const STORAGE_KEY = 'expense-tracker-v1';

const DEFAULT_FILTERS: ExpenseFilters = {
  search: '',
  category: 'All',
  dateFrom: '',
  dateTo: '',
  sortBy: 'date',
  sortOrder: 'desc',
};

function makeSampleData(): Expense[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const pm = String(now.getMonth() === 0 ? 12 : now.getMonth()).padStart(2, '0');
  const py = now.getMonth() === 0 ? y - 1 : y;
  const p2m = String(now.getMonth() <= 1 ? 12 + now.getMonth() - 1 : now.getMonth() - 1).padStart(2, '0');
  const p2y = now.getMonth() <= 1 ? y - 1 : y;

  const samples: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>[] = [
    { amount: 87.43, category: 'Food', description: 'Weekly grocery run', date: `${y}-${m}-05` },
    { amount: 45.00, category: 'Transportation', description: 'Monthly bus pass', date: `${y}-${m}-01` },
    { amount: 15.99, category: 'Entertainment', description: 'Netflix subscription', date: `${y}-${m}-08` },
    { amount: 62.50, category: 'Food', description: 'Restaurant dinner', date: `${y}-${m}-12` },
    { amount: 89.99, category: 'Shopping', description: 'New running shoes', date: `${y}-${m}-15` },
    { amount: 124.00, category: 'Bills', description: 'Electricity bill', date: `${y}-${m}-03` },
    { amount: 18.75, category: 'Food', description: 'Coffee shop', date: `${y}-${m}-18` },
    { amount: 55.00, category: 'Transportation', description: 'Gas fill-up', date: `${y}-${m}-10` },
    { amount: 32.00, category: 'Entertainment', description: 'Movie tickets', date: `${py}-${pm}-22` },
    { amount: 47.99, category: 'Shopping', description: 'Amazon order', date: `${py}-${pm}-15` },
    { amount: 79.99, category: 'Bills', description: 'Internet bill', date: `${py}-${pm}-01` },
    { amount: 95.20, category: 'Food', description: 'Grocery shopping', date: `${py}-${pm}-08` },
    { amount: 35.00, category: 'Other', description: 'Birthday gift', date: `${py}-${pm}-20` },
    { amount: 28.50, category: 'Transportation', description: 'Rideshare rides', date: `${py}-${pm}-25` },
    { amount: 12.99, category: 'Entertainment', description: 'Spotify subscription', date: `${p2y}-${p2m}-08` },
    { amount: 210.00, category: 'Bills', description: 'Phone bill', date: `${p2y}-${p2m}-01` },
    { amount: 76.40, category: 'Food', description: 'Grocery shopping', date: `${p2y}-${p2m}-05` },
    { amount: 99.00, category: 'Shopping', description: 'Clothing haul', date: `${p2y}-${p2m}-18` },
  ];

  const ts = new Date().toISOString();
  return samples.map(s => ({ ...s, id: generateId(), createdAt: ts, updatedAt: ts }));
}

interface AppContextType {
  expenses: Expense[];
  filteredExpenses: Expense[];
  filters: ExpenseFilters;
  setFilters: (f: Partial<ExpenseFilters>) => void;
  resetFilters: () => void;
  addExpense: (data: ExpenseFormData) => Expense;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  isLoading: boolean;
  isAddModalOpen: boolean;
  openAddModal: () => void;
  closeAddModal: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFiltersState] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setExpenses(JSON.parse(raw));
      } else {
        const samples = makeSampleData();
        setExpenses(samples);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
      }
    } catch {
      setExpenses([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const persist = useCallback((next: Expense[]) => {
    setExpenses(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addExpense = useCallback((data: ExpenseFormData): Expense => {
    const ts = new Date().toISOString();
    const expense: Expense = {
      id: generateId(),
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      date: data.date,
      createdAt: ts,
      updatedAt: ts,
    };
    setExpenses(prev => {
      const next = [expense, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return expense;
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    setExpenses(prev => {
      const next = prev.map(e =>
        e.id === id
          ? {
              ...e,
              amount: parseFloat(data.amount),
              category: data.category,
              description: data.description.trim(),
              date: data.date,
              updatedAt: new Date().toISOString(),
            }
          : e
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prev => {
      const next = prev.filter(e => e.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const setFilters = useCallback((partial: Partial<ExpenseFilters>) => {
    setFiltersState(prev => ({ ...prev, ...partial }));
  }, []);

  const resetFilters = useCallback(() => setFiltersState(DEFAULT_FILTERS), []);

  const openAddModal = useCallback(() => setIsAddModalOpen(true), []);
  const closeAddModal = useCallback(() => setIsAddModalOpen(false), []);

  const searchFiltered = useMemo(() => {
    let result = [...expenses];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        e =>
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }
    if (filters.category !== 'All') {
      result = result.filter(e => e.category === filters.category);
    }
    if (filters.dateFrom) {
      result = result.filter(e => e.date >= filters.dateFrom);
    }
    if (filters.dateTo) {
      result = result.filter(e => e.date <= filters.dateTo);
    }
    return result;
  }, [expenses, filters.search, filters.category, filters.dateFrom, filters.dateTo]);

  const filteredExpenses = useMemo(() => {
    return [...searchFiltered].sort((a, b) => {
      let cmp = 0;
      if (filters.sortBy === 'date') cmp = a.date.localeCompare(b.date);
      else if (filters.sortBy === 'amount') cmp = a.amount - b.amount;
      else if (filters.sortBy === 'category') cmp = a.category.localeCompare(b.category);
      return filters.sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [searchFiltered, filters.sortBy, filters.sortOrder]);

  return (
    <AppContext.Provider
      value={{
        expenses,
        filteredExpenses,
        filters,
        setFilters,
        resetFilters,
        addExpense,
        updateExpense,
        deleteExpense,
        isLoading,
        isAddModalOpen,
        openAddModal,
        closeAddModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
