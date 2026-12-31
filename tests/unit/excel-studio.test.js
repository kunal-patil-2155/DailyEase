import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
  parseCsv,
  serializeCsv,
  loadXlsx,
  protectCsvFormulaRows,
  extractSheetRows,
  buildWorkbookCsvZipEntries,
  inspectWorksheetQuality,
  inspectWorkbookMetadata,
} from '../../src/lib/calculators/excel-studio.js';
import { verifyOfficePackage, validateDocumentFile } from '../../src/lib/calculators/document-studio.js';
import { createStoredZip } from '../../src/lib/calculators/pdf-utils.js';

test('Excel Studio: parseCsv & serializeCsv handle quotes, commas, newlines, and Marathi', () => {
  const csv = 'Name,Amount,Notes\r\nAmit,1500,"Line 1\nLine 2, ""quoted"""\r\nमराठी,2000,';
  const rows = parseCsv(csv);
  assert.equal(rows.length, 3);
  assert.equal(rows[1][2], 'Line 1\nLine 2, "quoted"');
  assert.equal(rows[2][0], 'मराठी');
  assert.equal(rows[2][2], '');

  const out = serializeCsv(rows);
  assert.deepEqual(parseCsv(out), rows);
  assert.equal(validateDocumentFile({ name: 'data.tsv', type: 'text/tab-separated-values', size: 32 }, ['csv']).ok, true);
});

test('Excel Studio: SheetJS generates valid multi-sheet XLSX verified by verifyOfficePackage', async () => {
  const XLSX = await loadXlsx();
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Item', 'Price'], ['Pen', 10]]), 'Sales');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['City', 'Note'], ['पुणे', 'OK']]), 'Notes');
  const bytes = new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }));

  assert.equal(await verifyOfficePackage(bytes, 'xlsx'), true);
  assert.equal(await verifyOfficePackage(bytes, 'docx'), false);

  const readBack = XLSX.read(bytes, { type: 'array' });
  assert.deepEqual(readBack.SheetNames, ['Sales', 'Notes']);
});

test('Excel Studio E-1A: formula-injection protection preserves negative numbers and escapes leading whitespace/control triggers', () => {
  const input = [
    ['-123.45', -99.5, '-1,200.00', '  =SUM(A1)', '\t+CMD', ' -@hack', '-cmd'],
  ];
  const { rows, protectedCount } = protectCsvFormulaRows(input, true);
  assert.equal(rows[0][0], '-123.45');
  assert.equal(rows[0][1], -99.5);
  assert.equal(rows[0][2], '-1,200.00');
  assert.equal(rows[0][3], "'  =SUM(A1)");
  assert.equal(rows[0][4], "'\t+CMD");
  assert.equal(rows[0][5], "' -@hack");
  assert.equal(rows[0][6], "'-cmd");
  assert.equal(protectedCount, 4);
});

test('Excel Studio E-1B: inspects merged cells, hidden rows/cols/sheets, dates, currency, hyperlinks, comments, and builds safe ZIP', async () => {
  const XLSX = await loadXlsx();
  const wb = XLSX.utils.book_new();
  wb.Props = { Title: 'Q4 Ledger', Author: 'Kunal', Application: 'DailyEase Test' };

  const ws = XLSX.utils.aoa_to_sheet([
    ['Date', 'Amount', 'HiddenCol', 'Link'],
    [new Date(Date.UTC(2026, 0, 15)), 1250.5, 'secret', 'Docs'],
    ['HiddenRowVal', -45.25, 'h2', ''],
  ]);
  ws['A2'].z = 'yyyy-mm-dd';
  ws['B2'].z = '$#,##0.00';
  ws['B3'] = { t: 'n', v: -45.25, f: 'B2-1295.75' };
  ws['D2'].l = { Target: 'https://example.com' };
  ws['A2'].c = [{ a: 'QA', t: 'Check date' }];
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
  ws['!rows'] = [{}, {}, { hidden: true }];
  ws['!cols'] = [{}, {}, { hidden: true }, {}];

  XLSX.utils.book_append_sheet(wb, ws, '..Report 2026');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Hidden']]), 'HiddenSheet');
  wb.Workbook = { Sheets: [{ name: '..Report 2026', Hidden: 0 }, { name: 'HiddenSheet', Hidden: 1 }] };

  const bytes = new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }));
  const readBack = XLSX.read(bytes, { type: 'array', cellStyles: true });
  const sheet = readBack.Sheets[readBack.SheetNames[0]];

  const wbMeta = inspectWorkbookMetadata(readBack);
  assert.equal(wbMeta.title, 'Q4 Ledger');
  assert.equal(wbMeta.hiddenSheets.length, 1);
  assert.equal(wbMeta.hiddenSheets[0].name, 'HiddenSheet');

  const q = inspectWorksheetQuality(XLSX, sheet);
  assert.equal(q.mergedCount, 1);
  assert.deepEqual(q.mergedRanges, ['A1:B1']);
  assert.equal(q.hiddenRowCount, 1);
  assert.deepEqual(q.hiddenRows, [3]);
  assert.equal(q.hiddenColCount, 1);
  assert.deepEqual(q.hiddenCols, ['C']);
  assert.equal(q.hyperlinkCount, 1);
  assert.equal(q.commentCount, 1);
  assert.equal(q.formulaCount, 1);

  const formattedOut = extractSheetRows(XLSX, sheet, { formatted: true, excludeHidden: true });
  assert.equal(formattedOut.excludedRowCount, 1);
  assert.equal(formattedOut.excludedColCount, 1);
  assert.equal(formattedOut.rows.length, 2);
  assert.equal(formattedOut.rows[0].length, 3);
  assert.ok(String(formattedOut.rows[1][1]).includes('$'));

  const packed = buildWorkbookCsvZipEntries(XLSX, readBack, { formatted: true, excludeHidden: true, protectFormulas: true });
  assert.equal(packed.sheetCount, 2);
  assert.ok(!packed.entries[0].name.includes('..'));
  assert.ok(!packed.entries[0].name.includes('/'));

  const zipBytes = createStoredZip(packed.entries);
  const loadedZip = await JSZip.loadAsync(zipBytes);
  assert.equal(Object.keys(loadedZip.files).length, 2);
});
