import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { comparePdfDocuments, COMPARE_STATUS } from '../../src/lib/calculators/pdf-compare.js';

test('PDF Compare: identical PDFs report Unchanged and zero diffs', async () => {
  const pdf = await PDFDocument.create();
  pdf.setTitle('Doc v1');
  pdf.addPage([595, 842]).drawText('Line 1', { x: 40, y: 700, size: 12, color: rgb(0, 0, 0) });
  const bytes = new Uint8Array(await pdf.save());

  const res = await comparePdfDocuments(bytes, { name: 'a.pdf', size: bytes.length }, bytes, { name: 'b.pdf', size: bytes.length }, pdfjsLib);
  assert.equal(res.counts.unchanged, 1);
  assert.equal(res.metadataDiffs.length, 0);
  assert.equal(res.pages[0].status, COMPARE_STATUS.UNCHANGED);
});

test('PDF Compare: detects modified text, changed metadata, changed dimensions, and added/removed pages', async () => {
  const pdfA = await PDFDocument.create();
  pdfA.setTitle('Version A');
  pdfA.addPage([595, 842]).drawText('Original line', { x: 40, y: 700, size: 12, color: rgb(0, 0, 0) });
  const bytesA = new Uint8Array(await pdfA.save());

  const pdfB = await PDFDocument.create();
  pdfB.setTitle('Version B');
  pdfB.addPage([842, 595]).drawText('Updated line', { x: 40, y: 500, size: 12, color: rgb(0, 0, 0) });
  pdfB.addPage([595, 842]).drawText('New page 2', { x: 40, y: 700, size: 12, color: rgb(0, 0, 0) });
  const bytesB = new Uint8Array(await pdfB.save());

  const res = await comparePdfDocuments(bytesA, { name: 'a.pdf', size: bytesA.length }, bytesB, { name: 'b.pdf', size: bytesB.length }, pdfjsLib);
  assert.equal(res.metadataDiffs.length, 1);
  assert.equal(res.pages[0].status, COMPARE_STATUS.MODIFIED);
  assert.equal(res.pages[0].dimensionChanged, true);
  assert.equal(res.pages[1].status, COMPARE_STATUS.ADDED);

  // Reverse direction tests Removed page
  const rev = await comparePdfDocuments(bytesB, { name: 'b.pdf', size: bytesB.length }, bytesA, { name: 'a.pdf', size: bytesA.length }, pdfjsLib);
  assert.equal(rev.pages[1].status, COMPARE_STATUS.REMOVED);
});

test('PDF Compare: image-only PDFs report Unable to compare', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const pdf = await PDFDocument.create();
  const p = pdf.addPage([400, 400]);
  p.drawImage(await pdf.embedPng(png), { x: 10, y: 10, width: 100, height: 100 });
  const bytes = new Uint8Array(await pdf.save());

  const res = await comparePdfDocuments(bytes, { name: 'a.pdf', size: bytes.length }, bytes, { name: 'b.pdf', size: bytes.length }, pdfjsLib);
  assert.equal(res.pages[0].status, COMPARE_STATUS.UNABLE);
});

test('PDF Compare: rejects malformed PDF bytes', async () => {
  const bad = new Uint8Array([1, 2, 3, 4]);
  await assert.rejects(() => comparePdfDocuments(bad, { name: 'bad.pdf', size: 4 }, bad, { name: 'bad2.pdf', size: 4 }, pdfjsLib), /InvalidPDFException|Invalid PDF/i);
});
