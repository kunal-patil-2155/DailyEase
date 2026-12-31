import test from 'node:test';
import assert from 'node:assert/strict';
import { TRUST_STATUS, createTrustReport } from '../../src/lib/calculators/trust-report.js';
import { detectCsvDelimiter, parseCsv, inspectWorksheetQuality, loadXlsx } from '../../src/lib/calculators/excel-studio.js';

test('Trust Report: enforces valid statuses and stores source/output metrics', () => {
  const r = createTrustReport({
    status: TRUST_STATUS.PARTIALLY_VERIFIED,
    summary: 'Converted 4 slides.',
    sourceMetrics: [{ label: 'Slides', value: 4 }],
    outputMetrics: [{ label: 'PDF Pages', value: 4 }],
    limitations: ['Animations omitted'],
  });
  assert.equal(r.status, 'Partially Verified');
  assert.equal(r.sourceMetrics[0].value, 4);

  const fallback = createTrustReport({ status: 'UnknownStatus' });
  assert.equal(fallback.status, 'Not Verified');
});

test('Excel & CSV Phase 1: detects semicolon/tab delimiters and inspects worksheet quality', async () => {
  assert.equal(detectCsvDelimiter('A;B;C\n1;2;3'), ';');
  assert.equal(detectCsvDelimiter('A\tB\tC\n1\t2\t3'), '\t');
  assert.deepEqual(parseCsv('A;B\n1;"x;y"', ';'), [['A', 'B'], ['1', 'x;y']]);

  const XLSX = await loadXlsx();
  const ws = XLSX.utils.aoa_to_sheet([
    ['Name', 'Score'],
    ['Amit', 10],
    ['Amit', 10],
    ['', '#REF!'],
  ]);
  ws['C2'] = { t: 'n', v: 20, f: 'B2*2' };
  const q = inspectWorksheetQuality(XLSX, ws);
  assert.equal(q.duplicateRows, 1);
  assert.equal(q.emptyCells >= 1, true);
  assert.equal(q.errorCells >= 1, true);
  assert.equal(q.formulaCount, 1);
});
