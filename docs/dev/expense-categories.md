# Expense Categories — Developer Reference

> A fixed, centrally-defined taxonomy of six spending categories that drives type safety, visual theming, filtering, charting, and export grouping throughout the app.

Cross-reference: [User Guide](../user/expense-categories.md)

## Overview

Categories are a closed enum — `'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other'` — defined once in `types/expense.ts` and mirrored in the `CATEGORIES` array and `CATEGORY_CONFIG` map in `constants/categories.ts`. This single-source design means adding or renaming a category requires changes in exactly two files: the type union and the config map. All consumers (form, filter, badge, chart, export) derive their lists from these constants rather than maintaining their own.

## Architecture

```
types/expense.ts          — Category type union (authoritative definition)
constants/categories.ts   — CATEGORIES array + CATEGORY_CONFIG styling/charting map
        ↓
components/expenses/ExpenseForm.tsx      — category picker (grid of buttons)
components/expenses/ExpenseFilters.tsx   — category dropdown filter
components/expenses/ExpenseItem.tsx      — Badge per list item
components/ui/Badge.tsx                  — coloured pill renderer
components/dashboard/CategoryBreakdown.tsx — donut chart + legend
lib/utils.ts             — calcCategoryTotals() aggregation helper
lib/cloudExportUtils.ts  — category-aware JSON grouping in buildCategoryAnalysisJSON()
```

## API / Interface

### `CATEGORIES: Category[]`

Ordered array of all valid category values. Iteration order matches the UI picker grid left-to-right, top-to-bottom.

```ts
['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other']
```

Use this wherever you need to enumerate categories (dropdowns, grids, loops). Do not hard-code the list in components.

---

### `CATEGORY_CONFIG: Record<Category, CategoryStyle>`

Look up visual and chart tokens for a given category.

```ts
interface CategoryStyle {
  bg: string;         // Tailwind background class, e.g. 'bg-orange-100'
  text: string;       // Tailwind text class, e.g. 'text-orange-700'
  border: string;     // Tailwind border class, e.g. 'border-orange-200'
  dot: string;        // Tailwind background class for dot indicators
  chartColor: string; // Hex colour for Recharts cells, e.g. '#f97316'
  icon: string;       // Emoji, e.g. '🍔'
}
```

**Throws / Errors** — TypeScript enforces that the key is a `Category` value; passing an arbitrary string requires a cast and will produce a runtime `undefined` if the key is not present.

---

### `<Badge category onClose? showIcon? size? />`

Renders a colour-coded pill using `CATEGORY_CONFIG`.

**Props**

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `category` | `Category` | Yes | — | The category to display. |
| `showIcon` | `boolean` | No | `true` | Whether to prefix the emoji icon. |
| `size` | `'sm' \| 'md'` | No | `'md'` | `'sm'` reduces padding and font size. |

**Returns** — a `<span>` with Tailwind classes derived from `CATEGORY_CONFIG[category]`.

---

### `calcCategoryTotals(expenses: Expense[]): Record<Category, number>`

Aggregates expense amounts by category. Every category key is always present in the result, even if its total is `0`.

**Parameters**

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `expenses` | `Expense[]` | Yes | The expense records to aggregate. |

**Returns** — `Record<Category, number>` with amounts summed per category (not rounded).

---

### `<CategoryBreakdown expenses />`

Renders a Recharts donut `PieChart` with a legend. Only categories with a total `> 0` appear. The legend is capped at the top 5 categories by spend.

**Props**

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `expenses` | `Expense[]` | Yes | Unfiltered expense list to chart. |

---

### `<ExpenseFiltersBar filters onChange onReset totalCount filteredCount />`

The category filter is a `<select>` populated from `CATEGORIES`. The "All" sentinel value (`Category | 'All'`) is prepended and handled by `AppContext`'s filter logic.

---

### `buildCategoryAnalysisJSON(expenses: Expense[]): string`

Groups expenses by `category` into a nested object. See the [Export Hub dev doc](export-hub.md) for the full output shape.

## Configuration

No environment variables. The category list is compile-time constant. To add a category:

1. Extend the `Category` union in `types/expense.ts`.
2. Add an entry to `CATEGORY_CONFIG` in `constants/categories.ts`.
3. TypeScript's exhaustive checking will surface any consumers that need updating.

## Data Shapes

```ts
// types/expense.ts
export type Category =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other';

// constants/categories.ts
export const CATEGORY_CONFIG: Record<
  Category,
  { bg: string; text: string; border: string; dot: string; chartColor: string; icon: string }
>;
```

Category colours at a glance:

| Category | Chart hex | Tailwind accent |
|----------|-----------|-----------------|
| Food | `#f97316` | orange |
| Transportation | `#0ea5e9` | sky |
| Entertainment | `#8b5cf6` | violet |
| Shopping | `#ec4899` | pink |
| Bills | `#ef4444` | red |
| Other | `#94a3b8` | slate |

## Integration Points

| Consumer | How it uses categories |
|----------|----------------------|
| `ExpenseForm` | Renders a 3×2 button grid; default selection is `'Food'`. |
| `ExpenseFiltersBar` | `<select>` with `CATEGORIES` options plus an `'All'` sentinel. |
| `AppContext.filteredExpenses` | Filters `expenses` where `e.category === filters.category` when not `'All'`. |
| `ExpenseItem` + `Badge` | Renders a colour-coded pill on each row. |
| `CategoryBreakdown` | Calls `calcCategoryTotals` then maps `CATEGORY_CONFIG.chartColor` into Recharts `<Cell>` fills. |
| `buildCategoryAnalysisJSON` | Groups all expenses into a keyed object; key order follows insertion. |
| `AppContext.makeSampleData` | Seeds 6 sample expenses across all categories to populate a fresh account. |

## Error Handling

| Scenario | Behaviour |
|----------|-----------|
| Unknown category value in stored JSON | TypeScript does not guard runtime localStorage reads; an unrecognised string will render an unstyled `<Badge>` with `undefined` Tailwind classes. |
| `calcCategoryTotals` receives an empty array | Returns all six categories with `0` totals — safe for all callers. |
| `CategoryBreakdown` receives only zero-total expenses | Renders an empty-state message ("No data yet") rather than an empty chart. |

## Testing

No test files exist. Highest-value targets:

- **Unit**: `calcCategoryTotals` — pure function, easy to assert.
- **Unit**: `buildCategoryAnalysisJSON` — verify grouping, totals, and JSON shape.
- **Component**: `Badge` — snapshot or accessibility test per category.
- **Component**: `CategoryBreakdown` — verify empty-state render and that only non-zero categories appear.

## Known Limitations & Edge Cases

- **Fixed taxonomy.** Users cannot add, rename, or delete categories. All six are always present in the type and config map.
- **`Other` is a catch-all.** There is no validation preventing misuse of `Other` for any expense type.
- **Legend cap.** `CategoryBreakdown` shows at most the top 5 categories in the legend; the 6th still appears in the donut but has no label.
- **Runtime safety gap.** If a `Category` value stored in `localStorage` is later removed from the type union (e.g. during a rename), existing records will silently carry the old string. There is no migration path today.
- **No category ordering guarantee in `buildCategoryAnalysisJSON`.** Output key order depends on insertion order, which varies by expense dataset.

## Changelog

| Version | Change |
|---------|--------|
| Initial commit | Six categories defined; `CATEGORY_CONFIG` with Tailwind tokens and chart colours; `Badge`, `calcCategoryTotals`, `CategoryBreakdown`. |
