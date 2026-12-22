import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

/**
 * Calculate credit-weighted CGPA on a configurable scale (default 10-point).
 * @param {Object} input
 * @param {{ gradePoint: number|string, credit: number|string }[]} input.subjects
 * @param {number|string} [input.maxScale=10]
 * @param {number|string} [input.conversionFactor] - Optional user-supplied institution-specific multiplier
 */
export function calculateCgpa({ subjects, maxScale = 10, conversionFactor }) {
  const scale = parseNumberInput(maxScale);
  if (!scale.valid) {
    return makeError(scale.code, 'maxScale', 'Enter a valid maximum grading scale.');
  }
  if (scale.value <= 0 || scale.value > 100) {
    return makeError('OUT_OF_RANGE', 'maxScale', 'Grading scale must be between 1 and 100.');
  }

  if (!Array.isArray(subjects) || subjects.length === 0) {
    return makeError('REQUIRED_FIELD', 'subjects', 'Add at least one subject or semester.');
  }

  let weightedSum = 0;
  let totalCredits = 0;

  for (let i = 0; i < subjects.length; i++) {
    const row = subjects[i];
    const gp = parseNumberInput(row?.gradePoint);
    if (!gp.valid) {
      return makeError(gp.code, `subject-${i}-gradePoint`, `Row ${i + 1}: Enter a valid grade point.`);
    }
    if (gp.value < 0 || gp.value > scale.value) {
      return makeError(
        'OUT_OF_RANGE',
        `subject-${i}-gradePoint`,
        `Row ${i + 1}: Grade point must be between 0 and ${scale.value}.`
      );
    }

    const cr = parseNumberInput(row?.credit);
    if (!cr.valid) {
      return makeError(cr.code, `subject-${i}-credit`, `Row ${i + 1}: Enter valid credits.`);
    }
    if (cr.value <= 0 || cr.value > 1000) {
      return makeError(
        'OUT_OF_RANGE',
        `subject-${i}-credit`,
        `Row ${i + 1}: Credits must be greater than 0.`
      );
    }

    weightedSum += gp.value * cr.value;
    totalCredits += cr.value;
  }

  if (totalCredits <= 0) {
    return makeError('DIVISION_BY_ZERO', 'subjects', 'Total credits must be greater than zero.');
  }

  const cgpa = weightedSum / totalCredits;

  let estimatedPercent = null;
  if (conversionFactor !== undefined && conversionFactor !== null && conversionFactor !== '') {
    const cf = parseNumberInput(conversionFactor);
    if (!cf.valid) {
      return makeError(cf.code, 'conversionFactor', 'Enter a valid conversion multiplier.');
    }
    if (cf.value <= 0 || cf.value > 100) {
      return makeError('OUT_OF_RANGE', 'conversionFactor', 'Conversion multiplier must be between 0 and 100.');
    }
    estimatedPercent = cgpa * cf.value;
  }

  return makeSuccess(
    {
      cgpa,
      totalCredits,
      weightedSum,
      subjectCount: subjects.length,
      maxScale: scale.value,
      estimatedPercent,
      percentExceeds100: estimatedPercent !== null && estimatedPercent > 100,
    },
    {
      formula: 'CGPA = Sum(Grade Point × Credit) / Sum(Credits)',
      assumptions:
        'Grading scales and CGPA-to-percentage formulas vary by university; any percentage shown uses your supplied multiplier.',
    }
  );
}
