/**
 * Shared numeric validation helpers for calculation engines.
 */

/**
 * Create a standardized error envelope.
 * @param {string} code
 * @param {string} field
 * @param {string} message
 */
export function makeError(code, field, message) {
  return { ok: false, error: { code, field, message } };
}

/**
 * Create a standardized success envelope.
 * @template T
 * @param {T} data
 * @param {Record<string, unknown>} [meta]
 */
export function makeSuccess(data, meta = {}) {
  return { ok: true, data, meta };
}

/**
 * Parse and validate a finite numeric input.
 * Rejects empty strings, null, undefined, booleans, NaN, Infinity.
 * @param {unknown} value
 * @returns {{ valid: true, value: number } | { valid: false, code: 'REQUIRED_FIELD' | 'INVALID_INPUT' }}
 */
export function parseNumberInput(value) {
  if (value === null || value === undefined || value === '') {
    return { valid: false, code: 'REQUIRED_FIELD' };
  }
  if (typeof value === 'boolean') {
    return { valid: false, code: 'INVALID_INPUT' };
  }
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num)) {
    return { valid: false, code: 'INVALID_INPUT' };
  }
  return { valid: true, value: num };
}

/**
 * Check if a value is a finite number.
 * @param {unknown} value
 * @returns {value is number}
 */
export function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Check if a number is within an inclusive range.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {boolean}
 */
export function inRange(value, min, max) {
  return isFiniteNumber(value) && value >= min && value <= max;
}
