# How to use Expense Categories

> Categories let you label every expense so you can see at a glance where your money goes, filter your list by type, and get a breakdown chart on your dashboard.

Cross-reference: [Developer Reference](../dev/expense-categories.md)

## What you'll need

- The expense tracker open in your browser (no account or sign-in required)
- At least one expense added (sample data is loaded automatically on first use)

## Getting started

Every expense must belong to exactly one of six categories: **Food**, **Transportation**, **Entertainment**, **Shopping**, **Bills**, or **Other**. You pick the category when you add or edit an expense. The app then uses it everywhere — colour-coded badges on each row, a spending chart on the dashboard, and export groupings.

---

## Step-by-step guide

### Step 1 — Pick a category when adding an expense

Click **Add Expense** in the navigation bar to open the expense form. In the **Category** section you will see six buttons arranged in a grid, one per category, each with an icon and a colour.

Click the button that best matches your expense. The selected button highlights in that category's colour to confirm your choice. **Food** is pre-selected by default.

![Screenshot: Expense form with the category grid visible](./screenshots/expense-categories-step-01.png)
<!-- Screenshot placeholder: capture the Add Expense modal open, showing the 3×2 category button grid with one category highlighted -->

---

### Step 2 — Read the category badge on each expense row

After saving, your expense appears in the list with a small coloured badge showing the category name and icon. You can see all your category badges at a glance without opening each expense.

| Badge colour | Category |
|-------------|----------|
| Orange | Food 🍔 |
| Sky blue | Transportation 🚗 |
| Violet | Entertainment 🎬 |
| Pink | Shopping 🛍️ |
| Red | Bills 📄 |
| Slate grey | Other 📦 |

![Screenshot: Expense list with category badges visible on each row](./screenshots/expense-categories-step-02.png)
<!-- Screenshot placeholder: capture the Expenses page list showing several rows with different coloured category badges -->

---

### Step 3 — Filter the list by category

On the **Expenses** page, use the **All categories** dropdown in the filter bar to show only one type of expense. For example, select **Food** to see just your grocery and restaurant entries.

The count at the bottom of the filter bar updates to show how many expenses match. To go back to all categories, set the dropdown back to **All categories** or click **Clear filters**.

![Screenshot: Category filter dropdown open on the Expenses page](./screenshots/expense-categories-step-03.png)
<!-- Screenshot placeholder: capture the Expenses page with the category dropdown open showing all six options -->

---

### Step 4 — View your spending breakdown by category

Go to the **Dashboard**. The **By Category** panel on the right shows a donut chart with each slice coloured by category. Hover over any slice to see the exact amount spent in that category.

Below the chart, a ranked list shows your top categories by total spend, with the amount and percentage of your overall spending.

![Screenshot: Dashboard Category Breakdown panel with donut chart](./screenshots/expense-categories-step-04.png)
<!-- Screenshot placeholder: capture the Dashboard "By Category" widget showing the donut chart with the legend list below/beside it -->

---

### Step 5 — Change a category on an existing expense

In the **Expenses** list, hover over any row and click the **pencil icon** that appears on the right. The edit form opens with the current category already selected. Click a different category button and then click **Save Changes**.

![Screenshot: Expense item row with pencil edit icon visible on hover](./screenshots/expense-categories-step-05.png)
<!-- Screenshot placeholder: capture an expense row in the hover state with the pencil icon visible -->

---

### Step 6 — Export by category

In **Export Hub** (the button in the top-right of the Dashboard), go to the **Templates** tab and click **Export** on the **Category Analysis** template. This downloads a JSON file with your expenses grouped and totalled by category — useful for sharing with an accountant or importing into a spreadsheet.

![Screenshot: Export Hub Templates tab with Category Analysis card](./screenshots/expense-categories-step-06.png)
<!-- Screenshot placeholder: capture the Export Hub drawer open on the Templates tab with the "Category Analysis" card visible -->

---

## Common questions

**Q: Can I create my own custom categories?**
A: Not currently. The six categories (Food, Transportation, Entertainment, Shopping, Bills, Other) are fixed. Use **Other** for anything that doesn't fit.

**Q: Can an expense belong to more than one category?**
A: No, each expense has exactly one category. If spending spans multiple categories (e.g. a supermarket trip with groceries and household goods), choose the category that best fits the primary purchase, or split it into two separate expenses.

**Q: Why does the dashboard chart only show some categories?**
A: The chart only shows categories that have at least one expense with an amount greater than zero. Categories with no spending are hidden to keep the chart clean.

**Q: The legend only shows 5 categories but I have all 6. Where's the sixth?**
A: All six categories appear in the donut chart. The legend beneath it is capped at the top 5 by spend amount. Hover over the unlabelled slice in the chart to see its name and total.

**Q: Does changing a category affect my export history?**
A: No. Existing exports in the History tab keep the record count and metadata from when they were created. Re-exporting after changing a category will reflect the updated data.

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Category chart shows "No data yet" | No expenses have been added yet | Add at least one expense from the dashboard or Expenses page. |
| Category filter shows 0 results | No expenses match the selected category | Check that you have expenses in that category, or switch back to "All categories". |
| Newly added expense doesn't appear in the chart | Dashboard data loads from all expenses, not the filter | The chart always shows all-time totals; the filter only affects the Expenses list. |
| Category Analysis export is empty | All expenses were filtered out before the export — this template uses no filter | Ensure you have at least one expense recorded. |

---

## Related features

- [Export Hub](export-hub.md) — export your category data as CSV, JSON, or PDF
