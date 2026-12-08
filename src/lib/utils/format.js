/**
 * Centralized Indian & numeric formatting helpers.
 */

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

/**
 * Format a number as Indian Rupees (₹).
 * @param {number} value
 * @returns {string}
 */
export function formatINR(value) {
  if (!Number.isFinite(value)) return '₹0';
  return inrFormatter.format(value);
}

/**
 * Format a number using Indian numbering system (up to 2 decimals).
 * @param {number} value
 * @returns {string}
 */
export function formatNumber(value) {
  if (!Number.isFinite(value)) return '0';
  return numberFormatter.format(value);
}

/**
 * Format a percentage value.
 * @param {number} value
 * @returns {string}
 */
export function formatPercent(value) {
  if (!Number.isFinite(value)) return '0%';
  return `${numberFormatter.format(value)}%`;
}

/**
 * Format a high-precision conversion result (up to 6 significant decimals, no trailing zeros).
 * @param {number} value
 * @returns {string}
 */
export function formatPrecision(value) {
  if (!Number.isFinite(value)) return '0';
  if (Math.abs(value) >= 1e12 || (value !== 0 && Math.abs(value) < 1e-6)) {
    return value.toExponential(4);
  }
  return Number(value.toFixed(6)).toString();
}
