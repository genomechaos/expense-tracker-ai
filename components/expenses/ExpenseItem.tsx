'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { Expense } from '@/types/expense';
import { formatCurrency, formatDate } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface ExpenseItemProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

export default function ExpenseItem({ expense, onEdit, onDelete }: ExpenseItemProps) {
  return (
    <div className="flex items-center gap-3 sm:gap-4 p-4 bg-white rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all group">
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{expense.description}</p>
            <p className="text-xs text-slate-400 mt-0.5">{formatDate(expense.date)}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-base font-semibold text-slate-900">{formatCurrency(expense.amount)}</span>
          </div>
        </div>
        <div className="mt-2">
          <Badge category={expense.category} size="sm" />
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={() => onEdit(expense)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          title="Edit expense"
          aria-label={`Edit ${expense.description}`}
        >
          <Pencil size={15} />
        </button>
        <button
          onClick={() => onDelete(expense)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          title="Delete expense"
          aria-label={`Delete ${expense.description}`}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
