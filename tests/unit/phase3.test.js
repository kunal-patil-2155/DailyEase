import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateDateDifference, analyzeText } from '../../src/lib/calculators/create-extra.js';

test('Date Difference: accepts leap Feb 29 and rejects impossible calendar dates', () => {
  const leap = calculateDateDifference({ startDate: '2024-02-29', endDate: '2024-03-01' });
  assert.equal(leap.ok, true);
  assert.equal(leap.data.totalDays, 1);

  assert.equal(calculateDateDifference({ startDate: '2025-02-29', endDate: '2025-03-01' }).ok, false);
  assert.equal(calculateDateDifference({ startDate: '2026-04-31', endDate: '2026-05-01' }).ok, false);
  assert.equal(calculateDateDifference({ startDate: '2026-12-31', endDate: '2027-01-01' }).ok, true);
});

test('Text Utilities: counts Unicode grapheme clusters for emoji and Devanagari', () => {
  const emoji = analyzeText('👨‍👩‍👧‍👦');
  assert.equal(emoji.ok, true);
  assert.equal(emoji.data.characters, 1);

  const marathi = analyzeText('नमस्ते');
  assert.equal(marathi.ok, true);
  assert.equal(marathi.data.characters, 3);
});

test('Text Utilities: fallback grapheme counter works without Intl.Segmenter', () => {
  const origSegmenter = Intl.Segmenter;
  try {
    Intl.Segmenter = undefined;
    assert.equal(analyzeText('👨‍👩‍👧‍👦').data.characters, 1);
    assert.equal(analyzeText('नमस्ते').data.characters, 3);
    assert.equal(analyzeText('e\u0301').data.characters, 1);
  } finally {
    Intl.Segmenter = origSegmenter;
  }
});
