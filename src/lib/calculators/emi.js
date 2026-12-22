import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

function buildSchedule(principal, monthlyRate, tenureMonths, monthlyEmi, prepaymentAmount = 0, prepaymentMonth = 0) {
  const schedule = [];
  let balance = principal;
  let totalInterest = 0;
  let totalPayment = 0;

  for (let m = 1; m <= tenureMonths && balance > 1e-6; m++) {
    const interestPaid = monthlyRate === 0 ? 0 : balance * monthlyRate;
    let principalPaid = monthlyEmi - interestPaid;
    let emiPaid = monthlyEmi;

    if (principalPaid >= balance) {
      principalPaid = balance;
      emiPaid = principalPaid + interestPaid;
      balance = 0;
    } else {
      balance -= principalPaid;
    }

    if (prepaymentAmount > 0 && m === prepaymentMonth && balance > 0) {
      const prepay = Math.min(prepaymentAmount, balance);
      balance -= prepay;
      principalPaid += prepay;
      emiPaid += prepay;
    }

    totalInterest += interestPaid;
    totalPayment += emiPaid;

    schedule.push({
      month: m,
      emi: emiPaid,
      principalPaid,
      interestPaid,
      balance: Math.max(0, balance),
    });
  }

  return { schedule, totalInterest, totalPayment };
}

/**
 * Calculate reducing-balance monthly EMI with amortization schedule and optional prepayment simulation.
 * @param {Object} input
 * @param {number|string} input.principal - Loan principal (> 0, <= 1e12)
 * @param {number|string} input.annualRate - Annual interest rate in % (0..100)
 * @param {number|string} input.tenureValue - Loan tenure (> 0)
 * @param {'months'|'years'} [input.tenureUnit='months']
 * @param {number|string} [input.prepaymentAmount=0] - Optional lump-sum part-payment
 * @param {number|string} [input.prepaymentMonth=1] - Month number to apply part-payment
 */
export function calculateEmi({
  principal,
  annualRate,
  tenureValue,
  tenureUnit = 'months',
  prepaymentAmount = 0,
  prepaymentMonth = 1,
}) {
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

  let prepayAmt = 0;
  let prepayMo = 1;
  if (prepaymentAmount !== undefined && prepaymentAmount !== null && prepaymentAmount !== '') {
    const pp = parseNumberInput(prepaymentAmount);
    if (!pp.valid) {
      return makeError(pp.code, 'prepaymentAmount', 'Enter a valid part-payment amount.');
    }
    if (pp.value < 0 || pp.value >= p.value) {
      return makeError('OUT_OF_RANGE', 'prepaymentAmount', 'Part-payment must be 0 or less than the loan principal.');
    }
    prepayAmt = pp.value;
  }

  if (prepayAmt > 0) {
    const pm = parseNumberInput(prepaymentMonth);
    if (!pm.valid || !Number.isInteger(pm.value) || pm.value < 1 || pm.value > tenureMonths) {
      return makeError('OUT_OF_RANGE', 'prepaymentMonth', `Part-payment month must be between 1 and ${tenureMonths}.`);
    }
    prepayMo = pm.value;
  }

  let monthlyEmi;
  const monthlyRate = rAnnual.value === 0 ? 0 : rAnnual.value / 12 / 100;
  if (rAnnual.value === 0) {
    monthlyEmi = p.value / tenureMonths;
  } else {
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
  const { schedule } = buildSchedule(p.value, monthlyRate, tenureMonths, monthlyEmi);

  let prepaymentSummary = null;
  if (prepayAmt > 0) {
    const revised = buildSchedule(p.value, monthlyRate, tenureMonths, monthlyEmi, prepayAmt, prepayMo);
    prepaymentSummary = {
      prepaymentAmount: prepayAmt,
      prepaymentMonth: prepayMo,
      revisedMonths: revised.schedule.length,
      monthsSaved: Math.max(0, tenureMonths - revised.schedule.length),
      revisedTotalInterest: revised.totalInterest,
      revisedTotalPayment: revised.totalPayment,
      interestSaved: Math.max(0, totalInterest - revised.totalInterest),
      revisedSchedule: revised.schedule,
    };
  }

  return makeSuccess(
    {
      principal: p.value,
      tenureMonths,
      monthlyEmi,
      totalInterest,
      totalPayment,
      principalPercent,
      interestPercent,
      schedule,
      prepaymentSummary,
    },
    {
      formula: 'EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)',
      assumptions: 'Reducing-balance monthly compounding; excludes processing fees.',
    }
  );
}
