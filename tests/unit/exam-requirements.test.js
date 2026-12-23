import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAM_REQUIREMENTS } from '../../src/data/exam-requirements.js';
import { validateExamDocument } from '../../src/lib/calculators/exam-doc.js';

test('Exam requirements registry includes UPSC CSE (separate from CDS/NDA), SSC, JEE Main, NEET UG, CUET UG, and MHT-CET', () => {
  const ids = EXAM_REQUIREMENTS.map((e) => e.id);
  for (const expected of ['upsc-cse', 'ssc', 'jee-main', 'neet-ug', 'cuet-ug', 'mht-cet']) {
    assert.ok(ids.includes(expected), `Missing exam profile: ${expected}`);
  }
});

test('Every exam profile has portalUrl, sourceUrl, bulletinRef, cycle, lastVerified, and valid verificationStatus', () => {
  const validStatuses = new Set(['VERIFIED', 'OUTDATED', 'UNVERIFIED']);
  for (const ex of EXAM_REQUIREMENTS) {
    assert.ok(ex.portalUrl.startsWith('https://'), `${ex.id} missing https portalUrl`);
    assert.ok(ex.sourceUrl.startsWith('https://'), `${ex.id} missing https sourceUrl`);
    assert.ok(typeof ex.bulletinRef === 'string' && ex.bulletinRef.length > 0, `${ex.id} missing bulletinRef`);
    assert.ok(typeof ex.cycle === 'string' && ex.cycle.length > 0, `${ex.id} missing cycle`);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(ex.lastVerified), `${ex.id} invalid lastVerified date`);
    assert.ok(validStatuses.has(ex.verificationStatus), `${ex.id} invalid verificationStatus`);
    assert.ok(ex.documents.photo, `${ex.id} missing photo spec`);
    assert.ok(ex.documents.signature, `${ex.id} missing signature spec`);
  }
});

test('MHT-CET 2026 is VERIFIED with 50x50 mm (100 KB–5 MB) photo specs', () => {
  const mht = EXAM_REQUIREMENTS.find((e) => e.id === 'mht-cet');
  assert.equal(mht.verificationStatus, 'VERIFIED');
  assert.equal(mht.documents.photo.minKb, 100);
  assert.equal(mht.documents.photo.maxKb, 5120);
  assert.ok(mht.documents.photo.notes.includes('50 × 50 mm'));
});

test('SSC records conflicting signature dimension discrepancy explicitly', () => {
  const ssc = EXAM_REQUIREMENTS.find((e) => e.id === 'ssc');
  assert.equal(ssc.livePhotoRequired, true);
  assert.ok(ssc.cycleNote.toLowerCase().includes('conflicting'));
});

test('NEET UG includes 4x6 postcard photo and validates against spec', () => {
  const neet = EXAM_REQUIREMENTS.find((e) => e.id === 'neet-ug');
  assert.ok(neet.documents.postcard, 'NEET UG should include postcard photo spec');
  const res = validateExamDocument(
    { width: 600, height: 900, sizeBytes: 50 * 1024, mime: 'image/jpeg' },
    neet.documents.postcard
  );
  assert.equal(res.ok, true);
});
