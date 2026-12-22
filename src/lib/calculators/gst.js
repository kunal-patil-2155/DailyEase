import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

/**
 * Calculate Indian GST (Exclusive or Inclusive, Intra-state or Inter-state).
 * @param {Object} input
 * @param {number|string} input.amount
 * @param {number|string} input.gstRate
 * @param {'exclusive'|'inclusive'} [input.mode='exclusive']
 * @param {'intra'|'inter'} [input.supplyType='intra']
 */
export function calculateGst({ amount, gstRate, mode = 'exclusive', supplyType = 'intra' }) {
  const amt = parseNumberInput(amount);
  if (!amt.valid) {
    return makeError(amt.code, 'amount', 'Enter a valid amount.');
  }
  if (amt.value <= 0 || amt.value > 1e12) {
    return makeError('OUT_OF_RANGE', 'amount', 'Amount must be greater than 0.');
  }

  const rate = parseNumberInput(gstRate);
  if (!rate.valid) {
    return makeError(rate.code, 'gstRate', 'Enter a valid GST rate.');
  }
  if (rate.value < 0 || rate.value > 100) {
    return makeError('OUT_OF_RANGE', 'gstRate', 'GST rate must be between 0% and 100%.');
  }

  if (mode !== 'exclusive' && mode !== 'inclusive') {
    return makeError('UNSUPPORTED_OPERATION', 'mode', 'Mode must be exclusive or inclusive.');
  }
  if (supplyType !== 'intra' && supplyType !== 'inter') {
    return makeError('UNSUPPORTED_OPERATION', 'supplyType', 'Supply type must be intra or inter.');
  }

  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

  let netAmount;
  let gstAmount;
  let totalAmount;

  if (mode === 'exclusive') {
    netAmount = amt.value;
    gstAmount = round2(amt.value * (rate.value / 100));
    totalAmount = round2(netAmount + gstAmount);
  } else {
    totalAmount = amt.value;
    const rawNet = amt.value / (1 + rate.value / 100);
    gstAmount = round2(totalAmount - rawNet);
    netAmount = round2(totalAmount - gstAmount);
  }

  const cgst = supplyType === 'intra' ? round2(gstAmount / 2) : 0;
  const sgst = supplyType === 'intra' ? round2(gstAmount - cgst) : 0;
  const igst = supplyType === 'inter' ? gstAmount : 0;

  return makeSuccess(
    {
      netAmount,
      gstAmount,
      cgst,
      sgst,
      igst,
      totalAmount,
      gstRate: rate.value,
      mode,
      supplyType,
    },
    {
      formula:
        mode === 'exclusive'
          ? 'GST = Amount × (Rate / 100)'
          : 'Net = Amount / (1 + Rate / 100)',
      assumptions: 'Calculates tax from the rate supplied by the user; does not determine legal GST slab applicability.',
    }
  );
}
