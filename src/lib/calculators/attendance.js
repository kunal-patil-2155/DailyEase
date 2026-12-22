import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

/**
 * Calculate attendance percentage and classes needed/skippable for a configurable target.
 * @param {Object} input
 * @param {number|string} input.attended
 * @param {number|string} input.total
 * @param {number|string} [input.targetPercent=75]
 */
export function calculateAttendance({ attended, total, targetPercent = 75 }) {
  const att = parseNumberInput(attended);
  if (!att.valid) {
    return makeError(att.code, 'attended', 'Enter a valid number of attended classes.');
  }
  if (!Number.isInteger(att.value) || att.value < 0) {
    return makeError('INVALID_INPUT', 'attended', 'Attended classes must be a non-negative whole number.');
  }

  const tot = parseNumberInput(total);
  if (!tot.valid) {
    return makeError(tot.code, 'total', 'Enter a valid number of total classes.');
  }
  if (!Number.isInteger(tot.value) || tot.value < 1) {
    return makeError('OUT_OF_RANGE', 'total', 'Total classes conducted must be at least 1.');
  }

  if (att.value > tot.value) {
    return makeError('OUT_OF_RANGE', 'attended', 'Attended classes cannot exceed total classes conducted.');
  }

  const tgt = parseNumberInput(targetPercent);
  if (!tgt.valid) {
    return makeError(tgt.code, 'targetPercent', 'Enter a valid target attendance percentage.');
  }
  if (tgt.value <= 0 || tgt.value > 100) {
    return makeError('OUT_OF_RANGE', 'targetPercent', 'Target percentage must be greater than 0% and up to 100%.');
  }

  const currentPercent = (att.value / tot.value) * 100;
  const isSafe = att.value * 100 + 1e-9 >= tgt.value * tot.value;
  const status = isSafe ? 'safe' : 'shortage';

  let classesNeeded = 0;
  let classesCanMiss = 0;

  if (status === 'shortage') {
    if (tgt.value === 100) {
      classesNeeded = null;
    } else {
      classesNeeded = Math.max(
        1,
        Math.ceil((tgt.value * tot.value - 100 * att.value) / (100 - tgt.value))
      );
    }
  } else {
    classesCanMiss = Math.max(
      0,
      Math.floor((100 * att.value - tgt.value * tot.value + 1e-9) / tgt.value)
    );
  }

  return makeSuccess(
    {
      attended: att.value,
      total: tot.value,
      targetPercent: tgt.value,
      currentPercent,
      status,
      classesNeeded,
      classesCanMiss,
    },
    {
      formula: 'Attendance % = (Attended / Total) × 100',
      assumptions:
        'Assumes each upcoming class has equal weight (1 class). Target requirements vary by institution.',
    }
  );
}
