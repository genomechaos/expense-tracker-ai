'use client';

import { Search, X, SlidersHorizontal } from 'lucide-react';
import { ExpenseFilters } from '@/types/expense';
import { CATEGORIES } from '@/constants/categories';

interface ExpenseFiltersProps {
  filters: ExpenseFilters;
  onChange: (partial: Partial<ExpenseFilters>) => void;
  onReset: () => void;
  totalCount: number;
  filteredCount: number;
}

export default function ExpenseFiltersBar({
  filters,
  onChange,
  onReset,
  totalCount,
  filteredCount,
}: ExpenseFiltersProps) {
  const hasFilters =
    filters.search ||
    filters.category !== 'All' ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={filters.search}
            onChange={e => onChange({ search: e.target.value })}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          {filters.search && (
            <button
              onClick={() => onChange({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Category */}
        <select
          value={filters.category}
          onChange={e => onChange({ category: e.target.value as ExpenseFilters['category'] })}
          className="py-2 px-3 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700 min-w-[130px]"
        >
          <option value="All">All categories</option>
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {/* Sort */}
        <div className="flex gap-2">
          <select
            value={filters.sortBy}
            onChange={e => onChange({ sortBy: e.target.value as ExpenseFilters['sortBy'] })}
            className="py-2 px-3 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700"
          >
            <option value="date">Sort: Date</option>
            <option value="amount">Sort: Amount</option>
            <option value="category">Sort: Category</option>
          </select>
          <button
            onClick={() => onChange({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' })}
            title={`Sort ${filters.sortOrder === 'asc' ? 'descending' : 'ascending'}`}
            aria-label={`Sort ${filters.sortOrder === 'asc' ? 'descending' : 'ascending'}`}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-mono"
          >
            {filters.sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Date range */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <div className="flex items-center gap-2 flex-1">
          <span className="text-xs text-slate-500 shrink-0">From</span>
          <input
            type="date"
            value={filters.dateFrom}
            onChange={e => onChange({ dateFrom: e.target.value })}
            className="flex-1 py-1.5 px-3 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700"
          />
        </div>
        <div className="flex items-center gap-2 flex-1">
          <span className="text-xs text-slate-500 shrink-0">To</span>
          <input
            type="date"
            value={filters.dateTo}
            onChange={e => onChange({ dateTo: e.target.value })}
            className="flex-1 py-1.5 px-3 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700"
          />
        </div>
        {hasFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors shrink-0"
          >
            <X size={13} />
            Clear filters
          </button>
        )}
      </div>

      {hasFilters && (
        <p className="text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-700">{filteredCount}</span> of{' '}
          <span className="font-semibold text-slate-700">{totalCount}</span> expenses
        </p>
      )}
    </div>
  );
}
