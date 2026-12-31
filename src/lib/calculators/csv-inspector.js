/**
 * CSV Inspector & Bidirectional CSV <-> JSON Converter (100% browser-local)
 * Reuses detectCsvDelimiter, parseCsv, serializeCsv, and bounds from excel-studio.js.
 */

import {
  detectCsvDelimiter,
  parseCsv,
  serializeCsv,
  MAX_PREVIEW_ROWS,
  MAX_PREVIEW_COLS,
  MAX_CSV_ROWS,
} from './excel-studio.js';

export const MAX_CSV_INSPECT_BYTES = 10 * 1024 * 1024; // 10 MB
const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function formatDelimiterLabel(delim) {
  if (delim === ';') return 'Semicolon (;)';
  if (delim === '\t') return 'Tab (\\t)';
  return 'Comma (,)';
}

function buildSafeHeaders(rawHeaderRow, totalColumns, hasHeader) {
  const seen = new Map();
  const normalized = [];
  const duplicates = [];
  let emptyCount = 0;

  for (let c = 0; c < totalColumns; c++) {
    const hasRawCell = hasHeader && rawHeaderRow && c < rawHeaderRow.length;
    const raw = hasRawCell ? String(rawHeaderRow[c] ?? '').trim() : '';
    let base = raw;
    if (!base) {
      if (hasRawCell) emptyCount++;
      base = `column_${c + 1}`;
    }
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    if (count > 0) {
      if (raw) duplicates.push(raw);
      normalized.push(`${base}_${count + 1}`);
    } else {
      normalized.push(base);
    }
  }

  return {
    normalized,
    duplicateHeaders: Array.from(new Set(duplicates)),
    emptyHeaderCount: emptyCount,
  };
}

/**
 * Inspect CSV/TSV text for structure, quality warnings, and bounded table preview.
 * @param {string} text
 * @param {{ delimiter?: 'auto' | ',' | ';' | '\t', hasHeader?: boolean }} [options]
 */
export function inspectCsv(text, options = {}) {
  const raw = String(text ?? '');
  if (!raw.trim()) {
    throw new Error('Input is empty. Paste CSV/TSV text or upload a .csv / .tsv file.');
  }
  const byteLength = new TextEncoder().encode(raw).byteLength;
  if (byteLength > MAX_CSV_INSPECT_BYTES) {
    throw new Error('CSV input exceeds the 10 MB browser limit.');
  }

  const { delimiter = 'auto', hasHeader = true } = options;
  const activeDelimiter = delimiter === 'auto' ? detectCsvDelimiter(raw) : delimiter;
  const rows = parseCsv(raw, activeDelimiter);

  if (rows.length === 0) {
    throw new Error('No CSV rows were detected in this input.');
  }
  if (rows.length > MAX_CSV_ROWS) {
    throw new Error(`CSV has ${rows.length} rows, exceeding the ${MAX_CSV_ROWS}-row browser limit.`);
  }

  let totalColumns = 0;
  for (const r of rows) {
    if (r.length > totalColumns) totalColumns = r.length;
  }
  const expectedColumns = rows[0].length;
  const { normalized, duplicateHeaders, emptyHeaderCount } = buildSafeHeaders(
    rows[0],
    totalColumns,
    hasHeader
  );

  const emptyRows = [];
  const raggedRows = [];
  let emptyCells = 0;
  let missingValues = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNumber = i + 1;
    const isRowEmpty = row.every((c) => !String(c ?? '').trim());
    if (isRowEmpty) emptyRows.push(rowNumber);
    if (row.length !== expectedColumns) {
      raggedRows.push({
        rowNumber,
        columnCount: row.length,
        expectedColumns,
      });
    }
    if (row.length < expectedColumns) {
      missingValues += expectedColumns - row.length;
    }
    for (let c = 0; c < row.length; c++) {
      if (!String(row[c] ?? '').trim()) emptyCells++;
    }
  }

  const dataStartIdx = hasHeader ? 1 : 0;
  const previewRows = rows.slice(dataStartIdx, dataStartIdx + MAX_PREVIEW_ROWS).map((r, idx) => ({
    rowNumber: dataStartIdx + idx + 1,
    isRagged: r.length !== expectedColumns,
    cells: r.slice(0, MAX_PREVIEW_COLS),
  }));

  return {
    detectedDelimiter: activeDelimiter,
    delimiterLabel: formatDelimiterLabel(activeDelimiter),
    hasHeader,
    totalRows: rows.length,
    dataRowCount: Math.max(0, rows.length - dataStartIdx),
    totalColumns,
    expectedColumns,
    rawHeaders: hasHeader ? rows[0] : normalized,
    headers: normalized,
    duplicateHeaders,
    emptyHeaderCount,
    emptyRows,
    emptyCells,
    missingValues,
    raggedRows,
    rows,
    preview: {
      headers: normalized.slice(0, MAX_PREVIEW_COLS),
      rows: previewRows,
      truncatedRows: Math.max(0, rows.length - dataStartIdx - previewRows.length),
      truncatedCols: Math.max(0, totalColumns - MAX_PREVIEW_COLS),
    },
  };
}

