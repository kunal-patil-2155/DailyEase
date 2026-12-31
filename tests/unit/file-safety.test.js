import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateImageFile,
  validateImageDimensions,
  validatePdfFile,
  validatePdfPageCount,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  MAX_PDF_PAGES,
} from '../../src/lib/calculators/file-safety.js';

test('File Safety: validates image files and rejects empty/oversized/unsupported', () => {
  assert.equal(validateImageFile({ name: 'photo.jpg', type: 'image/jpeg', size: 1024 }).ok, true);
  assert.equal(validateImageFile({ name: 'empty.png', type: 'image/png', size: 0 }).ok, false);
  assert.equal(validateImageFile({ name: 'huge.png', type: 'image/png', size: MAX_IMAGE_BYTES + 1 }).ok, false);
  assert.equal(validateImageFile({ name: 'doc.exe', type: 'application/octet-stream', size: 500 }).ok, false);
});

test('File Safety: validates image dimensions and 40 MP limit', () => {
  assert.equal(validateImageDimensions(1920, 1080).ok, true);
  assert.equal(validateImageDimensions(8000, 6000).ok, false); // 48 MP > 40 MP
  assert.equal(validateImageDimensions(0, 100).ok, false);
});

test('File Safety: validates PDF files and page-count limits', () => {
  assert.equal(validatePdfFile({ name: 'doc.pdf', type: 'application/pdf', size: 2048 }).ok, true);
  assert.equal(validatePdfFile({ name: 'empty.pdf', type: 'application/pdf', size: 0 }).ok, false);
  assert.equal(validatePdfFile({ name: 'huge.pdf', type: 'application/pdf', size: MAX_PDF_BYTES + 1 }).ok, false);
  assert.equal(validatePdfPageCount(10).ok, true);
  assert.equal(validatePdfPageCount(MAX_PDF_PAGES + 1).ok, false);
});

test('File Safety: validates image and PDF batch limits', async () => {
  const { validateImageBatch, validatePdfBatch } = await import('../../src/lib/calculators/file-safety.js');
  const okImg = { name: 'a.jpg', type: 'image/jpeg', size: 1024 };
  assert.equal(validateImageBatch([okImg]).ok, true);
  assert.equal(validateImageBatch([]).ok, false);
  assert.equal(validateImageBatch(Array(31).fill(okImg)).ok, false);

  const okPdf = { name: 'a.pdf', type: 'application/pdf', size: 1024 };
  assert.equal(validatePdfBatch([okPdf]).ok, true);
  assert.equal(validatePdfBatch([]).ok, false);
  assert.equal(validatePdfBatch(Array(21).fill(okPdf)).ok, false);
});

test('File Safety: empty MIME PDF validation requires .pdf extension', () => {
  assert.equal(validatePdfFile({ name: 'scan.pdf', type: '', size: 1024 }).ok, true);
  assert.equal(validatePdfFile({ name: 'notes.txt', type: '', size: 1024 }).ok, false);
});

test('File Safety: batch validators enforce total byte limits', async () => {
  const { validateImageBatch, validatePdfBatch, MAX_BATCH_IMAGE_BYTES, MAX_BATCH_PDF_BYTES } = await import('../../src/lib/calculators/file-safety.js');
  const bigImg = { name: 'big.jpg', type: 'image/jpeg', size: 20 * 1024 * 1024 };
  assert.equal(validateImageBatch(Array(6).fill(bigImg)).ok, false); // 120 MB > 100 MB
  const bigPdf = { name: 'big.pdf', type: 'application/pdf', size: 40 * 1024 * 1024 };
  assert.equal(validatePdfBatch(Array(4).fill(bigPdf)).ok, false); // 160 MB > 150 MB
  assert.ok(MAX_BATCH_IMAGE_BYTES === 100 * 1024 * 1024);
  assert.ok(MAX_BATCH_PDF_BYTES === 150 * 1024 * 1024);
});
