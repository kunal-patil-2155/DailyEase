/**
 * HRA Exemption Calculator Engine — Tax Year 2026–27
 * Income-tax Act, 2025 / Income-tax Rules, 2026.
 * HRA exemption is available only under the Optional Old Tax Regime.
 */

export function calculateHraExemption(input = {}) {
  const period = input.period === 'monthly' ? 'monthly' : 'annual';
  const mult = period === 'monthly' ? 12 : 1;
  const regime = input.regime === 'new' ? 'new' : 'old';
  const isMetro = Boolean(input.isMetro);

  const basic = Number(input.basicSalary || 0);
  const da = Number(input.da || 0);
  const commission = Number(input.commission || 0);
  const hraReceived = Number(input.hraReceived || 0);
  const rentPaid = Number(input.rentPaid || 0);

  for (const v of [basic, da, commission, hraReceived, rentPaid]) {
    if (!Number.isFinite(v) || v < 0) {
      return { ok: false, error: 'All salary, HRA, and rent values must be non-negative numbers.' };
    }
  }

  const annualBasic = basic * mult;
  const annualDa = da * mult;
  const annualCommission = commission * mult;
  const annualHra = hraReceived * mult;
  const annualRent = rentPaid * mult;
  const eligibleSalary = annualBasic + annualDa + annualCommission;

  if (regime === 'new') {
    return {
      ok: true,
      regime,
      period,
      eligibleSalary: Math.round(eligibleSalary),
      limit1: Math.round(annualHra),
      limit2: Math.round(Math.max(0, annualRent - 0.1 * eligibleSalary)),
      limit3: Math.round((isMetro ? 0.5 : 0.4) * eligibleSalary),
      exemptHra: 0,
      taxableHra: Math.round(annualHra),
      limitingFactor: 'Not eligible under New Tax Regime',
    };
  }

  const limit1 = annualHra;
  const limit2 = Math.max(0, annualRent - 0.1 * eligibleSalary);
  const limit3 = (isMetro ? 0.5 : 0.4) * eligibleSalary;

  const minVal = Math.min(limit1, limit2, limit3);
  const exemptHra = Math.round(minVal);
  const taxableHra = Math.max(0, Math.round(annualHra) - exemptHra);

  let limitingFactor = 'Actual HRA received';
  if (minVal === limit2 && limit2 < limit1 && limit2 <= limit3) {
    limitingFactor = 'Rent paid minus 10% of eligible salary';
  } else if (minVal === limit3 && limit3 < limit1 && limit3 < limit2) {
    limitingFactor = isMetro ? '50% of eligible salary (Metro)' : '40% of eligible salary (Non-Metro)';
  }

  return {
    ok: true,
    regime,
    period,
    eligibleSalary: Math.round(eligibleSalary),
    limit1: Math.round(limit1),
    limit2: Math.round(limit2),
    limit3: Math.round(limit3),
    exemptHra,
    taxableHra,
    limitingFactor,
  };
}
