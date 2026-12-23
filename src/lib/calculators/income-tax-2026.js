/**
 * Indian Income Tax Regime Comparator Engine — Tax Year 2026–27
 * Income-tax Act, 2025 (effective 1 April 2026):
 * - Default New Regime: Section 202
 * - Optional Old Regime: Applicable First Schedule provisions
 * Scope: Resident individual taxpayers with normal slab-rate income.
 */

export const TAX_YEAR_2026_RULES = {
  taxYear: '2026–27',
  cessRate: 0.04,
  newRegime: {
    standardDeductionSalaried: 75000,
    rebateLimit: 1200000,
    maxRebate: 60000,
    slabs: [
      { upTo: 400000, rate: 0 },
      { upTo: 800000, rate: 0.05 },
      { upTo: 1200000, rate: 0.1 },
      { upTo: 1600000, rate: 0.15 },
      { upTo: 2000000, rate: 0.2 },
      { upTo: 2400000, rate: 0.25 },
      { upTo: Infinity, rate: 0.3 },
    ],
    surchargeSlabs: [
      { above: 20000000, rate: 0.25 },
      { above: 10000000, rate: 0.15 },
      { above: 5000000, rate: 0.1 },
    ],
  },
  oldRegime: {
    standardDeductionSalaried: 50000,
    rebateLimit: 500000,
    maxRebate: 12500,
    slabsByAge: {
      below60: [
        { upTo: 250000, rate: 0 },
        { upTo: 500000, rate: 0.05 },
        { upTo: 1000000, rate: 0.2 },
        { upTo: Infinity, rate: 0.3 },
      ],
      senior: [
        { upTo: 300000, rate: 0 },
        { upTo: 500000, rate: 0.05 },
        { upTo: 1000000, rate: 0.2 },
        { upTo: Infinity, rate: 0.3 },
      ],
      superSenior: [
        { upTo: 500000, rate: 0 },
        { upTo: 1000000, rate: 0.2 },
        { upTo: Infinity, rate: 0.3 },
      ],
    },
    surchargeSlabs: [
      { above: 50000000, rate: 0.37 },
      { above: 20000000, rate: 0.25 },
      { above: 10000000, rate: 0.15 },
      { above: 5000000, rate: 0.1 },
    ],
  },
};

function computeSlabTax(taxableIncome, slabs) {
  let tax = 0;
  let prev = 0;
  for (const slab of slabs) {
    if (taxableIncome <= prev) break;
    const upper = Math.min(taxableIncome, slab.upTo);
    tax += (upper - prev) * slab.rate;
    prev = slab.upTo;
  }
  return Math.round(tax);
}

function getSurchargeInfo(taxableIncome, surchargeSlabs) {
  for (let i = 0; i < surchargeSlabs.length; i++) {
    const s = surchargeSlabs[i];
    if (taxableIncome > s.above) {
      const prevRate = i + 1 < surchargeSlabs.length ? surchargeSlabs[i + 1].rate : 0;
      return { rate: s.rate, threshold: s.above, prevRate };
    }
  }
  return { rate: 0, threshold: 0, prevRate: 0 };
}

function computeSurchargeWithRelief(taxableIncome, baseTax, slabs, surchargeSlabs) {
  const { rate, threshold, prevRate } = getSurchargeInfo(taxableIncome, surchargeSlabs);
  if (rate === 0) return { surcharge: 0, surchargeMarginalRelief: 0 };
  const rawSurcharge = Math.round(baseTax * rate);
  const taxWithSurcharge = baseTax + rawSurcharge;
  const baseTaxAtThreshold = computeSlabTax(threshold, slabs);
  const taxAtThreshold = baseTaxAtThreshold + Math.round(baseTaxAtThreshold * prevRate);
  const maxAllowed = taxAtThreshold + (taxableIncome - threshold);
  if (taxWithSurcharge > maxAllowed) {
    const relief = taxWithSurcharge - maxAllowed;
    return { surcharge: Math.max(0, rawSurcharge - relief), surchargeMarginalRelief: relief };
  }
  return { surcharge: rawSurcharge, surchargeMarginalRelief: 0 };
}

/**
 * Compare Old vs New Tax Regime for Tax Year 2026–27.
 * @param {object} input
 * @returns {{ ok: boolean, error?: string, newRegime?: object, oldRegime?: object, recommended?: string, savings?: number }}
 */
