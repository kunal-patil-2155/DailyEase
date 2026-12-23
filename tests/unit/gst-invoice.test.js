import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateGstInvoice, validateGstin } from '../../src/lib/calculators/gst-invoice.js';

test('GST Invoice: intra-state CGST + SGST with multiple rates and discount', () => {
  const res = calculateGstInvoice({
    sellerState: 'Maharashtra',
    placeOfSupply: 'Maharashtra',
    sellerGstin: '27AABCU9603R1ZM',
    items: [
      { description: 'Service A', qty: 2, unitPrice: 1000, discount: 200, gstRate: 18 },
      { description: 'Item B', qty: 1, unitPrice: 500, discount: 0, gstRate: 5 },
    ],
  });
  assert.equal(res.ok, true);
  assert.equal(res.isInterState, false);
  assert.equal(res.subtotal, 2300);
  // 1800 * 18% = 324 (162+162); 500 * 5% = 25 (12.5+12.5)
  assert.equal(res.totalCgst, 174.5);
  assert.equal(res.totalSgst, 174.5);
  assert.equal(res.totalIgst, 0);
  assert.equal(res.grandTotal, 2649);
});

test('GST Invoice: inter-state IGST and zero-rated item', () => {
  const res = calculateGstInvoice({
    sellerState: 'Maharashtra',
    placeOfSupply: 'Karnataka',
    items: [
      { description: 'Service A', qty: 1, unitPrice: 1000, gstRate: 18 },
      { description: 'Exempt Item', qty: 1, unitPrice: 500, gstRate: 0 },
    ],
  });
  assert.equal(res.ok, true);
  assert.equal(res.isInterState, true);
  assert.equal(res.totalIgst, 180);
  assert.equal(res.totalCgst, 0);
  assert.equal(res.grandTotal, 1680);
});

test('GST Invoice: rejects invalid GSTIN format', () => {
  assert.equal(validateGstin('INVALID123').ok, false);
  assert.equal(validateGstin('').ok, true);
});

import { normalizeState } from '../../src/lib/calculators/gst-invoice.js';

test('GST Invoice: normalizes state aliases and rejects discount exceeding gross', () => {
  assert.equal(normalizeState('MH'), 'maharashtra');
  const intra = calculateGstInvoice({
    sellerState: 'MH',
    placeOfSupply: 'Maharashtra',
    items: [{ description: 'Item', qty: 1, unitPrice: 1000, gstRate: 18 }],
  });
  assert.equal(intra.ok, true);
  assert.equal(intra.isInterState, false);

  const badDisc = calculateGstInvoice({
    sellerState: 'Maharashtra',
    placeOfSupply: 'Maharashtra',
    items: [{ description: 'Item', qty: 1, unitPrice: 500, discount: 600, gstRate: 18 }],
  });
  assert.equal(badDisc.ok, false);
});
