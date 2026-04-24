import { Category } from '@/types/expense';

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const CATEGORY_CONFIG: Record<
  Category,
  { bg: string; text: string; border: string; dot: string; chartColor: string; icon: string }
> = {
  Food: {
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    border: 'border-orange-200',
    dot: 'bg-orange-500',
    chartColor: '#f97316',
    icon: '🍔',
  },
  Transportation: {
    bg: 'bg-sky-100',
    text: 'text-sky-700',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
    chartColor: '#0ea5e9',
    icon: '🚗',
  },
  Entertainment: {
    bg: 'bg-violet-100',
    text: 'text-violet-700',
    border: 'border-violet-200',
    dot: 'bg-violet-500',
    chartColor: '#8b5cf6',
    icon: '🎬',
  },
  Shopping: {
    bg: 'bg-pink-100',
    text: 'text-pink-700',
    border: 'border-pink-200',
    dot: 'bg-pink-500',
    chartColor: '#ec4899',
    icon: '🛍️',
  },
  Bills: {
    bg: 'bg-red-100',
    text: 'text-red-700',
    border: 'border-red-200',
    dot: 'bg-red-500',
    chartColor: '#ef4444',
    icon: '📄',
  },
  Other: {
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
    chartColor: '#94a3b8',
    icon: '📦',
  },
};
