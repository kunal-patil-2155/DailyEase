import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

const MODES = ['of', 'isWhatPercent', 'change', 'difference', 'reverse'];

/**
 * Percentage Calculator across 5 modes: 'of', 'isWhatPercent', 'change', 'difference', 'reverse'.
 * @param {Object} input
 * @param {'of'|'isWhatPercent'|'change'|'difference'|'reverse'} input.mode
 * @param {number|string} input.x
 * @param {number|string} input.y
 */
export function calculatePercentage({ mode = 'of', x, y }) {
  if (!MODES.includes(mode)) {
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
    if (!Number.isFinite(result)) {
      return makeError('OUT_OF_RANGE', 'y', 'Result exceeds supported numeric limits.');
    }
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
    if (!Number.isFinite(result)) {
      return makeError('OUT_OF_RANGE', 'x', 'Result exceeds supported numeric limits.');
    }
    return makeSuccess(
      { mode, x: px.value, y: py.value, result },
      { formula: '(X / Y) × 100', assumptions: 'Standard arithmetic percentage.' }
    );
  }

  if (mode === 'difference') {
    const avg = (Math.abs(px.value) + Math.abs(py.value)) / 2;
    if (avg === 0) {
      return makeError('DIVISION_BY_ZERO', 'x', 'Both values cannot be zero for percentage difference.');
    }
    const difference = Math.abs(px.value - py.value);
    const result = (difference / avg) * 100;
    if (!Number.isFinite(result) || !Number.isFinite(difference)) {
      return makeError('OUT_OF_RANGE', 'y', 'Result exceeds supported numeric limits.');
    }
    return makeSuccess(
      { mode, x: px.value, y: py.value, result, difference },
      { formula: '|X - Y| / ((|X| + |Y|) / 2) × 100', assumptions: 'Symmetric percentage difference.' }
    );
  }

  if (mode === 'reverse') {
    const factor = 1 + py.value / 100;
    if (factor === 0) {
      return makeError('DIVISION_BY_ZERO', 'y', 'Percentage change cannot be -100% for reverse calculation.');
    }
    if (factor < 0) {
      return makeError('OUT_OF_RANGE', 'y', 'Percentage change must be greater than -100%.');
    }
    const result = px.value / factor;
    if (!Number.isFinite(result)) {
      return makeError('OUT_OF_RANGE', 'x', 'Result exceeds supported numeric limits.');
    }
    return makeSuccess(
      { mode, x: px.value, y: py.value, result },
      { formula: 'Original = Final / (1 + Change% / 100)', assumptions: 'Finds original value before a percentage increase or decrease.' }
    );
  }

  // mode === 'change'
  if (px.value === 0) {
    return makeError('DIVISION_BY_ZERO', 'x', 'Starting value cannot be zero for percentage change.');
  }
  const difference = py.value - px.value;
  const result = (difference / Math.abs(px.value)) * 100;
  if (!Number.isFinite(result) || !Number.isFinite(difference)) {
    return makeError('OUT_OF_RANGE', 'y', 'Result exceeds supported numeric limits.');
  }
  const direction = difference > 0 ? 'increase' : difference < 0 ? 'decrease' : 'none';

  return makeSuccess(
    { mode, x: px.value, y: py.value, result, difference, direction },
    { formula: '((Y - X) / |X|) × 100', assumptions: 'Measures relative change from X to Y.' }
  );
}
