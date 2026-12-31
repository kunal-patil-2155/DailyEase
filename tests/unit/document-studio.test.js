import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFileExtension,
  detectDocumentFormat,
  formatFileSize,
  sanitizeFilename,
  buildOutputFilename,
  validateDocumentFile,
  validateDocumentBatch,
  verifyFileSignature,
  createDocumentQueue,
  createProcessingController,
  PROCESSING_STATES,
  assertSafeZipArchive,
  ZIP_SAFETY_LIMITS,
} from '../../src/lib/calculators/document-studio.js';

test('Document Studio: detects extensions, formats, and formats file sizes', () => {
  assert.equal(getFileExtension('report.DOCX'), '.docx');
  assert.equal(getFileExtension('noext'), '');
  assert.equal(detectDocumentFormat({ name: 'notes.md', type: '' }).id, 'md');
  assert.equal(detectDocumentFormat({ name: 'sheet', type: 'text/csv' }).id, 'csv');
  assert.equal(detectDocumentFormat({ name: 'malware.exe', type: 'application/octet-stream' }), null);
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});

test('Document Studio: validates files, batches, and binary magic bytes', async () => {
  assert.equal(validateDocumentFile({ name: 'a.docx', type: '', size: 1024 }, ['docx']).ok, true);
  assert.equal(validateDocumentFile({ name: 'a.docx', type: '', size: 1024 }, ['pdf']).ok, false);
  assert.equal(validateDocumentFile({ name: 'empty.txt', type: 'text/plain', size: 0 }, ['txt']).ok, false);

  const batch = validateDocumentBatch(
    [{ name: 'a.txt', type: 'text/plain', size: 100 }, { name: 'b.md', type: 'text/markdown', size: 200 }],
    { allowedFormatIds: ['txt', 'md'], maxFiles: 5, maxTotalBytes: 1000 }
  );
  assert.equal(batch.ok, true);
  assert.equal(batch.totalBytes, 300);

  assert.equal(await verifyFileSignature(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), 'pdf'), true);
  assert.equal(await verifyFileSignature(new Uint8Array([0x50, 0x4b, 0x03, 0x04]), 'zip'), true);
  assert.equal(await verifyFileSignature(new Uint8Array([0x00, 0x00, 0x00, 0x00]), 'pdf'), false);
});

test('Document Studio: queue append, duplicate skipping, reorder, and remove', () => {
  const q = createDocumentQueue({ allowedFormatIds: ['pdf', 'docx'], maxFiles: 5 });
  const f1 = { name: 'a.pdf', type: 'application/pdf', size: 100, lastModified: 1 };
  const f2 = { name: 'b.docx', type: '', size: 200, lastModified: 2 };

  const r1 = q.append([f1, f1, f2]);
  assert.equal(r1.ok, true);
  assert.equal(r1.added, 2);
  assert.equal(r1.skippedDuplicates, 1);
  assert.deepEqual(q.getSummary(), { count: 2, totalBytes: 300 });

  q.move(0, 1);
  assert.equal(q.getItems()[0].name, 'b.docx');

  q.remove(0);
  assert.equal(q.getItems().length, 1);
  q.clear();
  assert.equal(q.getItems().length, 0);
});

test('Document Studio: sanitizes filenames and builds safe output names', () => {
  assert.equal(sanitizeFilename('My <Report>: 2026?.pdf'), 'My-Report-2026-.pdf');
  assert.equal(buildOutputFilename('Quarterly Report.docx', 'converted', 'pdf'), 'Quarterly-Report-converted.pdf');
});

