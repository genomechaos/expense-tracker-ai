'use client';

import { useState, useEffect } from 'react';
import { DollarSign, Calendar, Tag, FileText } from 'lucide-react';
import { Expense, ExpenseFormData, FormErrors, Category } from '@/types/expense';
import { CATEGORIES, CATEGORY_CONFIG } from '@/constants/categories';
import { getTodayString } from '@/lib/utils';

interface ExpenseFormProps {
  initial?: Expense;
  onSubmit: (data: ExpenseFormData) => void;
  onCancel: () => void;
  submitLabel?: string;
}

function validate(data: ExpenseFormData): FormErrors {
  const errors: FormErrors = {};
  const amount = parseFloat(data.amount);
  if (!data.amount || isNaN(amount) || amount <= 0) {
    errors.amount = 'Enter a valid amount greater than $0';
  } else if (amount > 1_000_000) {
    errors.amount = 'Amount cannot exceed $1,000,000';
  }
  if (!data.description.trim()) {
    errors.description = 'Description is required';
  } else if (data.description.trim().length > 100) {
    errors.description = 'Description must be 100 characters or fewer';
  }
  if (!data.date) {
    errors.date = 'Date is required';
  } else {
    const today = getTodayString();
    if (data.date > today) errors.date = 'Date cannot be in the future';
  }
  return errors;
}

export default function ExpenseForm({ initial, onSubmit, onCancel, submitLabel = 'Add Expense' }: ExpenseFormProps) {
  const [form, setForm] = useState<ExpenseFormData>({
    amount: initial ? initial.amount.toFixed(2) : '',
    category: initial?.category ?? 'Food',
    description: initial?.description ?? '',
    date: initial?.date ?? getTodayString(),
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function touch(field: string) {
    setTouched(prev => ({ ...prev, [field]: true }));
  }

  function handleChange(field: keyof ExpenseFormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
      const next = validate({ ...form, [field]: value });
      setErrors(prev => ({ ...prev, [field]: next[field as keyof FormErrors] }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const allTouched: Record<string, boolean> = {};
    (Object.keys(form) as (keyof ExpenseFormData)[]).forEach(k => (allTouched[k] = true));
    setTouched(allTouched);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      setIsSubmitting(true);
      try {
        await onSubmit(form);
      } finally {
        setIsSubmitting(false);
      }
    }
  }

  const inputBase =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow';
  const errorInput = 'border-red-300 focus:ring-red-400';

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-5">
      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Amount <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="number"
            step="0.01"
            min="0.01"
            max="1000000"
            placeholder="0.00"
            value={form.amount}
            onChange={e => handleChange('amount', e.target.value)}
            onBlur={() => touch('amount')}
            className={`${inputBase} pl-8 ${touched.amount && errors.amount ? errorInput : ''}`}
          />
        </div>
        {touched.amount && errors.amount && (
          <p className="mt-1.5 text-xs text-red-500">{errors.amount}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Category <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map(cat => {
            const cfg = CATEGORY_CONFIG[cat];
            const selected = form.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleChange('category', cat)}
                className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border-2 text-xs font-medium transition-all ${
                  selected
                    ? `${cfg.bg} ${cfg.text} ${cfg.border} shadow-sm scale-[1.02]`
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <span className="text-lg leading-none">{cfg.icon}</span>
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Description <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <FileText size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="What did you spend on?"
            value={form.description}
            maxLength={100}
            onChange={e => handleChange('description', e.target.value)}
            onBlur={() => touch('description')}
            className={`${inputBase} pl-8 ${touched.description && errors.description ? errorInput : ''}`}
          />
        </div>
        <div className="flex justify-between items-center mt-1">
          {touched.description && errors.description ? (
            <p className="text-xs text-red-500">{errors.description}</p>
          ) : (
            <span />
          )}
          <span className="text-xs text-slate-400">{form.description.length}/100</span>
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Date <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="date"
            max={getTodayString()}
            value={form.date}
            onChange={e => handleChange('date', e.target.value)}
            onBlur={() => touch('date')}
            className={`${inputBase} pl-8 ${touched.date && errors.date ? errorInput : ''}`}
          />
        </div>
        {touched.date && errors.date && (
          <p className="mt-1.5 text-xs text-red-500">{errors.date}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 px-4 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`flex-1 py-2.5 px-4 text-sm font-medium text-white rounded-lg transition-colors shadow-sm ${
            isSubmitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
