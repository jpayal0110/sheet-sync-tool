# Google Sheets ETL with Google Apps Script

Automated ETL that syncs data from two tabs in **Sheet 1** into two tabs in **Sheet 2**, with date normalization, per-row sync timestamps, and time-based triggers.

- **Source:** Sheet 1 → `Tab 1`, `Tab 2`  
- **Destination:** Sheet 2 → `output1`, `output2`  
- **Range pulled:** `A3:L100000` (skips the top two rows)  
- **Frequency:** every 2 minutes (time-driven trigger)  
- **Data typing:** parse dates in columns **H** and **K**, format as `yyyy-mm-dd`  
- **Traceability:** append per-row **Last Synced At** timestamp (`America/Los_Angeles`)  
- **Reliability:** fail-fast error handling (missing tabs/IDs → throw; run marked failed; email alert if enabled)

---

## Why not `IMPORTRANGE()`?
`IMPORTRANGE()` is convenient but volatile at scale. Scripted sync removes cross-sheet formula overhead, improves refresh stability, and materially reduces spreadsheet load.

---

## Setup

1. Open **Sheet 2** in Google Sheets.
2. Go to `Extensions → Apps Script`.
3. Replace the default code with the script below.
4. In Apps Script, open **Project Settings** (gear icon) and set Time zone to `America/Los_Angeles` (or your choice).
5. Update `SOURCE_SPREADSHEET_ID` to the ID of **Sheet 1** (the long string between `/d/` and `/edit` in its URL).
6. Click **Run** once to authorize.

---

## Scheduling (every 2 minutes)
1. In Apps Script, open **Triggers** (clock icon).
2. Click **+ Add Trigger** and set:
   - Function: `syncTab1AndTab2ToOutputSheets`
   - Event source: **Time-driven**
   - Type: **Minutes timer** → **Every 2 minutes**
3. In trigger **Advanced settings**, enable **email notifications on failure**.

---

## Workflow

```mermaid
flowchart LR
  subgraph S1["Sheet 1 (Source)"]
    T1["Tab 1<br/>A3:L100000"]
    T2["Tab 2<br/>A3:L100000"]
  end

  subgraph Script["Apps Script (in Sheet 2)"]
    F["Function: syncTab1AndTab2ToOutputSheets"]
    Tr["Trigger: every 2 minutes"]
    P["Processing:<br/>• Parse dates H & K<br/>• Append 'Last Synced At'<br/>• TZ: America/Los_Angeles"]
    E["Errors:<br/>• Missing tabs/ID → throw<br/>• Failed run → email alert"]
  end

  subgraph S2["Sheet 2 (Destination)"]
    O1["output1"]
    O2["output2"]
  end

  T1 --> Script
  T2 --> Script
  Script --> O1
  Script --> O2
```

---

## Troubleshooting

- **Cannot find document with id**: fix `SOURCE_SPREADSHEET_ID`.
- **Tab not found**: create/rename tabs exactly: Sheet 1 → `Tab 1`, `Tab 2`; Sheet 2 → `output1`, `output2`.
- **Wrong timestamps**: change `TIMEZONE` or project time zone in **Project Settings**.
- **No failure emails**: enable notifications in the trigger’s advanced settings.
- **Large blank writes**: fixed range writes full rectangle; blanks are expected if your source has fewer rows.

---
