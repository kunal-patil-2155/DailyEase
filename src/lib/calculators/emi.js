import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

/**
 * Calculate reducing-balance monthly EMI.
 * @param {Object} input
 * @param {number|string} input.principal - Loan principal (> 0, <= 1e12)
 * @param {number|string} input.annualRate - Annual interest rate in % (0..100)
 * @param {number|string} input.tenureValue - Loan tenure (> 0)
 * @param {'months'|'years'} [input.tenureUnit='months']
 */
export function calculateEmi({ principal, annualRate, tenureValue, tenureUnit = 'months' }) {
  const p = parseNumberInput(principal);
  if (!p.valid) {
    return makeError(p.code, 'principal', 'Enter a valid loan principal amount.');
  }
  if (p.value <= 0 || p.value > 1e12) {
    return makeError('OUT_OF_RANGE', 'principal', 'Principal must be greater than 0 and up to ₹1,00,000 crore.');
  }

  const rAnnual = parseNumberInput(annualRate);
  if (!rAnnual.valid) {
    return makeError(rAnnual.code, 'annualRate', 'Enter a valid annual interest rate.');
  }
  if (rAnnual.value < 0 || rAnnual.value > 100) {
    return makeError('OUT_OF_RANGE', 'annualRate', 'Interest rate must be between 0% and 100%.');
  }

  const tVal = parseNumberInput(tenureValue);
  if (!tVal.valid) {
    return makeError(tVal.code, 'tenureValue', 'Enter a valid loan tenure.');
  }
  if (tenureUnit !== 'months' && tenureUnit !== 'years') {
    return makeError('UNSUPPORTED_OPERATION', 'tenureUnit', 'Tenure unit must be months or years.');
  }

  const tenureMonths = tenureUnit === 'years' ? tVal.value * 12 : tVal.value;
  if (!Number.isInteger(tenureMonths) || tenureMonths < 1 || tenureMonths > 600) {
    return makeError(
      'OUT_OF_RANGE',
      'tenureValue',
      'Total tenure must be a whole number of months between 1 and 600 (50 years).'
    );
  }

  let monthlyEmi;
  if (rAnnual.value === 0) {
    monthlyEmi = p.value / tenureMonths;
  } else {
    const monthlyRate = rAnnual.value / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, tenureMonths);
    if (!Number.isFinite(factor)) {
      return makeError('OUT_OF_RANGE', 'tenureValue', 'Tenure and rate combination exceeds numeric limits.');
    }
    monthlyEmi = (p.value * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = totalPayment - p.value;
  const principalPercent = (p.value / totalPayment) * 100;
  const interestPercent = (totalInterest / totalPayment) * 100;

  return makeSuccess(
    {
      principal: p.value,
      tenureMonths,
      monthlyEmi,
      totalInterest,
      totalPayment,
      principalPercent,
      interestPercent,
    },
    {
      formula: 'EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)',
      assumptions: 'Reducing-balance monthly compounding; excludes processing fees and prepayments.',
    }
  );
}
