import { Expense, Category } from '@/types/expense';

export function filterExpensesForExport(
  expenses: Expense[],
  dateFrom: string,
  dateTo: string,
  categories: Category[]
): Expense[] {
  return expenses
    .filter(e => {
      if (dateFrom && e.date < dateFrom) return false;
      if (dateTo && e.date > dateTo) return false;
      if (categories.length > 0 && !categories.includes(e.category)) return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function buildCSV(expenses: Expense[]): string {
  const header = 'Date,Category,Amount,Description';
  const rows = expenses.map(
    e =>
      `${e.date},${e.category},${e.amount.toFixed(2)},"${e.description.replace(/"/g, '""')}"`
  );
  return [header, ...rows].join('\n');
}

export function buildJSON(expenses: Expense[]): string {
  return JSON.stringify(
    expenses.map(e => ({
      date: e.date,
      category: e.category,
      amount: e.amount,
      description: e.description,
    })),
    null,
    2
  );
}

export function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportAsPDF(expenses: Expense[], title: string): void {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const rows = expenses
    .map(
      e => `<tr>
        <td>${e.date}</td>
        <td>${e.category}</td>
        <td style="text-align:right">$${e.amount.toFixed(2)}</td>
        <td>${e.description}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 32px; color: #1e293b; }
    h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; }
    .meta { font-size: 13px; color: #64748b; margin-bottom: 24px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead th { background: #f8fafc; font-weight: 600; text-align: left; padding: 10px 14px; border-bottom: 2px solid #e2e8f0; color: #475569; }
    tbody td { padding: 9px 14px; border-bottom: 1px solid #f1f5f9; }
    tbody tr:hover { background: #f8fafc; }
    .footer { margin-top: 20px; display: flex; justify-content: space-between; font-size: 13px; color: #64748b; }
    .total { font-weight: 700; font-size: 15px; color: #1e293b; }
    @media print { @page { margin: 20mm; } body { padding: 0; } }
  </style>
</head>
<body>
  <h1>Expense Report</h1>
  <p class="meta">
    Exported ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}
    &nbsp;·&nbsp; ${expenses.length} record${expenses.length !== 1 ? 's' : ''}
  </p>
  <table>
    <thead>
      <tr><th>Date</th><th>Category</th><th>Amount</th><th>Description</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <span>${title}</span>
    <span class="total">Total: $${total.toFixed(2)}</span>
  </div>
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(html);
  w.document.close();
}
