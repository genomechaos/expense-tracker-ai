'use client';

import Link from 'next/link';
import { ArrowRight, Receipt } from 'lucide-react';
import { Expense } from '@/types/expense';
import { formatCurrency, formatDate } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface RecentExpensesProps {
  expenses: Expense[];
  limit?: number;
}

export default function RecentExpenses({ expenses, limit = 5 }: RecentExpensesProps) {
  const recent = [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Recent Expenses</h3>
          <p className="text-xs text-slate-400 mt-0.5">Your latest transactions</p>
        </div>
        <Link
          href="/expenses"
          className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
        >
          View all <ArrowRight size={13} />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <Receipt size={24} className="text-slate-300 mb-2" />
          <p className="text-sm text-slate-400">No expenses yet</p>
        </div>
      ) : (
        <div className="space-y-1">
          {recent.map(expense => (
            <div
              key={expense.id}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{expense.description}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge category={expense.category} size="sm" showIcon={false} />
                  <span className="text-xs text-slate-400">{formatDate(expense.date)}</span>
                </div>
              </div>
              <span className="text-sm font-semibold text-slate-900 shrink-0">
                {formatCurrency(expense.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