test('Document Studio: processing controller lifecycle, duplicate guard, and cancellation', () => {
  const history = [];
  const ctrl = createProcessingController(({ state }) => history.push(state));

  assert.equal(ctrl.getState(), PROCESSING_STATES.IDLE);
  ctrl.setValidating();
  ctrl.setReady();
  const sig1 = ctrl.startProcessing();
  assert.ok(sig1 instanceof AbortSignal);
  assert.equal(ctrl.isBusy(), true);
  assert.equal(ctrl.startProcessing(), null); // Duplicate job blocked

  ctrl.cancel();
  assert.equal(sig1.aborted, true);
  assert.equal(ctrl.getState(), PROCESSING_STATES.CANCELLED);

  ctrl.reset();
  assert.equal(ctrl.getState(), PROCESSING_STATES.IDLE);
  assert.deepEqual(history, ['Validating', 'Ready', 'Processing', 'Cancelled', 'Idle']);
});

test('Document Studio: assertSafeZipArchive enforces entry, per-entry, and total uncompressed limits', () => {
  const safeZip = {
    files: {
      'word/document.xml': { name: 'word/document.xml', dir: false, _data: { uncompressedSize: 1024 } },
      'word/': { name: 'word/', dir: true },
    },
  };
  const ok = assertSafeZipArchive(safeZip);
  assert.equal(ok.entryCount, 2);
  assert.equal(ok.totalUncompressedBytes, 1024);

  const manyFiles = {};
  for (let i = 0; i < 6; i++) {
    manyFiles[`f${i}.xml`] = { name: `f${i}.xml`, dir: false, _data: { uncompressedSize: 10 } };
  }
  assert.throws(() => assertSafeZipArchive({ files: manyFiles }, { maxEntries: 5 }), /entry browser safety limit/i);

  assert.throws(
    () =>
      assertSafeZipArchive(
        { files: { 'bomb.xml': { name: 'bomb.xml', dir: false, _data: { uncompressedSize: ZIP_SAFETY_LIMITS.maxEntryBytes + 1 } } } },
        {}
      ),
    /per-entry safety limit/i
  );

  assert.throws(
    () =>
      assertSafeZipArchive(
        {
          files: {
            'a.xml': { name: 'a.xml', dir: false, _data: { uncompressedSize: 60 } },
            'b.xml': { name: 'b.xml', dir: false, _data: { uncompressedSize: 60 } },
          },
        },
        { maxTotalBytes: 100 }
      ),
    /browser safety limit/i
  );

  assert.throws(() => assertSafeZipArchive(null), /valid ZIP package/i);

  // Missing uncompressed size metadata must be rejected
  assert.throws(
    () => assertSafeZipArchive({ files: { 'mystery.xml': { name: 'mystery.xml', dir: false, _data: {} } } }),
    /missing uncompressed size metadata/i
  );

  // Invalid and non-finite size metadata must be rejected
  assert.throws(
    () => assertSafeZipArchive({ files: { 'neg.xml': { name: 'neg.xml', dir: false, _data: { uncompressedSize: -1 } } } }),
    /invalid uncompressed size metadata/i
  );
  assert.throws(
    () => assertSafeZipArchive({ files: { 'nan.xml': { name: 'nan.xml', dir: false, _data: { uncompressedSize: NaN } } } }),
    /invalid uncompressed size metadata/i
  );
  assert.throws(
    () => assertSafeZipArchive({ files: { 'inf.xml': { name: 'inf.xml', dir: false, _data: { uncompressedSize: Infinity } } } }),
    /invalid uncompressed size metadata/i
  );
});

test('Document Studio: assertSafeZipArchive rejects a real JSZip archive exceeding maxEntries', async () => {
  const { default: JSZip } = await import('jszip');
  const writer = new JSZip();
  for (let i = 0; i < 6; i++) {
    writer.file(`item-${i}.xml`, '<x/>');
  }
  const bytes = await writer.generateAsync({ type: 'uint8array' });
  const loaded = await JSZip.loadAsync(bytes);
  assert.throws(() => assertSafeZipArchive(loaded, { maxEntries: 5 }), /entry browser safety limit/i);
  assert.equal(assertSafeZipArchive(loaded, { maxEntries: 10 }).entryCount, 6);
});
