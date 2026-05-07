# Expense Tracker AI

A personal expense tracking web app built with Next.js 16 and React 19. Track spending, visualize trends, and export your data — all stored locally in the browser.

## Features

- **Dashboard** — monthly spending bar chart, category breakdown, summary cards, and recent transactions
- **Expense management** — add, edit, and delete expenses with category, date, amount, and description
- **Filtering & sorting** — search by keyword, filter by category or date range, sort by date/amount/category
- **Cloud Export Hub** — export to CSV, JSON, or printable PDF using pre-built templates (Tax Report, Monthly Summary, Category Analysis, Full Backup); cloud integrations for Google Sheets, Drive, Dropbox, OneDrive, Notion, and Email
- **Scheduled exports** — configure daily/weekly/monthly auto-exports
- **No backend required** — all data persists in `localStorage`; sample data is seeded on first load

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4 |
| Charts | Recharts |
| Icons | Lucide React |
| Language | TypeScript 5 |

## Project Structure

```
expense-tracker-ai/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Dashboard
│   └── expenses/page.tsx   # Expenses list
├── components/
│   ├── cloud-export/       # Export Hub drawer
│   ├── dashboard/          # Chart, category breakdown, summary cards
│   ├── expenses/           # Expense list, form, filters, item
│   ├── layout/             # Navbar, add expense modal
│   └── ui/                 # Badge, Modal, ConfirmDialog
├── context/
│   └── AppContext.tsx       # Global state (expenses, filters, modal)
├── lib/
│   ├── cloudExportUtils.ts  # Export builders (CSV/JSON/PDF), templates, cloud integrations
│   └── utils.ts             # Date helpers, currency formatting, ID generation
├── types/
│   └── expense.ts           # Expense, Category, ExpenseFilters types
└── constants/
    └── categories.ts        # Category list
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app seeds sample expenses across the past three months on first load.

```bash
npm run build   # production build
npm run start   # serve production build
```

## Data Model

```ts
interface Expense {
  id: string;
  amount: number;
  category: 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';
  description: string;
  date: string;        // YYYY-MM-DD
  createdAt: string;   // ISO timestamp
  updatedAt: string;
}
```

Data is stored under the `expense-tracker-v1` key in `localStorage`. Clearing site data resets the app to sample data.

## Active Development

This repo uses Git worktrees for parallel feature development:

| Worktree | Branch | Feature |
|---|---|---|
| `expense-tracker-ai` | `feature-data-export-v3` | Cloud Export Hub (current) |
| `expense-tracker-export` | `feature/data-export` | Data export system (CSV, PDF, JSON) |
| `expense-tracker-analytics` | `feature/analytics-dashboard` | Analytics dashboard (charts, insights, trends) |
