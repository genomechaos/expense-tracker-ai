'use client';

import { useApp } from '@/context/AppContext';
import SummaryCards from '@/components/dashboard/SummaryCards';
import SpendingChart from '@/components/dashboard/SpendingChart';
import CategoryBreakdown from '@/components/dashboard/CategoryBreakdown';
import RecentExpenses from '@/components/dashboard/RecentExpenses';
import { exportToCSV } from '@/lib/utils';

export default function DashboardPage() {
  const { expenses, isLoading } = useApp();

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Your financial overview at a glance</p>
        </div>
        <button
          onClick={() => exportToCSV(expenses)}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Export Data
        </button>
      </div>

      <SummaryCards expenses={expenses} />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <SpendingChart expenses={expenses} />
        </div>
        <div className="lg:col-span-2">
          <CategoryBreakdown expenses={expenses} />
        </div>
      </div>

      <RecentExpenses expenses={expenses} limit={6} />
    </div>
  );
}
