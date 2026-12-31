/**
 * JSON Formatter, Validator & Tree Inspector (100% browser-local, zero dependencies)
 * Uses strict standard JSON.parse(), iterative traversal (stack-safe for deep nesting),
 * and zero eval()/Function().
 */

export const MAX_JSON_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_TREE_NODES = 1500;

export function getJsonValueType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value; // 'object' | 'string' | 'number' | 'boolean'
}

function positionToLineCol(text, pos) {
  const clamped = Math.max(0, Math.min(text.length, pos));
  let line = 1;
  let col = 1;
  for (let i = 0; i < clamped; i++) {
    if (text[i] === '\n') {
      line++;
      col = 1;
    } else {
      col++;
    }
  }
  return { line, column: col };
}

function extractLineColFromError(text, message) {
  const lcMatch = String(message || '').match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lcMatch) {
    return { line: Number(lcMatch[1]), column: Number(lcMatch[2]) };
  }
  const posMatch = String(message || '').match(/position\s+(\d+)/i);
  if (posMatch) {
    return positionToLineCol(text, Number(posMatch[1]));
  }
  return { line: null, column: null };
}

/**
 * Strictly parse standard JSON and localize syntax errors.
 * Distinguishes empty input from valid JSON `null`.
 * @param {string} inputText
 */
export function parseStrictJson(inputText) {
  const raw = String(inputText ?? '');
  if (!raw.trim()) {
    return {
      ok: false,
      isEmpty: true,
      error: 'Input is empty. Paste JSON text or upload a .json file.',
      line: null,
      column: null,
    };
  }

  const byteLength = new TextEncoder().encode(raw).byteLength;
  if (byteLength > MAX_JSON_BYTES) {
    return {
      ok: false,
      isEmpty: false,
      error: `JSON input exceeds the ${Math.round(MAX_JSON_BYTES / (1024 * 1024))} MB browser limit.`,
      line: null,
      column: null,
    };
  }

  try {
    const value = JSON.parse(raw);
    const stats = computeJsonStats(value, byteLength);
    return { ok: true, isEmpty: false, value, stats };
  } catch (err) {
    const msg = err?.message || 'Invalid JSON syntax.';
    const { line, column } = extractLineColFromError(raw, msg);
    const loc = line && column ? ` (Line ${line}, Column ${column})` : '';
    return {
      ok: false,
      isEmpty: false,
      error: `Invalid JSON${loc}: ${msg}`,
      line,
      column,
    };
  }
}

/**
 * Compute structural statistics iteratively (safe for deeply nested JSON).
 * @param {unknown} rootValue
 * @param {number} [inputBytes]
 */
export function computeJsonStats(rootValue, inputBytes = 0) {
  const rootType = getJsonValueType(rootValue);
  let totalKeys = 0;
  let totalArrayElements = 0;
  let objectCount = 0;
  let arrayCount = 0;
  let maxDepth = 0;

  const stack = [{ value: rootValue, depth: 0 }];
  while (stack.length > 0) {
    const { value, depth } = stack.pop();
    if (depth > maxDepth) maxDepth = depth;

    if (value !== null && typeof value === 'object') {
      if (Array.isArray(value)) {
        arrayCount++;
        totalArrayElements += value.length;
        if (value.length > 0 && depth + 1 > maxDepth) maxDepth = depth + 1;
        for (let i = value.length - 1; i >= 0; i--) {
          const item = value[i];
          if (item !== null && typeof item === 'object') {
            stack.push({ value: item, depth: depth + 1 });
          }
        }
      } else {
        objectCount++;
        const keys = Object.keys(value);
        totalKeys += keys.length;
        if (keys.length > 0 && depth + 1 > maxDepth) maxDepth = depth + 1;
        for (let i = keys.length - 1; i >= 0; i--) {
          const child = value[keys[i]];
          if (child !== null && typeof child === 'object') {
            stack.push({ value: child, depth: depth + 1 });
          }
        }
      }
    }
  }

  return {
    rootType,
    totalKeys,
    totalArrayElements,
    objectCount,
    arrayCount,
    maxDepth,
    inputBytes,
  };
}

/**
 * Iteratively sort object keys lexicographically while preserving array order and value types.
 * Does not mutate the original input value.
 * @param {unknown} rootValue
 */
export function sortJsonKeys(rootValue) {
  if (rootValue === null || typeof rootValue !== 'object') {
    return rootValue;
  }

  const rootClone = Array.isArray(rootValue) ? new Array(rootValue.length) : {};
  const stack = [{ src: rootValue, dst: rootClone }];

  while (stack.length > 0) {
    const { src, dst } = stack.pop();
    if (Array.isArray(src)) {
      for (let i = 0; i < src.length; i++) {
        const item = src[i];
        if (item !== null && typeof item === 'object') {
          const childClone = Array.isArray(item) ? new Array(item.length) : {};
          dst[i] = childClone;
          stack.push({ src: item, dst: childClone });
        } else {
          dst[i] = item;
        }
      }
    } else {
      const keys = Object.keys(src).sort();
      for (const k of keys) {
        const child = src[k];
        if (child !== null && typeof child === 'object') {
          const childClone = Array.isArray(child) ? new Array(child.length) : {};
          dst[k] = childClone;
          stack.push({ src: child, dst: childClone });
        } else {
          dst[k] = child;
        }
      }
    }
  }

  return rootClone;
}

/**
 * Validate and format/minify JSON with optional key sorting.
 * @param {string} inputText
 * @param {{ indent?: 2 | 4 | '\t', minify?: boolean, sortKeys?: boolean }} [options]
 */
export function formatJson(inputText, options = {}) {
  const { indent = 2, minify = false, sortKeys = false } = options;
  const parsed = parseStrictJson(inputText);
  if (!parsed.ok) return parsed;

  const prepared = sortKeys ? sortJsonKeys(parsed.value) : parsed.value;
  const formatted = minify
    ? JSON.stringify(prepared)
    : JSON.stringify(prepared, null, indent);

  return {
    ok: true,
    isEmpty: false,
    value: prepared,
    formatted,
    stats: parsed.stats,
  };
}
