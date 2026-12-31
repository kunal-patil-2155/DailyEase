import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { reorderItems, rotatePageAngle, destroyPdfJsDoc, releaseCanvas, revokeObjectUrls } from '../../src/lib/calculators/pdf-utils.js';
import { wrapText, createPagedPdfContext } from '../../src/lib/calculators/pdf-design-system.js';

test('Phase 2 Regression: Scanner page ordering and rotation', () => {
  const pages = ['p1', 'p2', 'p3'];
  assert.deepEqual(reorderItems(pages, 0, 2), ['p2', 'p3', 'p1']);
  assert.equal(rotatePageAngle(270, 90), 0);
  assert.equal(rotatePageAngle(90, 90), 180);
});

test('Phase 2 Regression: Word-to-PDF table wrapping and multi-page context', async () => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ctx = createPagedPdfContext({ pdf, font, boldFont, rgb });

  const lines = wrapText('Long table cell content that must wrap cleanly inside narrow column', font, 9.5, 120);
  assert.ok(lines.length >= 2);

  for (let i = 0; i < 60; i++) {
    ctx.ensureSpace(20);
    ctx.y -= 20;
  }
  assert.ok(ctx.pages.length >= 2);
});

test('Phase 2 Regression: Cleanup helpers handle null and mock resources', async () => {
  let cleaned = false;
  await destroyPdfJsDoc({ destroy: async () => { cleaned = true; } });
  assert.equal(cleaned, true);
  const c = { width: 500, height: 500 };
  releaseCanvas(c);
  assert.equal(c.width, 0);
  revokeObjectUrls(null);
});