export function compareIncomeTax2026(input = {}) {
  const salary = Number(input.salary || 0);
  const otherIncome = Number(input.otherIncome || 0);
  const ageGroup = input.ageGroup || 'below60';
  const isSalaried = input.isSalaried !== false;

  const sec80c = Number(input.sec80c || 0);
  const sec80d = Number(input.sec80d || 0);
  const homeLoanInterest = Number(input.homeLoanInterest || 0);
  const nps80ccd1b = Number(input.nps80ccd1b || 0);
  const otherOldDeductions = Number(input.otherOldDeductions || 0);

  for (const v of [salary, otherIncome, sec80c, sec80d, homeLoanInterest, nps80ccd1b, otherOldDeductions]) {
    if (!Number.isFinite(v) || v < 0) {
      return { ok: false, error: 'All income and deduction values must be non-negative numbers.' };
    }
  }
  if (sec80c > 150000) return { ok: false, error: 'Section 80C deduction cannot exceed ₹1,50,000.' };
  if (sec80d > 100000) return { ok: false, error: 'Section 80D deduction cannot exceed ₹1,00,000 (self + senior parents).' };
  if (homeLoanInterest > 200000) return { ok: false, error: 'Home loan interest (Sec. 24b) cannot exceed ₹2,00,000.' };
  if (nps80ccd1b > 50000) return { ok: false, error: 'NPS 80CCD(1B) deduction cannot exceed ₹50,000.' };
  if (!TAX_YEAR_2026_RULES.oldRegime.slabsByAge[ageGroup]) {
    return { ok: false, error: 'Invalid age category.' };
  }

  const grossIncome = salary + otherIncome;

  // 1. New Regime (Section 202)
  const newStdDed = isSalaried ? Math.min(salary, TAX_YEAR_2026_RULES.newRegime.standardDeductionSalaried) : 0;
  const newTaxable = Math.max(0, grossIncome - newStdDed);
  let newBaseTax = computeSlabTax(newTaxable, TAX_YEAR_2026_RULES.newRegime.slabs);
  let newRebate = 0;
  let newMarginalRelief = 0;

  if (newTaxable <= TAX_YEAR_2026_RULES.newRegime.rebateLimit) {
    newRebate = Math.min(newBaseTax, TAX_YEAR_2026_RULES.newRegime.maxRebate);
    newBaseTax -= newRebate;
  } else {
    const excess = newTaxable - TAX_YEAR_2026_RULES.newRegime.rebateLimit;
    if (newBaseTax > excess) {
      newMarginalRelief = newBaseTax - excess;
      newBaseTax = excess;
    }
  }

  const { surcharge: newSurcharge, surchargeMarginalRelief: newSurchargeRelief } = computeSurchargeWithRelief(
    newTaxable,
    newBaseTax,
    TAX_YEAR_2026_RULES.newRegime.slabs,
    TAX_YEAR_2026_RULES.newRegime.surchargeSlabs
  );
  const newCess = Math.round((newBaseTax + newSurcharge) * TAX_YEAR_2026_RULES.cessRate);
  const newTotalTax = newBaseTax + newSurcharge + newCess;

  // 2. Old Regime
  const oldStdDed = isSalaried ? Math.min(salary, TAX_YEAR_2026_RULES.oldRegime.standardDeductionSalaried) : 0;
  const oldChapter6Deductions = sec80c + sec80d + homeLoanInterest + nps80ccd1b + otherOldDeductions;
  const oldTotalDeductions = oldStdDed + oldChapter6Deductions;
  const oldTaxable = Math.max(0, grossIncome - oldTotalDeductions);
  let oldBaseTax = computeSlabTax(oldTaxable, TAX_YEAR_2026_RULES.oldRegime.slabsByAge[ageGroup]);
  let oldRebate = 0;
  if (oldTaxable <= TAX_YEAR_2026_RULES.oldRegime.rebateLimit) {
    oldRebate = Math.min(oldBaseTax, TAX_YEAR_2026_RULES.oldRegime.maxRebate);
    oldBaseTax -= oldRebate;
  }
  const { surcharge: oldSurcharge, surchargeMarginalRelief: oldSurchargeRelief } = computeSurchargeWithRelief(
    oldTaxable,
    oldBaseTax,
    TAX_YEAR_2026_RULES.oldRegime.slabsByAge[ageGroup],
    TAX_YEAR_2026_RULES.oldRegime.surchargeSlabs
  );
  const oldCess = Math.round((oldBaseTax + oldSurcharge) * TAX_YEAR_2026_RULES.cessRate);
  const oldTotalTax = oldBaseTax + oldSurcharge + oldCess;

  const recommended = newTotalTax <= oldTotalTax ? 'new' : 'old';
  const savings = Math.abs(oldTotalTax - newTotalTax);

  return {
    ok: true,
    grossIncome,
    newRegime: {
      standardDeduction: newStdDed,
      taxableIncome: newTaxable,
      slabTax: newBaseTax + newRebate + newMarginalRelief,
      rebate: newRebate,
      marginalRelief: newMarginalRelief,
      surcharge: newSurcharge,
      surchargeMarginalRelief: newSurchargeRelief,
      cess: newCess,
      totalTax: newTotalTax,
    },
    oldRegime: {
      standardDeduction: oldStdDed,
      totalDeductions: oldTotalDeductions,
      taxableIncome: oldTaxable,
      slabTax: oldBaseTax + oldRebate,
      rebate: oldRebate,
      surcharge: oldSurcharge,
      surchargeMarginalRelief: oldSurchargeRelief,
      cess: oldCess,
      totalTax: oldTotalTax,
    },
    recommended,
    savings,
  };
}
