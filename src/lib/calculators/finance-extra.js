import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

export function calculateSip({ monthlyInvestment, annualRate, years }) {
  const m = parseNumberInput(monthlyInvestment);
  if (!m.valid || m.value <= 0 || m.value > 1e9) {
    return makeError(m.valid ? 'OUT_OF_RANGE' : m.code, 'monthlyInvestment', 'Enter a valid monthly SIP amount (> 0).');
  }
  const r = parseNumberInput(annualRate);
  if (!r.valid || r.value < 0 || r.value > 100) {
    return makeError(r.valid ? 'OUT_OF_RANGE' : r.code, 'annualRate', 'Expected annual return must be between 0% and 100%.');
  }
  const y = parseNumberInput(years);
  if (!y.valid || !Number.isInteger(y.value) || y.value < 1 || y.value > 50) {
    return makeError(y.valid ? 'OUT_OF_RANGE' : y.code, 'years', 'Investment duration must be a whole number between 1 and 50 years.');
  }

  const months = y.value * 12;
  const investedAmount = m.value * months;
  let totalValue;
  if (r.value === 0) {
    totalValue = investedAmount;
  } else {
    const i = r.value / 12 / 100;
    totalValue = m.value * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
  }
  const estimatedReturns = totalValue - investedAmount;

  return makeSuccess(
    { investedAmount, estimatedReturns, totalValue, months },
    { formula: 'FV = P × [((1 + i)^n - 1) / i] × (1 + i)', assumptions: 'Assumes monthly compounding at a constant expected return.' }
  );
}

export function calculateSimpleInterest({ principal, annualRate, years }) {
  const p = parseNumberInput(principal);
  if (!p.valid || p.value <= 0 || p.value > 1e12) {
    return makeError(p.valid ? 'OUT_OF_RANGE' : p.code, 'principal', 'Enter a valid principal amount (> 0).');
  }
  const r = parseNumberInput(annualRate);
  if (!r.valid || r.value < 0 || r.value > 100) {
    return makeError(r.valid ? 'OUT_OF_RANGE' : r.code, 'annualRate', 'Annual interest rate must be between 0% and 100%.');
  }
  const t = parseNumberInput(years);
  if (!t.valid || t.value <= 0 || t.value > 100) {
    return makeError(t.valid ? 'OUT_OF_RANGE' : t.code, 'years', 'Time period must be between 0 and 100 years.');
  }
  const interest = (p.value * r.value * t.value) / 100;
  const totalAmount = p.value + interest;
  return makeSuccess({ principal: p.value, interest, totalAmount }, { formula: 'SI = (P × R × T) / 100' });
}

export function calculateCompoundInterest({ principal, annualRate, years, frequency = 1 }) {
  const p = parseNumberInput(principal);
  if (!p.valid || p.value <= 0 || p.value > 1e12) {
    return makeError(p.valid ? 'OUT_OF_RANGE' : p.code, 'principal', 'Enter a valid principal amount (> 0).');
  }
  const r = parseNumberInput(annualRate);
  if (!r.valid || r.value < 0 || r.value > 100) {
    return makeError(r.valid ? 'OUT_OF_RANGE' : r.code, 'annualRate', 'Annual interest rate must be between 0% and 100%.');
  }
  const t = parseNumberInput(years);
  if (!t.valid || t.value <= 0 || t.value > 100) {
    return makeError(t.valid ? 'OUT_OF_RANGE' : t.code, 'years', 'Time period must be between 0 and 100 years.');
  }
  const n = parseNumberInput(frequency);
  if (!n.valid || ![1, 2, 4, 12].includes(n.value)) {
    return makeError('INVALID_INPUT', 'frequency', 'Compounding frequency must be 1, 2, 4, or 12.');
  }
  const totalAmount = p.value * Math.pow(1 + r.value / 100 / n.value, n.value * t.value);
  const interest = totalAmount - p.value;
  return makeSuccess({ principal: p.value, interest, totalAmount, frequency: n.value }, { formula: 'A = P × (1 + r/n)^(n×t)' });
}

export function calculateSalary({ annualCtc, basicPercent = 40, pfPercent = 12, professionalTax = 2400 }) {
  const ctc = parseNumberInput(annualCtc);
  if (!ctc.valid || ctc.value <= 0 || ctc.value > 1e10) {
    return makeError(ctc.valid ? 'OUT_OF_RANGE' : ctc.code, 'annualCtc', 'Enter a valid annual CTC (> 0).');
  }
  const bp = parseNumberInput(basicPercent);
  if (!bp.valid || bp.value < 10 || bp.value > 100) {
    return makeError('OUT_OF_RANGE', 'basicPercent', 'Basic % must be between 10% and 100%.');
  }
  const pf = parseNumberInput(pfPercent);
  if (!pf.valid || pf.value < 0 || pf.value > 50) {
    return makeError('OUT_OF_RANGE', 'pfPercent', 'PF % must be between 0% and 50%.');
  }
  const pt = parseNumberInput(professionalTax);
  if (!pt.valid || pt.value < 0 || pt.value > 50000) {
    return makeError('OUT_OF_RANGE', 'professionalTax', 'Professional tax must be between ₹0 and ₹50,000.');
  }
  const annualBasic = (ctc.value * bp.value) / 100;
  const employeePfAnnual = (annualBasic * pf.value) / 100;
  const totalDeductionsAnnual = employeePfAnnual + pt.value;
  const annualInHand = Math.max(0, ctc.value - totalDeductionsAnnual);
  const monthlyInHand = annualInHand / 12;
  return makeSuccess(
    { annualCtc: ctc.value, annualBasic, employeePfAnnual, professionalTax: pt.value, totalDeductionsAnnual, annualInHand, monthlyInHand },
    { formula: 'In-Hand = CTC - Employee PF - Professional Tax', assumptions: 'Estimate before income tax / TDS.' }
  );
}
