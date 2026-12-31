import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { inspectPdfHealth, HEALTH_LABELS } from '../../src/lib/calculators/pdf-health.js';

test('PDF Health: reports Healthy for valid PDF with metadata and extractable text', async () => {
  const pdf = await PDFDocument.create();
  pdf.setTitle('Sample Report');
  pdf.setAuthor('DailyEase');
  const p1 = pdf.addPage([595, 842]);
  p1.drawText('Hello World '.repeat(40), { x: 40, y: 700, size: 12, color: rgb(0, 0, 0) });
  const bytes = await pdf.save();

  const report = await inspectPdfHealth(new Uint8Array(bytes), { name: 'healthy.pdf', size: bytes.length }, pdfjsLib);
  assert.equal(report.status, HEALTH_LABELS.HEALTHY);
  assert.equal(report.documentInfo.pageCount, 1);
  assert.equal(report.documentInfo.title, 'Sample Report');
  assert.equal(report.pages[0].hasText, true);
  assert.equal(report.pages[0].orientation, 'Portrait');
});

test('PDF Health: detects mixed page sizes, missing metadata, image-only, and blank pages', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const pdf = await PDFDocument.create();
  const p1 = pdf.addPage([595, 842]); // Portrait blank
  const p2 = pdf.addPage([842, 595]); // Landscape image-only
  const img = await pdf.embedPng(png);
  p2.drawImage(img, { x: 20, y: 20, width: 100, height: 100 });
  const bytes = await pdf.save();

  const report = await inspectPdfHealth(new Uint8Array(bytes), { name: 'mixed.pdf', size: bytes.length }, pdfjsLib);
  assert.equal(report.status, HEALTH_LABELS.WARNING);
  assert.equal(report.pages[0].isApparentlyBlank, true);
  assert.equal(report.pages[1].orientation, 'Landscape');
  assert.equal(report.pages[1].isImageOnly, true);
  assert.ok(report.warnings.some((w) => /Mixed page sizes/i.test(w.message)));
  assert.ok(report.warnings.some((w) => /Missing document metadata/i.test(w.message)));
});

test('PDF Health: rejects malformed PDF bytes', async () => {
  await assert.rejects(
    () => inspectPdfHealth(new Uint8Array([1, 2, 3, 4]), { name: 'bad.pdf', size: 4 }, pdfjsLib),
    /InvalidPDFException|Invalid PDF/i
  );
});
