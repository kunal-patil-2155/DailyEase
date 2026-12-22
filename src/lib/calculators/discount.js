import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

const MODES = ['byPercent', 'byFinalPrice', 'flat', 'stacked'];

/**
 * Discount Calculator supporting:
 * - 'byPercent': Original Price + Discount %
 * - 'byFinalPrice': Original Price + Final Price
 * - 'flat': Original Price + Flat ₹ Discount
 * - 'stacked': Original Price + Sequential Discount 1 % + Discount 2 %
 * Optional gstRate (0..100) applied to final discounted price.
 */
export function calculateDiscount({
  mode = 'byPercent',
  originalPrice,
  discountPercent,
  secondDiscountPercent = 0,
  flatDiscount,
  finalPrice,
  gstRate = 0,
}) {
  if (!MODES.includes(mode)) {
    return makeError('UNSUPPORTED_OPERATION', 'mode', 'Unsupported discount calculation mode.');
  }

  const orig = parseNumberInput(originalPrice);
  if (!orig.valid) {
    return makeError(orig.code, 'originalPrice', 'Enter a valid original price.');
  }
  if (orig.value <= 0 || orig.value > 1e12) {
    return makeError('OUT_OF_RANGE', 'originalPrice', 'Original price must be greater than 0.');
  }

  let gstPct = 0;
  if (gstRate !== undefined && gstRate !== null && gstRate !== '') {
    const g = parseNumberInput(gstRate);
    if (!g.valid) {
      return makeError(g.code, 'gstRate', 'Enter a valid GST percentage.');
    }
    if (g.value < 0 || g.value > 100) {
      return makeError('OUT_OF_RANGE', 'gstRate', 'GST percentage must be between 0% and 100%.');
    }
    gstPct = g.value;
  }

  let discountAmount = 0;
  let computedPercent = 0;
  let computedFinal = 0;

  if (mode === 'byPercent') {
    const discPct = parseNumberInput(discountPercent);
    if (!discPct.valid) {
      return makeError(discPct.code, 'discountPercent', 'Enter a valid discount percentage.');
    }
    if (discPct.value < 0 || discPct.value > 100) {
      return makeError('OUT_OF_RANGE', 'discountPercent', 'Discount percentage must be between 0% and 100%.');
    }
    discountAmount = (orig.value * discPct.value) / 100;
    computedFinal = orig.value - discountAmount;
    computedPercent = discPct.value;
  } else if (mode === 'byFinalPrice') {
    const fin = parseNumberInput(finalPrice);
    if (!fin.valid) {
      return makeError(fin.code, 'finalPrice', 'Enter a valid final selling price.');
    }
    if (fin.value < 0 || fin.value > orig.value) {
      return makeError('OUT_OF_RANGE', 'finalPrice', 'Final price must be between 0 and the original price.');
    }
    discountAmount = orig.value - fin.value;
    computedPercent = (discountAmount / orig.value) * 100;
    computedFinal = fin.value;
  } else if (mode === 'flat') {
    const flat = parseNumberInput(flatDiscount);
    if (!flat.valid) {
      return makeError(flat.code, 'flatDiscount', 'Enter a valid flat discount amount.');
    }
    if (flat.value < 0 || flat.value > orig.value) {
      return makeError('OUT_OF_RANGE', 'flatDiscount', 'Flat discount must be between ₹0 and the original price.');
    }
    discountAmount = flat.value;
    computedFinal = orig.value - discountAmount;
    computedPercent = (discountAmount / orig.value) * 100;
  } else {
    // mode === 'stacked'
    const d1 = parseNumberInput(discountPercent);
    if (!d1.valid) {
      return makeError(d1.code, 'discountPercent', 'Enter a valid first discount percentage.');
    }
    if (d1.value < 0 || d1.value > 100) {
      return makeError('OUT_OF_RANGE', 'discountPercent', 'First discount must be between 0% and 100%.');
    }
    const d2 = parseNumberInput(secondDiscountPercent);
    if (!d2.valid) {
      return makeError(d2.code, 'secondDiscountPercent', 'Enter a valid second discount percentage.');
    }
    if (d2.value < 0 || d2.value > 100) {
      return makeError('OUT_OF_RANGE', 'secondDiscountPercent', 'Second discount must be between 0% and 100%.');
    }
    const afterFirst = orig.value * (1 - d1.value / 100);
    computedFinal = afterFirst * (1 - d2.value / 100);
    discountAmount = orig.value - computedFinal;
    computedPercent = (discountAmount / orig.value) * 100;
  }

  const gstAmount = (computedFinal * gstPct) / 100;
  const finalWithGst = computedFinal + gstAmount;

  return makeSuccess(
    {
      mode,
      originalPrice: orig.value,
      discountPercent: computedPercent,
      discountAmount,
      finalPrice: computedFinal,
      savings: discountAmount,
      gstRate: gstPct,
      gstAmount,
      finalWithGst,
    },
    {
      formula:
        mode === 'stacked'
          ? 'Final = Original × (1 - d1/100) × (1 - d2/100)'
          : 'Final = Original - Discount',
      assumptions: 'Optional GST is applied to the discounted selling price.',
    }
  );
}
