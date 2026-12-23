/**
 * GST Invoice Calculation & Validation Engine (India)
 * Supports Intra-state (CGST + SGST) and Inter-state (IGST) based on Seller State vs Place of Supply.
 */

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const STATE_ALIASES = {
  mh: 'maharashtra',
  ka: 'karnataka',
  dl: 'delhi',
  tn: 'tamil nadu',
  gj: 'gujarat',
  up: 'uttar pradesh',
  wb: 'west bengal',
  rj: 'rajasthan',
  ts: 'telangana',
  tg: 'telangana',
  ap: 'andhra pradesh',
  kl: 'kerala',
  mp: 'madhya pradesh',
  hr: 'haryana',
  pb: 'punjab',
  br: 'bihar',
  or: 'odisha',
  od: 'odisha',
};

export function normalizeState(state) {
  const cleaned = String(state || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return STATE_ALIASES[cleaned] || cleaned;
}

export function validateGstin(gstin) {
  const raw = String(gstin || '').trim().toUpperCase();
  if (!raw) return { ok: true, value: '' }; // optional
  if (!GSTIN_REGEX.test(raw)) {
    return { ok: false, error: 'Invalid 15-character GSTIN format (e.g. 27AABCU9603R1ZM).' };
  }
  return { ok: true, value: raw };
}

export function calculateGstInvoice(input = {}) {
  const sellerState = normalizeState(input.sellerState);
  const placeOfSupply = normalizeState(input.placeOfSupply);
  if (!sellerState || !placeOfSupply) {
    return { ok: false, error: 'Seller state and Place of supply are required.' };
  }

  const sellerGstinCheck = validateGstin(input.sellerGstin);
  if (!sellerGstinCheck.ok) return { ok: false, error: `Seller GSTIN: ${sellerGstinCheck.error}` };
  const buyerGstinCheck = validateGstin(input.buyerGstin);
  if (!buyerGstinCheck.ok) return { ok: false, error: `Buyer GSTIN: ${buyerGstinCheck.error}` };

  const items = Array.isArray(input.items) ? input.items : [];
  if (items.length === 0) {
    return { ok: false, error: 'Add at least one invoice item.' };
  }

  const isInterState = sellerState !== placeOfSupply;
  const computedItems = [];
  let subtotal = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;

  for (const item of items) {
    const qty = Number(item.qty || 0);
    const unitPrice = Number(item.unitPrice || 0);
    const discount = Number(item.discount || 0);
    const gstRate = Number(item.gstRate || 0);

    if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(unitPrice) || unitPrice < 0 || !Number.isFinite(discount) || discount < 0 || !Number.isFinite(gstRate) || gstRate < 0) {
      return { ok: false, error: 'Item quantity must be > 0 and prices/discounts/rates must be non-negative.' };
    }

    const gross = round2(qty * unitPrice);
    if (discount > gross) {
      return { ok: false, error: `Discount (₹${discount}) cannot exceed line gross value (₹${gross}).` };
    }

    const taxableValue = round2(gross - discount);
    const taxAmt = round2((taxableValue * gstRate) / 100);
    const cgst = isInterState ? 0 : round2(taxAmt / 2);
    const sgst = isInterState ? 0 : round2(taxAmt - cgst);
    const igst = isInterState ? taxAmt : 0;
    const lineTotal = round2(taxableValue + cgst + sgst + igst);

    subtotal = round2(subtotal + taxableValue);
    totalCgst = round2(totalCgst + cgst);
    totalSgst = round2(totalSgst + sgst);
    totalIgst = round2(totalIgst + igst);

    computedItems.push({
      description: String(item.description || 'Item').trim(),
      hsn: String(item.hsn || '').trim(),
      qty,
      unit: String(item.unit || 'Nos').trim(),
      unitPrice,
      discount,
      gstRate,
      taxableValue,
      cgst,
      sgst,
      igst,
      lineTotal,
    });
  }

  const totalTax = round2(totalCgst + totalSgst + totalIgst);
  const grandTotal = round2(subtotal + totalTax);

  return {
    ok: true,
    isInterState,
    supplyType: isInterState ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)',
    sellerGstin: sellerGstinCheck.value,
    buyerGstin: buyerGstinCheck.value,
    items: computedItems,
    subtotal,
    totalCgst,
    totalSgst,
    totalIgst,
    totalTax,
    grandTotal,
  };
}
