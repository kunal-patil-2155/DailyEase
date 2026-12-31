import test from 'node:test';
import assert from 'node:assert/strict';
import { validateExamDocument } from '../../src/lib/calculators/exam-doc.js';
import { EXAM_REQUIREMENTS } from '../../src/data/exam-requirements.js';

test('Exam Doc: validates conforming UPSC photo', () => {
  const upscPhoto = EXAM_REQUIREMENTS.find((e) => e.id === 'upsc-cse').documents.photo;
  const res = validateExamDocument(
    { width: 500, height: 500, sizeBytes: 80 * 1024, mime: 'image/jpeg' },
    upscPhoto,
  );
  assert.equal(res.ok, true);
  assert.equal(res.issues.length, 0);
});

test('Exam Doc: rejects oversized, undersized, wrong MIME, and out-of-bounds dimensions', () => {
  const upscPhoto = EXAM_REQUIREMENTS.find((e) => e.id === 'upsc-cse').documents.photo;
  const tooBig = validateExamDocument(
    { width: 500, height: 500, sizeBytes: 250 * 1024, mime: 'image/jpeg' },
    upscPhoto,
  );
  assert.equal(tooBig.ok, false);

  const wrongMime = validateExamDocument(
    { width: 500, height: 500, sizeBytes: 80 * 1024, mime: 'image/png' },
    upscPhoto,
  );
  assert.equal(wrongMime.ok, false);

  const tooSmallDim = validateExamDocument(
    { width: 200, height: 200, sizeBytes: 80 * 1024, mime: 'image/jpeg' },
    upscPhoto,
  );
  assert.equal(tooSmallDim.ok, false);

  const nanInput = validateExamDocument(
    { width: Number.NaN, height: 500, sizeBytes: Number.NaN, mime: 'image/jpeg' },
    upscPhoto,
  );
  assert.equal(nanInput.ok, false);
  assert.equal(nanInput.issues.length >= 2, true);
});
