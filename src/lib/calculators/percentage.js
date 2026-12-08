import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

/**
 * Percentage Calculator across 3 modes: 'of', 'isWhatPercent', 'change'.
 * @param {Object} input
 * @param {'of'|'isWhatPercent'|'change'} input.mode
 * @param {number|string} input.x
 * @param {number|string} input.y
 */
export function calculatePercentage({ mode = 'of', x, y }) {
  if (mode !== 'of' && mode !== 'isWhatPercent' && mode !== 'change') {
    return makeError('UNSUPPORTED_OPERATION', 'mode', 'Unsupported percentage calculation mode.');
  }

  const px = parseNumberInput(x);
  if (!px.valid) {
    return makeError(px.code, 'x', 'Enter a valid first number.');
  }

  const py = parseNumberInput(y);
  if (!py.valid) {
    return makeError(py.code, 'y', 'Enter a valid second number.');
  }

  if (mode === 'of') {
    const result = (px.value / 100) * py.value;
    return makeSuccess(
      { mode, x: px.value, y: py.value, result },
      { formula: '(X / 100) × Y', assumptions: 'Standard arithmetic percentage.' }
    );
  }

  if (mode === 'isWhatPercent') {
    if (py.value === 0) {
      return makeError('DIVISION_BY_ZERO', 'y', 'The total/base value cannot be zero.');
    }
    const result = (px.value / py.value) * 100;
    return makeSuccess(
      { mode, x: px.value, y: py.value, result },
      { formula: '(X / Y) × 100', assumptions: 'Standard arithmetic percentage.' }
    );
  }

  // mode === 'change'
  if (px.value === 0) {
    return makeError('DIVISION_BY_ZERO', 'x', 'Starting value cannot be zero for percentage change.');
  }
  const difference = py.value - px.value;
  const result = (difference / Math.abs(px.value)) * 100;
  const direction = difference > 0 ? 'increase' : difference < 0 ? 'decrease' : 'none';

  return makeSuccess(
    { mode, x: px.value, y: py.value, result, difference, direction },
    { formula: '((Y - X) / |X|) × 100', assumptions: 'Measures relative change from X to Y.' }
  );
}
