# Export Hub — Developer Reference

> A client-side slide-over drawer that lets users export expense data as CSV, JSON, or PDF; connect simulated cloud integrations; schedule recurring exports; browse export history; and generate shareable snapshot links.

Cross-reference: [User Guide](../user/export-hub.md)

## Overview

The Export Hub consolidates all data-export concerns into a single drawer component so the rest of the app stays export-agnostic. All processing happens in the browser — there is no server endpoint. Persistence is handled via `localStorage` (key `cloud-export-hub`). Cloud integration auth, email delivery, scheduled execution, and share-link hosting are all currently simulated with timeouts; see [Known Limitations](#known-limitations--edge-cases).

## Architecture

```
app/page.tsx (Dashboard)
  └── CloudExportDrawer            # slide-over drawer UI
        └── lib/cloudExportUtils   # pure build/format/download helpers
              └── types/expense    # Expense type
```

`CloudExportDrawer` is a `'use client'` React component. It receives the full `expenses` array from `AppContext` (loaded from `localStorage` key `expense-tracker-v1`). Export templates filter and sort that array client-side before serialising it.

## API / Interface

### `<CloudExportDrawer isOpen onClose expenses />`

Renders the drawer and its backdrop. Mount it once at the page level; toggle `isOpen` to show/hide.

**Props**

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `isOpen` | `boolean` | Yes | When `true` the drawer slides in from the right and the backdrop appears. |
| `onClose` | `() => void` | Yes | Called when the user clicks the backdrop, the × button, or presses Escape. |
| `expenses` | `Expense[]` | Yes | The full unfiltered expense list to export. Templates apply their own filters internally. |

**Side effects** — reads and writes `localStorage['cloud-export-hub']`. While open, sets `document.body.style.overflow = 'hidden'` and registers a `keydown` listener for Escape; both are cleaned up on close.

---

### `buildCSV(expenses: Expense[]): string`

Returns a CSV string with a header row (`Date,Category,Amount,Description`). Double-quotes in `description` are escaped.

---

### `buildCategoryAnalysisJSON(expenses: Expense[]): string`

Returns a pretty-printed JSON string with shape:

```ts
{
  generated: string;          // YYYY-MM-DD
  summary: {
    [category: string]: {
      total: number;          // rounded to 2 decimal places
      count: number;
      items: { date: string; amount: number; description: string }[];
    }
  }
}
```

---

### `buildFullBackupJSON(expenses: Expense[]): string`

Returns a pretty-printed JSON string with shape:

```ts
{
  version: 1;
  exported: string;           // ISO 8601
  count: number;
  expenses: Expense[];        // all fields including id, createdAt, updatedAt
}
```

---

### `triggerDownload(content: string, filename: string, mime: string): void`

Creates an object URL from `content`, clicks a synthetic `<a>` element to trigger a browser download, then revokes the URL. Suitable for text payloads only.

---

### `openPDFPrint(expenses: Expense[], title: string): void`

Opens a new browser window with an inline-styled HTML table and immediately calls `window.print()`. Returns without effect if the browser blocks the popup.

---

### `calcNextRun(frequency: 'daily' | 'weekly' | 'monthly'): string`

Returns a human-readable string for the next scheduled run time (always 09:00 local time). `weekly` targets the next Monday.

---

### `generateShareId(): string`

Returns a 6-character alphanumeric random string used as the share-link path segment. Not cryptographically secure.

## Configuration

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| `localStorage['cloud-export-hub']` | JSON object | `{}` | Persists `connected` (string[]), `history` (ExportHistoryEntry[]), `schedule` (ScheduleConfig), `emailInput` (string). |
| `localStorage['expense-tracker-v1']` | JSON array | Sample data | Source expense records read by `AppContext` and passed as `expenses` prop. |

## Data Shapes

```ts
// types/expense.ts
interface Expense {
  id: string;
  amount: number;
  category: 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';
  description: string;
  date: string;       // YYYY-MM-DD
  createdAt: string;  // ISO 8601
  updatedAt: string;  // ISO 8601
}

// lib/cloudExportUtils.ts
interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  format: 'csv' | 'json' | 'pdf';
  badge: string;                          // Tailwind class string for the format badge
  filter: (expenses: Expense[]) => Expense[];
}

interface CloudIntegration {
  id: string;
  name: string;
  icon: string;
  description: string;
  authType: 'oauth' | 'email' | 'token';
}

interface ExportHistoryEntry {
  id: string;
  timestamp: string;   // ISO 8601
  templateName: string;
  format: 'csv' | 'json' | 'pdf';
  recordCount: number;
  status: 'completed' | 'scheduled';
  destination: string; // e.g. 'Local Download', 'Email → user@example.com'
}

interface ScheduleConfig {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  format: 'csv' | 'json';
  destination: string; // integration id or 'email'
  email: string;
}
```

## Integration Points

- **`app/page.tsx`** — the only mount point. Passes `expenses` from `useApp()` and owns the `drawerOpen` boolean.
- **`context/AppContext.tsx`** — provides the `expenses` array via `useApp()`. The drawer does not mutate app state.
- **`lib/utils.ts`** — supplies `formatCurrency`, `generateId`, and `getTodayString` used inside the drawer and utils.

## Error Handling

| Scenario | Behaviour |
|----------|-----------|
| `localStorage` read fails on hydration | Caught silently; drawer starts with empty state. |
| `openPDFPrint` popup blocked | Early return; no error surfaced to the user. |
| Export triggered with 0 matching records | Export button is disabled (`disabled={filtered.length === 0}`). |
| Clipboard write fails on copy | Caught silently; `copied` state still toggles. |
| Schedule destination integration not connected | Warning shown inline; save is not blocked. |

## Testing

No test files exist for this feature yet. Unit tests for the pure utility functions in `lib/cloudExportUtils.ts` (`buildCSV`, `buildCategoryAnalysisJSON`, `buildFullBackupJSON`, `calcNextRun`) would give the highest value with least mocking. Integration tests for the drawer itself require a DOM environment (e.g. jsdom + React Testing Library) and would need to mock `localStorage` and `URL.createObjectURL`.

## Known Limitations & Edge Cases

- **Cloud integrations are simulated.** `handleConnect` waits 1.5 s then marks the service as connected. No real OAuth flow, token exchange, or API call occurs.
- **Email sending is simulated.** `handleSendEmail` waits 1.5 s then records a completed history entry. No email is dispatched.
- **Scheduled exports do not execute.** `handleSaveSchedule` persists the config and writes a history entry with `status: 'scheduled'`, but there is no background job or service worker to run the export.
- **Share links are not hosted.** `generateShareId` produces a random path segment appended to a hardcoded domain (`exptrack.app`). The URL is not resolvable.
- **QR code is decorative.** The `QRCode` component renders a deterministic but non-standard SVG pattern. It cannot be decoded by a real QR scanner.
- **History cap at 50 entries.** Older entries are silently dropped with `.slice(0, 50)`.
- **PDF format is browser-dependent.** `openPDFPrint` relies on `window.print()` in a new tab; output quality varies by browser and print settings.
- **Tax Report uses the current calendar year.** Expenses from previous years are excluded even if present in the dataset.

## Changelog

| Version | Change |
|---------|--------|
| v3 (current) | Replaced modal with slide-over drawer; added Integrations, Schedule, History, and Share tabs; added QR code and share-link UI. |
| v2 | Advanced export modal with CSV, JSON, and PDF support. |
| v1 | Single CSV export button on the dashboard. |
