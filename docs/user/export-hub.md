# How to use Export Hub

> Export Hub lets you download your expense data, send it to cloud apps, set up automatic backups, and share a read-only snapshot — all from one place.

Cross-reference: [Developer Reference](../dev/export-hub.md)

## What you'll need

- An account with at least one expense recorded (sample data is loaded automatically on first use)
- A modern browser (Chrome, Firefox, Safari, or Edge)
- For email exports: an email address
- For cloud integrations (Google Drive, Dropbox, etc.): an account with that service

## Getting started

Open the Dashboard and click the **Export Hub** button in the top-right corner. A panel slides in from the right. At the top of the panel you can see how many expense records are loaded and how many cloud services are connected. Use the tabs across the top to switch between the five sections.

![Screenshot: Export Hub button on dashboard](./screenshots/export-hub-step-01.png)
<!-- Screenshot placeholder: capture the Dashboard header with the indigo "Export Hub" button visible in the top-right -->

---

## Step-by-step guide

### Step 1 — Open Export Hub

Click the **Export Hub** button in the upper-right corner of the Dashboard. The panel opens instantly. Press **Escape** or click anywhere outside the panel to close it at any time.

![Screenshot: Export Hub drawer open on Templates tab](./screenshots/export-hub-step-02.png)
<!-- Screenshot placeholder: capture the full drawer open with the Templates tab active -->

---

### Step 2 — Download a pre-built report (Templates tab)

The **Templates** tab is open by default. Each card shows a ready-to-use export format:

| Template | What it includes | Format |
|----------|-----------------|--------|
| Tax Report | All expenses from the current calendar year, sorted by category | PDF (print dialog) |
| Monthly Summary | This month's transactions, newest first | CSV |
| Category Analysis | All expenses grouped and totalled by category | JSON |
| Full Backup | Every expense with all details and timestamps | JSON |

Click **Export** on any card. The record count and total spend shown on the card update automatically based on your data.

- For **PDF** templates a print-preview window opens. Use your browser's print dialog to save as PDF or print directly.
- For **CSV** and **JSON** templates a file downloads immediately to your default downloads folder.

![Screenshot: Templates tab with export buttons](./screenshots/export-hub-step-03.png)
<!-- Screenshot placeholder: capture the Templates tab showing at least two template cards with their Export buttons -->

---

### Step 3 — Connect a cloud service (Integrations tab)

Click the **Integrations** tab to see the available services: Google Sheets, Google Drive, Dropbox, OneDrive, Notion, and Email.

Click **Connect** next to any service. After a moment it will show a green **Live** indicator.

- **Email** — once connected, an input box appears. Type an address and click **Send** to email your current data as a CSV attachment.
- **Other services** — once connected, a "Sync now" button appears. Click it to push your data to that service.

To disconnect a service, click **Disconnect** on its card.

![Screenshot: Integrations tab with one service connected](./screenshots/export-hub-step-04.png)
<!-- Screenshot placeholder: capture the Integrations tab with at least one service showing the green "Live" badge and Disconnect button -->

---

### Step 4 — Set up automatic backups (Schedule tab)

Click the **Schedule** tab.

1. Toggle **Automatic Backups** on using the switch on the right.
2. Choose how often: **Daily**, **Weekly**, or **Monthly**.
3. Choose the file format: **CSV** or **JSON**.
4. Choose the destination from the dropdown (any connected service, or Email).
   - If you choose **Email**, type the delivery address in the field that appears.
   - If you choose a cloud service that is not yet connected, a reminder appears to connect it first in the Integrations tab.
5. Check the **Next scheduled run** box to confirm the timing.
6. Click **Save Schedule**.

The schedule is saved to your browser. A confirmation check mark appears briefly.

![Screenshot: Schedule tab with automatic backups enabled](./screenshots/export-hub-step-05.png)
<!-- Screenshot placeholder: capture the Schedule tab with the toggle enabled, a frequency selected, and the "Next scheduled run" info box visible -->

---

### Step 5 — View your export history (History tab)

Click the **History** tab to see a log of every export you have performed, including the template name, file format, record count, destination, and status.

- A green **Completed** badge means the file was downloaded or sent.
- An amber **Scheduled** badge means a recurring export has been saved.

To clear the log, click **Clear all** in the top-right of the tab.

![Screenshot: History tab with several completed exports](./screenshots/export-hub-step-06.png)
<!-- Screenshot placeholder: capture the History tab with at least two entries showing Completed badges -->

---

### Step 6 — Share a read-only link (Share tab)

Click the **Share** tab to generate a link that others can open to view your expense snapshot.

1. Choose how long the link should be valid: **24 hr**, **7 days**, **30 days**, or **Never**.
2. Click **Generate Share Link**.
3. Copy the link using the **Copy** button, or scan the QR code that appears.

A privacy notice reminds you of the expiry period. To revoke access before it expires, click **Regenerate link** (the old link stops working).

The **Snapshot Summary** section at the bottom shows the total record count and total spend that will be visible through the link.

![Screenshot: Share tab with a generated link and QR code](./screenshots/export-hub-step-07.png)
<!-- Screenshot placeholder: capture the Share tab after link generation, showing the link row, QR code, and privacy notice -->

---

## Common questions

**Q: Where does my exported file go?**
A: Files are saved to your browser's default downloads folder (usually `~/Downloads`). The filename includes the template name and today's date, for example `monthly-summary-2026-04-30.csv`.

**Q: Does Export Hub send my data to any server?**
A: No. All exports are generated entirely in your browser. Cloud integration connections are simulated in this version and no data leaves your device.

**Q: Can I export only some of my expenses?**
A: Not directly from Export Hub — the templates apply fixed filters (current year for Tax Report, current month for Monthly Summary). To export a custom subset, use the filters on the Expenses page first, then return to Export Hub.

**Q: The PDF looks different in my browser. Is that normal?**
A: Yes. PDF output depends on your browser's print engine and print settings. For the most consistent results, use Chrome or Edge and set the paper size to A4 or Letter in the print dialog.

**Q: My schedule is saved but nothing downloaded automatically. Why?**
A: Scheduled exports are a planned feature. Saving a schedule records your preference, but automatic delivery is not yet active.

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Export button is greyed out | The template filter returned 0 records (e.g. no expenses this month) | Add an expense for the relevant period, then try again. |
| PDF print window does not open | Browser blocked the pop-up | Allow pop-ups for this site in your browser settings, then click Export again. |
| "Connect" button spins indefinitely | Browser blocked the simulated connection | Refresh the page and try again. |
| History tab is empty | No exports have been performed in this browser | Run any export from the Templates or Integrations tab. |
| Share link shows "Never expires" after I set 7 days | You changed the expiry after generating the link | Click **Regenerate link** to create a new link with the correct expiry. |

---

## Related features

- [Dashboard](../../docs/user/) — where Export Hub is launched from
- Expenses page — filter your data before exporting for a custom subset
