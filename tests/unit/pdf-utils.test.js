import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parsePageRanges,
  reorderItems,
  validatePdfOutput,
} from '../../src/lib/calculators/pdf-utils.js';

test('PDF Utils: parses valid 1-based page ranges into 0-based indices', () => {
  assert.deepEqual(parsePageRanges('1, 3-5', 6), [0, 2, 3, 4]);
  assert.deepEqual(parsePageRanges('2', 3), [1]);
  assert.equal(parsePageRanges('0', 5), null);
  assert.equal(parsePageRanges('4-2', 5), null);
  assert.equal(parsePageRanges('1-10', 5), null);
  assert.equal(parsePageRanges('abc', 5), null);
});

test('PDF Utils: reorders items safely without mutating source array', () => {
  const src = ['a', 'b', 'c'];
  assert.deepEqual(reorderItems(src, 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(reorderItems(src, 0, 1), ['b', 'a', 'c']);
  assert.deepEqual(reorderItems(src, 2, 1), ['a', 'c', 'b']);
  assert.deepEqual(src, ['a', 'b', 'c']);
});

test('PDF Utils: validates %PDF- header', () => {
  assert.equal(validatePdfOutput(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31])), true);
  assert.equal(validatePdfOutput(new Uint8Array([1, 2, 3])), false);
});

import { rotatePageAngle } from '../../src/lib/calculators/pdf-utils.js';

test('PDF Utils: rotatePageAngle normalizes 0/90/180/270 rotations', () => {
  assert.equal(rotatePageAngle(0, 90), 90);
  assert.equal(rotatePageAngle(270, 90), 0);
  assert.equal(rotatePageAngle(0, -90), 270);
});

test('PDF Utils: formatPdfError maps encrypted and malformed errors', async () => {
  const { formatPdfError } = await import('../../src/lib/calculators/pdf-utils.js');
  assert.match(formatPdfError(new Error('Input document to PDFDocument.load is encrypted')), /password-protected/i);
  assert.match(formatPdfError({ name: 'PasswordException', message: 'No password given' }), /password-protected/i);
  assert.match(formatPdfError({ name: 'InvalidPDFException', message: 'Invalid PDF structure' }), /not a valid or readable PDF/i);
});

test('PDF Utils: parsePageRanges preserves user-entered order and deduplicates', () => {
  assert.deepEqual(parsePageRanges('5, 1-3, 2', 6), [4, 0, 1, 2]);
});

test('PDF Utils: cleanup helpers handle null/mocked resources safely', async () => {
  const { destroyPdfJsDoc, releaseCanvas, revokeObjectUrls } = await import('../../src/lib/calculators/pdf-utils.js');
  let destroyed = false;
  await destroyPdfJsDoc({ destroy: async () => { destroyed = true; } });
  assert.equal(destroyed, true);
  await destroyPdfJsDoc(null);

  const mockCanvas = { width: 800, height: 600 };
  releaseCanvas(mockCanvas);
  assert.equal(mockCanvas.width, 0);
  assert.equal(mockCanvas.height, 0);

  revokeObjectUrls(null);
  revokeObjectUrls([]);
});

test('PDF Utils: buildZipEntryName and createStoredZip produce valid ZIP archives', async () => {
  const { buildZipEntryName, createStoredZip } = await import('../../src/lib/calculators/pdf-utils.js');
  assert.equal(buildZipEntryName('My Report.pdf', 1, 'jpg'), 'My-Report-page-001.jpg');
  assert.equal(buildZipEntryName('', 12, 'png'), 'document-page-012.png');

  const zip = createStoredZip([
    { name: 'page-001.jpg', data: new Uint8Array([1, 2, 3, 4]) },
    { name: 'page-002.jpg', data: new Uint8Array([5, 6]) },
  ]);
  // Local file header signature PK\x03\x04
  assert.equal(zip[0], 0x50);
  assert.equal(zip[1], 0x4b);
  assert.equal(zip[2], 0x03);
  assert.equal(zip[3], 0x04);
  assert.throws(() => createStoredZip([]), /No files/i);
});
