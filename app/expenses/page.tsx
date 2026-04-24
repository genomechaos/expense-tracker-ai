'use client';

import { useApp } from '@/context/AppContext';
import ExpenseList from '@/components/expenses/ExpenseList';

export default function ExpensesPage() {
  const { isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading your expenses…</p>
        </div>
      </div>
    );
  }

  return <ExpenseList />;
}
