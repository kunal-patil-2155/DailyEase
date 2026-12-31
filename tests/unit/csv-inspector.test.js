import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectCsv, csvToJson, jsonToCsv } from '../../src/lib/calculators/csv-inspector.js';
import { validateDocumentFile } from '../../src/lib/calculators/document-studio.js';

test('CSV Inspector: detects comma, semicolon, and tab delimiters and parses quoted/multiline fields', () => {
  const semi = 'name;city;note\n"Patil, K.";Pune;"Line 1\nLine ""2"""';
  const resSemi = inspectCsv(semi);
  assert.equal(resSemi.detectedDelimiter, ';');
  assert.equal(resSemi.totalRows, 2);
  assert.equal(resSemi.rows[1][0], 'Patil, K.');
  assert.equal(resSemi.rows[1][2], 'Line 1\nLine "2"');

  const tsv = 'id\tname\n1\tनमस्कार';
  const resTsv = inspectCsv(tsv);
  assert.equal(resTsv.detectedDelimiter, '\t');
  assert.equal(resTsv.rows[1][1], 'नमस्कार');
});

test('CSV Inspector: detects empty cells, empty rows, duplicate/empty headers, and ragged rows', () => {
  const csv = 'id,id,,notes\n1,A,,ok\n,,,\n2,B\n3,C,x,y,extra';
  const res = inspectCsv(csv);
  assert.deepEqual(res.duplicateHeaders, ['id']);
  assert.equal(res.emptyHeaderCount, 1);
  assert.deepEqual(res.emptyRows, [3]);
  assert.equal(res.raggedRows.length, 2);
  assert.equal(res.raggedRows[0].rowNumber, 4);
  assert.equal(res.raggedRows[1].rowNumber, 5);
  assert.equal(res.missingValues, 2);
  assert.ok(res.emptyCells >= 5);
});

test('CSV -> JSON: object mode disambiguates headers, preserves missing cells without shifting, and supports array mode', () => {
  const csv = 'id,id,\n001,A,x\n002';
  const objRes = csvToJson(csv, { mode: 'objects', hasHeader: true });
  const parsed = JSON.parse(objRes.json);
  assert.equal(parsed.length, 2);
  assert.deepEqual(parsed[0], { id: '001', id_2: 'A', column_3: 'x' });
  assert.deepEqual(parsed[1], { id: '002', id_2: '', column_3: '' });

  const arrRes = csvToJson(csv, { mode: 'arrays', hasHeader: true });
  const parsedArr = JSON.parse(arrRes.json);
  assert.equal(parsedArr.length, 3);
  assert.deepEqual(parsedArr[2], ['002']);
});

test('JSON -> CSV: converts flat objects, arrays, nested values, null vs empty string, and protects formulas', () => {
  const json = JSON.stringify([
    { name: 'Asha', meta: { k: 1 }, empty: '', missing: null, formula: '=CMD()' },
    { name: 'Rohan', meta: [1, 2], empty: 'ok', missing: 'x', formula: '+1+1' },
  ]);
  const res = jsonToCsv(json, { includeHeader: true, protectFormulas: true });
  assert.equal(res.rowCount, 3);
  assert.equal(res.formulaProtectedCount, 2);
  assert.ok(res.csv.includes("'=CMD()"));
  assert.ok(res.csv.includes("'+1+1"));
  assert.ok(res.csv.includes('"{""k"":1}"'));

  const arrJson = JSON.stringify([
    ['Col A', 'Col B'],
    ['hello, world', null],
  ]);
  const arrRes = jsonToCsv(arrJson);
  assert.equal(arrRes.rowCount, 2);
  assert.ok(arrRes.csv.includes('"hello, world",'));
});

test('CSV Inspector: caps preview at 500 rows x 40 cols and rejects invalid inputs/extensions', () => {
  const cols = Array.from({ length: 45 }, (_, i) => `c${i}`).join(',');
  const rows = [cols];
  for (let i = 0; i < 600; i++) rows.push(cols);
  const res = inspectCsv(rows.join('\n'));
  assert.equal(res.preview.headers.length, 40);
  assert.equal(res.preview.rows.length, 500);
  assert.equal(res.preview.truncatedRows, 100);
  assert.equal(res.preview.truncatedCols, 5);

  assert.throws(() => inspectCsv('   '), /empty/i);
  assert.throws(() => jsonToCsv('{"not":"an array"}'), /Unsupported JSON root type/i);
  assert.equal(validateDocumentFile({ name: 'bad.exe', type: '', size: 10 }, ['csv']).ok, false);
  assert.equal(validateDocumentFile({ name: 'good.tsv', type: 'text/tab-separated-values', size: 10 }, ['csv']).ok, true);
});
