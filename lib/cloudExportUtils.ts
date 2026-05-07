import { Expense } from '@/types/expense';
import { getTodayString } from '@/lib/utils';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  format: ExportFormat;
  badge: string;
  filter: (expenses: Expense[]) => Expense[];
}

export interface CloudIntegration {
  id: string;
  name: string;
  icon: string;
  description: string;
  authType: 'oauth' | 'email' | 'token';
}

export interface ExportHistoryEntry {
  id: string;
  timestamp: string;
  templateName: string;
  format: ExportFormat;
  recordCount: number;
  status: 'completed' | 'scheduled';
  destination: string;
}

export interface ScheduleConfig {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  format: 'csv' | 'json';
  destination: string;
  email: string;
}

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Full year expenses by category, ready for tax filing',
    icon: '🧾',
    format: 'pdf',
    badge: 'bg-rose-100 text-rose-700',
    filter: expenses => {
      const year = new Date().getFullYear().toString();
      return structuredClone(expenses)
        .filter((e: Expense) => e.date.startsWith(year))
        .sort((a: Expense, b: Expense) => a.category.localeCompare(b.category) || b.date.localeCompare(a.date));
    },
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: "This month's transactions for your spreadsheet",
    icon: '📅',
    format: 'csv',
    badge: 'bg-sky-100 text-sky-700',
    filter: expenses => {
      const month = getTodayString().slice(0, 7);
      return structuredClone(expenses)
        .filter((e: Expense) => e.date.startsWith(month))
        .sort((a: Expense, b: Expense) => b.date.localeCompare(a.date));
    },
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Spending broken down and grouped by category',
    icon: '📊',
    format: 'json',
    badge: 'bg-violet-100 text-violet-700',
    filter: expenses =>
      structuredClone(expenses).sort((a: Expense, b: Expense) => a.category.localeCompare(b.category) || b.amount - a.amount),
  },
  {
    id: 'full-backup',
    name: 'Full Backup',
    description: 'Complete dataset with all metadata as structured JSON',
    icon: '💾',
    format: 'json',
    badge: 'bg-emerald-100 text-emerald-700',
    filter: expenses => structuredClone(expenses).sort((a: Expense, b: Expense) => b.date.localeCompare(a.date)),
  },
];

export const CLOUD_INTEGRATIONS: CloudIntegration[] = [
  { id: 'google-sheets', name: 'Google Sheets', icon: '📗', description: 'Auto-sync to a live spreadsheet', authType: 'oauth' },
  { id: 'google-drive',  name: 'Google Drive',  icon: '📁', description: 'Save exports to your Drive folder', authType: 'oauth' },
  { id: 'dropbox',       name: 'Dropbox',        icon: '📦', description: 'Back up to your Dropbox folder', authType: 'oauth' },
  { id: 'onedrive',      name: 'OneDrive',       icon: '☁️', description: 'Sync with Microsoft OneDrive', authType: 'oauth' },
  { id: 'notion',        name: 'Notion',         icon: '⬛', description: 'Push rows to a Notion database', authType: 'token' },
  { id: 'email',         name: 'Email',          icon: '✉️', description: 'Receive exports in your inbox', authType: 'email' },
];

export function buildCSV(expenses: Expense[]): string {
  const rows = expenses.map(
    e => `${e.date},${e.category},${e.amount.toFixed(2)},"${e.description.replace(/"/g, '""')}"`
  );
  return ['Date,Category,Amount,Description', ...rows].join('\n');
}

export function buildCategoryAnalysisJSON(expenses: Expense[]): string {
  const groups: Record<string, { total: number; count: number; items: { date: string; amount: number; description: string }[] }> = {};
  for (const e of expenses) {
    if (!groups[e.category]) groups[e.category] = { total: 0, count: 0, items: [] };
    groups[e.category].total = Math.round((groups[e.category].total + e.amount) * 100) / 100;
    groups[e.category].count += 1;
    groups[e.category].items.push({ date: e.date, amount: e.amount, description: e.description });
  }
  return JSON.stringify({ generated: getTodayString(), summary: groups }, null, 2);
}

export function buildFullBackupJSON(expenses: Expense[]): string {
  return JSON.stringify(
    {
      version: 1,
      exported: new Date().toISOString(),
      count: expenses.length,
      expenses: expenses.map(e => ({
        id: e.id,
        date: e.date,
        category: e.category,
        amount: e.amount,
        description: e.description,
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
      })),
    },
    null,
    2
  );
}

export function triggerDownload(content: string, filename: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function openPDFPrint(expenses: Expense[], title: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const rows = expenses
    .map(e => `<tr><td>${e.date}</td><td>${e.category}</td><td style="text-align:right">$${e.amount.toFixed(2)}</td><td>${e.description}</td></tr>`)
    .join('');
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(`<!DOCTYPE html><html><head><title>${title}</title>
<style>body{font-family:-apple-system,sans-serif;padding:32px;color:#1e293b;}h1{font-size:20px;margin-bottom:4px;}.meta{color:#64748b;font-size:13px;margin-bottom:20px;}table{width:100%;border-collapse:collapse;font-size:13px;}th{background:#f8fafc;text-align:left;padding:10px 12px;border-bottom:2px solid #e2e8f0;color:#475569;font-weight:600;}td{padding:8px 12px;border-bottom:1px solid #f1f5f9;}.footer{margin-top:16px;display:flex;justify-content:space-between;font-size:13px;color:#64748b;}.total{font-weight:700;font-size:15px;color:#1e293b;}@media print{body{padding:0;}@page{margin:20mm;}}</style>
</head><body>
<h1>${title}</h1><p class="meta">Generated ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })} · ${expenses.length} records</p>
<table><thead><tr><th>Date</th><th>Category</th><th>Amount</th><th>Description</th></tr></thead><tbody>${rows}</tbody></table>
<div class="footer"><span>ExpenseTracker AI</span><span class="total">Total: $${total.toFixed(2)}</span></div>
<script>window.onload=()=>window.print();</script>
</body></html>`);
  w.document.close();
}

export function calcNextRun(frequency: string): string {
  const now = new Date();
  let next: Date;
  if (frequency === 'daily') {
    next = new Date(now); next.setDate(next.getDate() + 1); next.setHours(9, 0, 0, 0);
  } else if (frequency === 'weekly') {
    next = new Date(now);
    const days = (8 - now.getDay()) % 7 || 7;
    next.setDate(next.getDate() + days); next.setHours(9, 0, 0, 0);
  } else {
    next = new Date(now.getFullYear(), now.getMonth() + 1, 1, 9, 0, 0, 0);
  }
  return next.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function generateShareId(): string {
  return Math.random().toString(36).slice(2, 8);
}
