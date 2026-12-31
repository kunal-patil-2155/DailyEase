/**
 * Excel & CSV Studio helpers (lazy-loaded SheetJS xlsx + RFC 4180 CSV parser/serializer).
 */

export const MAX_PREVIEW_ROWS = 500;
export const MAX_PREVIEW_COLS = 40;
export const MAX_PDF_ROWS = 2000;
export const MAX_CSV_ROWS = 50000;

const FORMULA_TRIGGER_RE = /^[\u0000-\u0020]*[=+@\t\r]/;
const NEGATIVE_PREFIX_RE = /^[\u0000-\u0020]*-/;
const PURE_NEGATIVE_NUMBER_RE = /^-\s*(\d+(?:,\d{3})*|\d+)(?:\.\d+)?$/;

export async function loadXlsx() {
  const mod = await import('xlsx');
  return mod.default || mod;
}

/**
 * Detect most likely CSV delimiter (comma, semicolon, or tab) from sample lines.
 * @param {string} text
 * @returns {',' | ';' | '\t'}
 */
export function detectCsvDelimiter(text) {
  const sample = String(text ?? '').replace(/^\uFEFF/, '').split(/\r\n|\r|\n/).filter((l) => l.trim()).slice(0, 10);
  if (sample.length === 0) return ',';
  const candidates = [',', ';', '\t'];
  let best = ',';
  let bestScore = -1;

  for (const delim of candidates) {
    let total = 0;
    for (const line of sample) {
      let inQ = false;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') inQ = !inQ;
        else if (!inQ && line[i] === delim) total++;
      }
    }
    if (total > bestScore) {
      bestScore = total;
      best = delim;
    }
  }
  return bestScore > 0 ? best : ',';
}

/**
 * Parse RFC 4180 CSV text into a 2D array of strings.
 * Handles quoted fields, escaped "" quotes, embedded commas, and multiline values.
 * @param {string} text
 * @param {string} [delimiter]
 * @returns {string[][]}
 */
