'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Expense } from '@/types/expense';
import { calcMonthlyTotals, getLastNMonths, formatMonthLabel, formatCurrency } from '@/lib/utils';

interface SpendingChartProps {
  expenses: Expense[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-base font-bold text-slate-900">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

export default function SpendingChart({ expenses }: SpendingChartProps) {
  const months = getLastNMonths(6);
  const totals = calcMonthlyTotals(expenses, months);

  const data = months.map(m => ({
    month: formatMonthLabel(m),
    amount: totals[m],
  }));

  const hasData = data.some(d => d.amount > 0);

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-slate-900">Monthly Spending</h3>
        <p className="text-xs text-slate-400 mt-0.5">Last 6 months</p>
      </div>

      {!hasData ? (
        <div className="h-40 sm:h-48 flex items-center justify-center text-slate-400 text-sm">
          No spending data yet
        </div>
      ) : (
        <div
          className="h-40 sm:h-52"
          role="img"
          aria-label="Bar chart showing monthly spending for the last 6 months"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `$${v}`}
                width={45}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
              <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
