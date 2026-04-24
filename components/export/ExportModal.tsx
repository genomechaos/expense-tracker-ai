'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  X,
  FileText,
  Braces,
  FileDown,
  Download,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Expense, Category } from '@/types/expense';
import { CATEGORIES, CATEGORY_CONFIG } from '@/constants/categories';
import { formatCurrency, formatDate, getTodayString } from '@/lib/utils';
import {
  filterExpensesForExport,
  buildCSV,
  buildJSON,
  downloadBlob,
  exportAsPDF,
} from '@/lib/exportUtils';

type ExportFormat = 'csv' | 'json' | 'pdf';

const FORMATS: {
  id: ExportFormat;
  label: string;
  ext: string;
  description: string;
  icon: React.FC<{ size?: number; className?: string }>;
}[] = [
  { id: 'csv', label: 'CSV', ext: '.csv', description: 'Spreadsheet compatible', icon: FileText },
  { id: 'json', label: 'JSON', ext: '.json', description: 'Developer friendly', icon: Braces },
  { id: 'pdf', label: 'PDF', ext: '.pdf', description: 'Print ready report', icon: FileDown },
];

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export default function ExportModal({ isOpen, onClose, expenses }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(new Set());
  const [filename, setFilename] = useState(`expenses-${getTodayString()}`);
  const [isExporting, setIsExporting] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const filtered = useMemo(
    () =>
      filterExpensesForExport(
        expenses,
        dateFrom,
        dateTo,
        selectedCategories.size > 0 ? [...selectedCategories] : []
      ),
    [expenses, dateFrom, dateTo, selectedCategories]
  );

  const total = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);

  const currentExt = FORMATS.find(f => f.id === format)!.ext;

  const toggleCategory = useCallback((cat: Category) => {
    setSelectedCategories(prev => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  }, []);

  const toggleAllCategories = useCallback(() => {
    setSelectedCategories(prev => (prev.size === 0 ? new Set(CATEGORIES) : new Set()));
  }, []);

  const handleExport = useCallback(async () => {
    if (filtered.length === 0) return;
    setIsExporting(true);
    await new Promise(r => setTimeout(r, 500));
    const fullName = `${filename}${currentExt}`;
    if (format === 'csv') {
      downloadBlob(buildCSV(filtered), fullName, 'text/csv;charset=utf-8;');
    } else if (format === 'json') {
      downloadBlob(buildJSON(filtered), fullName, 'application/json');
    } else {
      exportAsPDF(filtered, filename);
    }
    setIsExporting(false);
    onClose();
  }, [filtered, format, filename, currentExt, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.currentTarget === e.target) onClose(); }}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[92vh] animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Export Data</h2>
            <p className="text-xs text-slate-500 mt-0.5">Configure and download your expense data</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-6">

          {/* Format selector */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Export Format
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {FORMATS.map(({ id, label, ext, description, icon: Icon }) => {
                const active = format === id;
                return (
                  <button
                    key={id}
                    onClick={() => setFormat(id)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center ${
                      active
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        active ? 'bg-indigo-600' : 'bg-slate-100'
                      }`}
                    >
                      <Icon size={18} className={active ? 'text-white' : 'text-slate-500'} />
                    </div>
                    <div>
                      <p className={`font-semibold text-sm ${active ? 'text-indigo-700' : 'text-slate-700'}`}>
                        {label}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Filters */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Filters
            </h3>
            <div className="space-y-4">
              {/* Date range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Start Date</label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={e => setDateFrom(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">End Date</label>
                  <input
                    type="date"
                    value={dateTo}
                    min={dateFrom}
                    onChange={e => setDateTo(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700"
                  />
                </div>
              </div>

              {/* Category filter */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-slate-600">Categories</label>
                  <button
                    onClick={toggleAllCategories}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    {selectedCategories.size === 0 ? 'Select all' : 'Clear all'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => {
                    const cfg = CATEGORY_CONFIG[cat];
                    const active = selectedCategories.size === 0 || selectedCategories.has(cat);
                    const checked = selectedCategories.has(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                          selectedCategories.size === 0
                            ? `${cfg.bg} ${cfg.text} ${cfg.border}`
                            : checked
                            ? `${cfg.bg} ${cfg.text} ${cfg.border}`
                            : 'bg-white text-slate-400 border-slate-200'
                        }`}
                      >
                        <span>{cfg.icon}</span>
                        {cat}
                        {selectedCategories.size > 0 && (
                          <span
                            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[9px] ${
                              checked
                                ? 'bg-current border-current text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {checked && '✓'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  {selectedCategories.size === 0
                    ? 'All categories included'
                    : `${selectedCategories.size} of ${CATEGORIES.length} selected`}
                </p>
              </div>
            </div>
          </section>

          {/* Filename */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              File Name
            </h3>
            <div className="flex items-center gap-0">
              <input
                type="text"
                value={filename}
                onChange={e => setFilename(e.target.value.trim() || `expenses-${getTodayString()}`)}
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700 min-w-0"
              />
              <span className="px-3 py-2 text-sm bg-slate-100 border border-l-0 border-slate-200 rounded-r-lg text-slate-500 font-mono shrink-0">
                {currentExt}
              </span>
            </div>
          </section>

          {/* Summary bar */}
          <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-slate-500">Records</p>
                <p className="text-lg font-bold text-slate-900">{filtered.length}</p>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div>
                <p className="text-xs text-slate-500">Total Amount</p>
                <p className="text-lg font-bold text-slate-900">{formatCurrency(total)}</p>
              </div>
            </div>
            {filtered.length === 0 && (
              <p className="text-xs text-amber-600 font-medium bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                No records match filters
              </p>
            )}
          </div>

          {/* Preview */}
          <section>
            <button
              onClick={() => setShowPreview(v => !v)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 hover:text-slate-700 transition-colors"
            >
              Data Preview
              {showPreview ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>

            {showPreview && (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-y-auto max-h-52">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0">
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="text-left px-4 py-2.5 font-semibold text-slate-500">Date</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-slate-500">Category</th>
                        <th className="text-right px-4 py-2.5 font-semibold text-slate-500">Amount</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-slate-500">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center py-8 text-slate-400">
                            No records to preview
                          </td>
                        </tr>
                      ) : (
                        filtered.map(e => {
                          const cfg = CATEGORY_CONFIG[e.category];
                          return (
                            <tr key={e.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                              <td className="px-4 py-2.5 text-slate-600 font-mono">{e.date}</td>
                              <td className="px-4 py-2.5">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}
                                >
                                  {cfg.icon} {e.category}
                                </span>
                              </td>
                              <td className="px-4 py-2.5 text-right font-semibold text-slate-800">
                                {formatCurrency(e.amount)}
                              </td>
                              <td className="px-4 py-2.5 text-slate-500 truncate max-w-[200px]">
                                {e.description}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                {filtered.length > 0 && (
                  <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-400">
                    Showing all {filtered.length} record{filtered.length !== 1 ? 's' : ''}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
          <p className="text-xs text-slate-400">
            {format === 'pdf' ? 'Opens print dialog in a new tab' : `Downloads as ${filename}${currentExt}`}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting || filtered.length === 0}
              className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm"
            >
              {isExporting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Exporting…
                </>
              ) : (
                <>
                  <Download size={15} />
                  Export {filtered.length > 0 ? `${filtered.length} records` : ''}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