/**
 * Convert CSV text to JSON string ('objects' or 'arrays' mode) without type coercion or data loss.
 * @param {string} text
 * @param {{ delimiter?: 'auto' | ',' | ';' | '\t', hasHeader?: boolean, mode?: 'objects' | 'arrays' }} [options]
 */
export function csvToJson(text, options = {}) {
  const { delimiter = 'auto', hasHeader = true, mode = 'objects' } = options;
  const inspected = inspectCsv(text, { delimiter, hasHeader });

  if (mode === 'arrays') {
    const data = inspected.rows.map((r) => r.slice());
    return {
      json: JSON.stringify(data, null, 2),
      recordCount: data.length,
      inspected,
    };
  }

  const startIdx = hasHeader ? 1 : 0;
  const records = [];
  for (let i = startIdx; i < inspected.rows.length; i++) {
    const row = inspected.rows[i];
    const obj = {};
    for (let c = 0; c < inspected.headers.length; c++) {
      const key = inspected.headers[c];
      if (c < row.length) {
        obj[key] = row[c];
      } else if (c < inspected.expectedColumns) {
        obj[key] = '';
      }
    }
    records.push(obj);
  }

  return {
    json: JSON.stringify(records, null, 2),
    recordCount: records.length,
    inspected,
  };
}

function serializeJsonCell(val, protectFormulas) {
  let s;
  if (val === null || val === undefined) {
    s = '';
  } else if (typeof val === 'object') {
    s = JSON.stringify(val);
  } else {
    s = String(val);
  }
  let protectedCell = false;
  if (protectFormulas && FORMULA_PREFIX_RE.test(s)) {
    s = `'${s}`;
    protectedCell = true;
  }
  return { value: s, protectedCell };
}

/**
 * Convert JSON (array of flat objects or array of arrays) to RFC 4180 CSV.
 * Preserves nested values as JSON strings and applies optional formula-injection protection.
 * @param {string} jsonText
 * @param {{ includeHeader?: boolean, protectFormulas?: boolean }} [options]
 */
export function jsonToCsv(jsonText, options = {}) {
  const { includeHeader = true, protectFormulas = true } = options;
  const raw = String(jsonText ?? '');
  if (!raw.trim()) {
    throw new Error('JSON input is empty. Paste a JSON array of objects or array of arrays.');
  }
  if (new TextEncoder().encode(raw).byteLength > MAX_CSV_INSPECT_BYTES) {
    throw new Error('JSON input exceeds the 10 MB browser limit.');
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err?.message || 'Could not parse JSON.'}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error(
      'Unsupported JSON root type. Expected an array of objects ([{...}]) or an array of arrays ([[...]]).'
    );
  }
  if (parsed.length === 0) {
    return { csv: '', rowCount: 0, formulaProtectedCount: 0 };
  }

  const rows = [];
  let formulaProtectedCount = 0;

  const first = parsed[0];
  if (Array.isArray(first)) {
    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i];
      if (!Array.isArray(item)) {
        throw new Error(`Row ${i + 1} is not an array; mixed array-of-arrays and non-array items are unsupported.`);
      }
      rows.push(
        item.map((cell) => {
          const res = serializeJsonCell(cell, protectFormulas);
          if (res.protectedCell) formulaProtectedCount++;
          return res.value;
        })
      );
    }
  } else if (first !== null && typeof first === 'object') {
    const keySet = new Set();
    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i];
      if (item === null || typeof item !== 'object' || Array.isArray(item)) {
        throw new Error(`Element ${i + 1} is not a flat JSON object; cannot mix incompatible types.`);
      }
      for (const k of Object.keys(item)) keySet.add(k);
    }
    const headers = Array.from(keySet);
    if (includeHeader) {
      rows.push(
        headers.map((h) => {
          const res = serializeJsonCell(h, protectFormulas);
          if (res.protectedCell) formulaProtectedCount++;
          return res.value;
        })
      );
    }
    for (const item of parsed) {
      rows.push(
        headers.map((h) => {
          const res = serializeJsonCell(Object.prototype.hasOwnProperty.call(item, h) ? item[h] : '', protectFormulas);
          if (res.protectedCell) formulaProtectedCount++;
          return res.value;
        })
      );
    }
  } else {
    throw new Error(
      'Unsupported JSON array items. Expected an array of objects ([{...}]) or an array of arrays ([[...]]).'
    );
  }

  return {
    csv: serializeCsv(rows),
    rowCount: rows.length,
    formulaProtectedCount,
  };
}