export function parseCsv(text, delimiter = ',') {
  const raw = String(text ?? '').replace(/^\uFEFF/, '');
  if (!raw) return [];
  const delim = delimiter || ',';

  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (raw[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/**
 * Serialize a 2D array of values into RFC 4180 CSV text.
 * @param {unknown[][]} rows
 * @returns {string}
 */
export function serializeCsv(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return '';
  return rows
    .map((row) =>
      (Array.isArray(row) ? row : [row])
        .map((cell) => {
          const s = cell === null || cell === undefined ? '' : String(cell);
          if (/[",\r\n]/.test(s)) {
            return `"${s.replace(/"/g, '""')}"`;
          }
          return s;
        })
        .join(',')
    )
    .join('\r\n');
}

/**
 * Protect spreadsheet CSV cells from formula injection while preserving legitimate negative numbers.
 * Detects leading whitespace/control chars before =, +, @, -, tab, or CR.
 * @param {unknown[][]} rows
 * @param {boolean} [protectFormulas]
 */
export function protectCsvFormulaRows(rows, protectFormulas = true) {
  if (!Array.isArray(rows)) return { rows: [], protectedCount: 0 };
  if (!protectFormulas) return { rows, protectedCount: 0 };

  let protectedCount = 0;
  const safeRows = rows.map((row) =>
    (Array.isArray(row) ? row : [row]).map((cell) => {
      if (cell === null || cell === undefined) return '';
      if (typeof cell === 'number') return cell;
      const s = String(cell);
      if (FORMULA_TRIGGER_RE.test(s)) {
        protectedCount++;
        return `'${s}`;
      }
      if (NEGATIVE_PREFIX_RE.test(s) && !PURE_NEGATIVE_NUMBER_RE.test(s.trim())) {
        protectedCount++;
        return `'${s}`;
      }
      return s;
    })
  );
  return { rows: safeRows, protectedCount };
}

/**
 * Extract rows from a SheetJS worksheet with formatted/raw mode and optional hidden row/col exclusion.
 * @param {any} XLSX
 * @param {any} sheet
 * @param {{ formatted?: boolean, excludeHidden?: boolean, maxRows?: number }} [options]
 */
export function extractSheetRows(XLSX, sheet, options = {}) {
  const { formatted = true, excludeHidden = false, maxRows } = options;
  const allRows = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    raw: !formatted,
  });

  const rowMeta = Array.isArray(sheet?.['!rows']) ? sheet['!rows'] : [];
  const colMeta = Array.isArray(sheet?.['!cols']) ? sheet['!cols'] : [];
  const maxCols = allRows.reduce((m, r) => Math.max(m, r.length), 0);

  let excludedRowCount = 0;
  let excludedColCount = 0;
  const keptColIndices = [];

  for (let c = 0; c < maxCols; c++) {
    if (excludeHidden && colMeta[c]?.hidden) {
      excludedColCount++;
    } else {
      keptColIndices.push(c);
    }
  }

  const filtered = [];
  for (let r = 0; r < allRows.length; r++) {
    if (excludeHidden && rowMeta[r]?.hidden) {
      excludedRowCount++;
      continue;
    }
    const srcRow = allRows[r];
    if (excludeHidden && excludedColCount > 0) {
      filtered.push(keptColIndices.map((c) => (c < srcRow.length ? srcRow[c] : '')));
    } else {
      filtered.push(srcRow);
    }
    if (typeof maxRows === 'number' && filtered.length >= maxRows) break;
  }

  return {
    rows: filtered,
    totalSourceRows: allRows.length,
    excludedRowCount,
    excludedColCount,
  };
}

/**
 * Build sanitized, collision-free ZIP entries for all worksheets in a workbook.
 * @param {any} XLSX
 * @param {any} workbook
 * @param {{ formatted?: boolean, excludeHidden?: boolean, protectFormulas?: boolean }} [options]
 */
export function buildWorkbookCsvZipEntries(XLSX, workbook, options = {}) {
  const { formatted = true, excludeHidden = false, protectFormulas = true } = options;
  const enc = new TextEncoder();
  const usedNames = new Set();
  const entries = [];
  let totalProtected = 0;
  let totalExcludedRows = 0;
  let totalExcludedCols = 0;

  for (const sheetName of workbook.SheetNames || []) {
    const sheet = workbook.Sheets[sheetName];
    const extracted = extractSheetRows(XLSX, sheet, { formatted, excludeHidden });
    totalExcludedRows += extracted.excludedRowCount;
    totalExcludedCols += extracted.excludedColCount;

    const { rows: safeRows, protectedCount } = protectCsvFormulaRows(
      extracted.rows,
      protectFormulas
    );
    totalProtected += protectedCount;

    const csvText = serializeCsv(safeRows);

    // Prevent path traversal and duplicate filenames inside ZIP
    let base = String(sheetName || 'sheet')
      .replace(/[\\/:*?"<>|\u0000-\u001F]/g, '_')
      .replace(/\.+/g, '.')
      .replace(/^\.+|\.+$/g, '')
      .trim() || 'sheet';
    let candidate = `${base}.csv`;
    let n = 2;
    while (usedNames.has(candidate.toLowerCase())) {
      candidate = `${base}_${n}.csv`;
      n++;
    }
    usedNames.add(candidate.toLowerCase());

    entries.push({
      name: candidate,
      data: enc.encode('\uFEFF' + csvText),
    });
  }

  return {
    entries,
    sheetCount: entries.length,
    totalProtected,
    totalExcludedRows,
    totalExcludedCols,
  };
}

const EXCEL_ERROR_RE = /^#(REF!|VALUE!|NAME\?|DIV\/0!|N\/A|NUM!|NULL!)$/;

/**
 * Inspect a SheetJS worksheet for empty cells, duplicate rows, errors, formulas,
 * merged cells, hidden rows/columns, hyperlinks, and comments.
 * Does not modify the source workbook or claim to recalculate formulas.
 */
export function inspectWorksheetQuality(XLSX, sheet) {
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  let emptyCells = 0;
  let errorCells = 0;
  let duplicateRows = 0;
  let formulaCount = 0;
  let hyperlinkCount = 0;
  let commentCount = 0;
  const hyperlinks = [];

  const seen = new Set();
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const key = JSON.stringify(row);
    if (r > 0 && seen.has(key)) duplicateRows++;
    seen.add(key);
    for (const cell of row) {
      const s = String(cell ?? '').trim();
      if (!s) emptyCells++;
      else if (EXCEL_ERROR_RE.test(s)) errorCells++;
    }
  }

  for (const addr of Object.keys(sheet || {})) {
    if (addr.startsWith('!')) continue;
    const cellObj = sheet[addr];
    if (!cellObj) continue;
    if (cellObj.f) formulaCount++;
    if (cellObj.t === 'e') errorCells++;
    if (cellObj.l && cellObj.l.Target) {
      hyperlinkCount++;
      if (hyperlinks.length < 20) {
        hyperlinks.push({ cell: addr, target: cellObj.l.Target });
      }
    }
    if (Array.isArray(cellObj.c) && cellObj.c.length > 0) {
      commentCount += cellObj.c.length;
    }
  }

  const merges = Array.isArray(sheet?.['!merges']) ? sheet['!merges'] : [];
  const mergedRanges = merges.map((m) => XLSX.utils.encode_range(m));

  const rowMeta = Array.isArray(sheet?.['!rows']) ? sheet['!rows'] : [];
  const hiddenRows = [];
  rowMeta.forEach((rm, idx) => {
    if (rm && rm.hidden) hiddenRows.push(idx + 1);
  });

  const colMeta = Array.isArray(sheet?.['!cols']) ? sheet['!cols'] : [];
  const hiddenCols = [];
  colMeta.forEach((cm, idx) => {
    if (cm && cm.hidden) hiddenCols.push(XLSX.utils.encode_col(idx));
  });

  return {
    rowCount: rows.length,
    emptyCells,
    duplicateRows,
    errorCells,
    formulaCount,
    mergedCount: mergedRanges.length,
    mergedRanges,
    hiddenRowCount: hiddenRows.length,
    hiddenRows,
    hiddenColCount: hiddenCols.length,
    hiddenCols,
    hyperlinkCount,
    hyperlinks,
    commentCount,
  };
}

/**
 * Inspect workbook-level properties and hidden worksheets.
 * @param {any} workbook
 */
export function inspectWorkbookMetadata(workbook) {
  const props = workbook?.Props || {};
  const sheetEntries = Array.isArray(workbook?.Workbook?.Sheets) ? workbook.Workbook.Sheets : [];
  const hiddenSheets = sheetEntries
    .filter((s) => s && (s.Hidden === 1 || s.Hidden === 2))
    .map((s) => ({
      name: s.name || '(unnamed)',
      state: s.Hidden === 2 ? 'Very Hidden' : 'Hidden',
    }));

  return {
    title: props.Title || '',
    author: props.Author || '',
    subject: props.Subject || '',
    application: props.Application || '',
    createdDate: props.CreatedDate ? String(props.CreatedDate) : '',
    modifiedDate: props.ModifiedDate ? String(props.ModifiedDate) : '',
    sheetCount: Array.isArray(workbook?.SheetNames) ? workbook.SheetNames.length : 0,
    hiddenSheets,
  };
}
