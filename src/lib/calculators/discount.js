import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

/**
 * Discount Calculator supporting:
 * - 'byPercent': Original Price + Discount % -> Discount Amount & Final Price
 * - 'byFinalPrice': Original Price + Final Price -> Discount Amount & Discount %
 * @param {Object} input
 * @param {'byPercent'|'byFinalPrice'} [input.mode='byPercent']
 * @param {number|string} input.originalPrice
 * @param {number|string} [input.discountPercent]
 * @param {number|string} [input.finalPrice]
 */
export function calculateDiscount({ mode = 'byPercent', originalPrice, discountPercent, finalPrice }) {
  if (mode !== 'byPercent' && mode !== 'byFinalPrice') {
    return makeError('UNSUPPORTED_OPERATION', 'mode', 'Unsupported discount calculation mode.');
  }

  const orig = parseNumberInput(originalPrice);
  if (!orig.valid) {
    return makeError(orig.code, 'originalPrice', 'Enter a valid original price.');
  }
  if (orig.value <= 0 || orig.value > 1e12) {
    return makeError('OUT_OF_RANGE', 'originalPrice', 'Original price must be greater than 0.');
  }

  if (mode === 'byPercent') {
    const discPct = parseNumberInput(discountPercent);
    if (!discPct.valid) {
      return makeError(discPct.code, 'discountPercent', 'Enter a valid discount percentage.');
    }
    if (discPct.value < 0 || discPct.value > 100) {
      return makeError('OUT_OF_RANGE', 'discountPercent', 'Discount percentage must be between 0% and 100%.');
    }

    const discountAmount = (orig.value * discPct.value) / 100;
    const computedFinal = orig.value - discountAmount;

    return makeSuccess(
      {
        mode,
        originalPrice: orig.value,
        discountPercent: discPct.value,
        discountAmount,
        finalPrice: computedFinal,
        savings: discountAmount,
      },
      {
        formula: 'Discount = Original × (Percent / 100); Final = Original - Discount',
        assumptions: 'Single-tier discount before applicable taxes.',
      }
    );
  }

  // mode === 'byFinalPrice'
  const fin = parseNumberInput(finalPrice);
  if (!fin.valid) {
    return makeError(fin.code, 'finalPrice', 'Enter a valid final selling price.');
  }
  if (fin.value < 0 || fin.value > orig.value) {
    return makeError(
      'OUT_OF_RANGE',
      'finalPrice',
      'Final price must be between 0 and the original price.'
    );
  }

  const discountAmount = orig.value - fin.value;
  const computedPercent = (discountAmount / orig.value) * 100;

  return makeSuccess(
    {
      mode,
      originalPrice: orig.value,
      discountPercent: computedPercent,
      discountAmount,
      finalPrice: fin.value,
      savings: discountAmount,
    },
    {
      formula: 'Discount % = ((Original - Final) / Original) × 100',
      assumptions: 'Single-tier discount before applicable taxes.',
    }
  );
}
