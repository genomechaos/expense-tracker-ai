'use client';

import { TrendingUp, TrendingDown, Receipt, Wallet, Calendar, BarChart2 } from 'lucide-react';
import { Expense } from '@/types/expense';
import { formatCurrency, getCurrentMonthKey, getMonthKey } from '@/lib/utils';

interface SummaryCardsProps {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: SummaryCardsProps) {
  const currentMonthKey = getCurrentMonthKey();

  const prevMonthKey = (() => {
    const [y, m] = currentMonthKey.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  })();

  const currentMonthExpenses = expenses.filter(e => getMonthKey(e.date) === currentMonthKey);
  const prevMonthExpenses = expenses.filter(e => getMonthKey(e.date) === prevMonthKey);

  const totalAllTime = expenses.reduce((s, e) => s + e.amount, 0);
  const totalThisMonth = currentMonthExpenses.reduce((s, e) => s + e.amount, 0);
  const totalLastMonth = prevMonthExpenses.reduce((s, e) => s + e.amount, 0);
  const avgPerTransaction = expenses.length > 0 ? totalAllTime / expenses.length : 0;

  const monthChange =
    totalLastMonth > 0 ? ((totalThisMonth - totalLastMonth) / totalLastMonth) * 100 : null;

  const cards = [
    {
      title: 'Total Spent',
      value: formatCurrency(totalAllTime),
      subtitle: `Across ${expenses.length} transactions`,
      icon: Wallet,
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      trend: null,
    },
    {
      title: 'This Month',
      value: formatCurrency(totalThisMonth),
      subtitle: `${currentMonthExpenses.length} transactions`,
      icon: Calendar,
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      trend:
        monthChange !== null
          ? { value: monthChange, positive: monthChange <= 0 }
          : null,
    },
    {
      title: 'Last Month',
      value: formatCurrency(totalLastMonth),
      subtitle: `${prevMonthExpenses.length} transactions`,
      icon: BarChart2,
      iconBg: 'bg-sky-100',
      iconColor: 'text-sky-600',
      trend: null,
    },
    {
      title: 'Avg Transaction',
      value: formatCurrency(avgPerTransaction),
      subtitle: 'Per expense entry',
      icon: Receipt,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      trend: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(card => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                <Icon size={18} className={card.iconColor} />
              </div>
              {card.trend && (
                <div
                  className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                    card.trend.positive
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {card.trend.positive ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                  {Math.abs(card.trend.value).toFixed(1)}%
                </div>
              )}
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 leading-none mb-1">{card.value}</p>
              <p className="text-xs text-slate-400">{card.title}</p>
              <p className="text-xs text-slate-400 mt-0.5">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
