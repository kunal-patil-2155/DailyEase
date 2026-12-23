import assert from 'node:assert/strict';
import test from 'node:test';
import { compareIncomeTax2026 } from '../../src/lib/calculators/income-tax-2026.js';

test('Tax Year 2026-27: Salaried ₹12,75,000 has ₹0 tax under New Regime (Section 202)', () => {
  const res = compareIncomeTax2026({ salary: 1275000, ageGroup: 'below60', isSalaried: true });
  assert.equal(res.ok, true);
  assert.equal(res.newRegime.standardDeduction, 75000);
  assert.equal(res.newRegime.taxableIncome, 1200000);
  assert.equal(res.newRegime.totalTax, 0);
  assert.equal(res.recommended, 'new');
});

test('Tax Year 2026-27: Marginal relief applies just above ₹12,00,000 taxable income', () => {
  const res = compareIncomeTax2026({ salary: 1285000, ageGroup: 'below60', isSalaried: true });
  assert.equal(res.ok, true);
  assert.equal(res.newRegime.taxableIncome, 1210000);
  assert.ok(res.newRegime.marginalRelief > 0, 'Expected marginal relief at ₹12.1L taxable');
  // Base tax before cess is capped at ₹10,000 + 4% cess = ₹10,400
  assert.equal(res.newRegime.totalTax, 10400);
});

test('Tax Year 2026-27: High deductions can make Old Regime cheaper', () => {
  const res = compareIncomeTax2026({
    salary: 1500000,
    ageGroup: 'below60',
    isSalaried: true,
    sec80c: 150000,
    sec80d: 50000,
    homeLoanInterest: 200000,
    nps80ccd1b: 50000,
    otherOldDeductions: 200000,
  });
  assert.equal(res.ok, true);
  assert.equal(res.recommended, 'old');
  assert.ok(res.oldRegime.totalTax < res.newRegime.totalTax);
});

test('Tax Year 2026-27: Zero income and invalid negative inputs', () => {
  const zero = compareIncomeTax2026({ salary: 0, otherIncome: 0 });
  assert.equal(zero.ok, true);
  assert.equal(zero.newRegime.totalTax, 0);
  assert.equal(zero.oldRegime.totalTax, 0);

  const neg = compareIncomeTax2026({ salary: -50000 });
  assert.equal(neg.ok, false);
});

test('Tax Year 2026-27: Surcharge marginal relief at ₹50L, ₹1Cr, ₹2Cr, and ₹5Cr thresholds', () => {
  // Just above ₹50,00,000 (₹50,10,000) under New Regime (non-salaried)
  const r50 = compareIncomeTax2026({ salary: 0, otherIncome: 5010000, isSalaried: false });
  assert.ok(r50.newRegime.surchargeMarginalRelief > 0, 'Expected surcharge marginal relief at ₹50.1L');

  // Exactly at ₹50,00,000 -> no surcharge
  const at50 = compareIncomeTax2026({ salary: 0, otherIncome: 5000000, isSalaried: false });
  assert.equal(at50.newRegime.surcharge, 0);

  // Just above ₹1,00,00,000 (₹1,00,10,000)
  const r1cr = compareIncomeTax2026({ salary: 0, otherIncome: 10010000, isSalaried: false });
  assert.ok(r1cr.newRegime.surchargeMarginalRelief > 0, 'Expected surcharge marginal relief at ₹1.001Cr');

  // Just above ₹2,00,00,000 (₹2,00,10,000)
  const r2cr = compareIncomeTax2026({ salary: 0, otherIncome: 20010000, isSalaried: false });
  assert.ok(r2cr.newRegime.surchargeMarginalRelief > 0, 'Expected surcharge marginal relief at ₹2.001Cr');

  // Just above ₹5,00,00,000 (₹5,00,10,000) under Old Regime (37% tier)
  const r5cr = compareIncomeTax2026({ salary: 0, otherIncome: 50010000, isSalaried: false });
  assert.ok(r5cr.oldRegime.surchargeMarginalRelief > 0, 'Expected Old Regime surcharge marginal relief at ₹5.001Cr');
});

test('Tax Year 2026-27: rejects deductions exceeding statutory limits', () => {
  assert.equal(compareIncomeTax2026({ salary: 1500000, sec80c: 200000 }).ok, false);
  assert.equal(compareIncomeTax2026({ salary: 1500000, sec80d: 120000 }).ok, false);
  assert.equal(compareIncomeTax2026({ salary: 1500000, homeLoanInterest: 250000 }).ok, false);
  assert.equal(compareIncomeTax2026({ salary: 1500000, nps80ccd1b: 60000 }).ok, false);
});
