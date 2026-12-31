import test from 'node:test';
import assert from 'node:assert/strict';
import { createDocxFromText, loadMammoth } from '../../src/lib/calculators/docx-studio.js';
import { verifyOfficePackage } from '../../src/lib/calculators/document-studio.js';

test('DOCX Studio: createDocxFromText produces valid OOXML package with Unicode & Marathi', async () => {
  const sample = 'Heading Line\n\nSecond paragraph with Marathi: नमस्कार महाराष्ट्र & special <chars>.';
  const bytes = createDocxFromText(sample);

  assert.equal(await verifyOfficePackage(bytes, 'docx'), true);
  assert.equal(await verifyOfficePackage(bytes, 'xlsx'), false);

  const mammoth = await loadMammoth();
  const { value: extracted } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
  assert.match(extracted, /Heading Line/);
  assert.match(extracted, /नमस्कार महाराष्ट्र/);
  assert.match(extracted, /<chars>/);
});

test('DOCX Studio: verifyOfficePackage rejects malformed non-ZIP files', async () => {
  assert.equal(await verifyOfficePackage(new Uint8Array([1, 2, 3, 4, 5]), 'docx'), false);
});
