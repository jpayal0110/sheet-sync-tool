function syncTab1AndTab2ToOutputSheets() {
  const SOURCE_SPREADSHEET_ID = 'REPLACE_ME_WITH_SHEET1_ID';
  const START_ROW = 3; //Specify the row & col to start pulling
  const NUM_ROWS = 99998; // rows 3..100000
  const NUM_COLS = 12;    // columns A..L
  const TIMEZONE = 'America/Los_Angeles';

  const tabMappings = [
    { sourceTab: 'Tab 1', destinationTab: 'output1' },
    { sourceTab: 'Tab 2', destinationTab: 'output2' }
  ];

  const sourceSpreadsheet = SpreadsheetApp.openById(SOURCE_SPREADSHEET_ID);
  const destinationSpreadsheet = SpreadsheetApp.getActiveSpreadsheet();

  const now = new Date();
  const formattedTimestamp = Utilities.formatDate(now, TIMEZONE, 'yyyy-MM-dd HH:mm:ss');

  tabMappings.forEach(mapping => {
    const sourceSheet = sourceSpreadsheet.getSheetByName(mapping.sourceTab);
    const destinationSheet = destinationSpreadsheet.getSheetByName(mapping.destinationTab);

    if (!sourceSheet) {
      throw new Error(`'${mapping.sourceTab}' not found in Sheet 1. Check tab names.`);
    }
    if (!destinationSheet) {
      throw new Error(`'${mapping.destinationTab}' not found in Sheet 2. Check tab names.`);
    }

    // Pull fixed range A3:L100000 from the source tab
    const range = sourceSheet.getRange(START_ROW, 1, NUM_ROWS, NUM_COLS);
    const rawData = range.getValues();

    // Normalize date columns H (8) and K (11)
    const processedData = rawData.map(row => {
      const r = [...row];
      [7, 10].forEach(idx => {
        const v = r[idx];
        if (v instanceof Date) return;
        if (typeof v === 'string' || typeof v === 'number') {
          const d = new Date(v);
          if (!isNaN(d.getTime())) r[idx] = d;
        }
      });
      return r;
    });

    // Append per-row timestamp; first row becomes header for the new column
    const dataWithTimestamp = processedData.map((row, i) =>
      i === 0 ? [...row, 'Last Synced At'] : [...row, formattedTimestamp]
    );

    // Write to destination
    destinationSheet.clearContents();
    destinationSheet
      .getRange(1, 1, dataWithTimestamp.length, dataWithTimestamp[0].length)
      .setValues(dataWithTimestamp);

    // Format H and K as date in the destination (skip header row)
    if (dataWithTimestamp.length > 1) {
      destinationSheet.getRange(2, 8, dataWithTimestamp.length - 1, 1).setNumberFormat('yyyy-mm-dd'); // H
      destinationSheet.getRange(2, 11, dataWithTimestamp.length - 1, 1).setNumberFormat('yyyy-mm-dd'); // K
    }

    Logger.log(`Synced '${mapping.sourceTab}' → '${mapping.destinationTab}'.`);
  });
}
