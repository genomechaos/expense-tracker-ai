'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Expense, Category } from '@/types/expense';
import { CATEGORY_CONFIG } from '@/constants/categories';
import { calcCategoryTotals, formatCurrency } from '@/lib/utils';

interface CategoryBreakdownProps {
  expenses: Expense[];
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  const cfg = CATEGORY_CONFIG[name as Category];
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-slate-500 mb-1">
        {cfg.icon} {name}
      </p>
      <p className="text-base font-bold text-slate-900">{formatCurrency(value)}</p>
    </div>
  );
}

export default function CategoryBreakdown({ expenses }: CategoryBreakdownProps) {
  const totals = calcCategoryTotals(expenses);
  const total = Object.values(totals).reduce((s, v) => s + v, 0);

  const data = (Object.entries(totals) as [Category, number][])
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, value]) => ({
      name: cat,
      value,
      pct: total > 0 ? (value / total) * 100 : 0,
      color: CATEGORY_CONFIG[cat].chartColor,
    }));

  const hasData = data.length > 0;

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-slate-900">By Category</h3>
        <p className="text-xs text-slate-400 mt-0.5">All time breakdown</p>
      </div>

      {!hasData ? (
        <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
          No data yet
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div
            className="w-full sm:w-40 h-40 shrink-0"
            role="img"
            aria-label="Pie chart showing spending breakdown by category"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map(entry => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex-1 space-y-2 w-full">
            {data.slice(0, 5).map(entry => {
              const cfg = CATEGORY_CONFIG[entry.name as Category];
              return (
                <div key={entry.name} className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-xs text-slate-600 flex-1 truncate">{entry.name}</span>
                  <span className="text-xs font-medium text-slate-900">{formatCurrency(entry.value)}</span>
                  <span className="text-xs text-slate-400 w-10 text-right">{entry.pct.toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
