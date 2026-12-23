import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseTargetBytes,
  computeScaledDimensions,
  calculateSavings,
  isTargetMet,
} from '../../src/lib/calculators/image-compress.js';

test('Image Compress: parses KB and MB target sizes', () => {
  assert.equal(parseTargetBytes(100, 'KB'), 102400);
  assert.equal(parseTargetBytes(1.5, 'MB'), Math.round(1.5 * 1024 * 1024));
  assert.equal(parseTargetBytes(0, 'KB'), null);
  assert.equal(parseTargetBytes(-50, 'KB'), null);
  assert.equal(parseTargetBytes('abc', 'MB'), null);
});

test('Image Compress: computes scaled dimensions preserving aspect ratio', () => {
  assert.deepEqual(computeScaledDimensions(1600, 900, 0.5), { width: 800, height: 450 });
  assert.deepEqual(computeScaledDimensions(100, 50, 0.001), { width: 1, height: 1 });
  assert.equal(computeScaledDimensions(0, 500, 0.5), null);
  assert.equal(computeScaledDimensions(500, 500, 0), null);
});

test('Image Compress: calculates accurate savings and handles larger output', () => {
  assert.deepEqual(calculateSavings(100000, 25000), { savedBytes: 75000, savedPercent: 75 });
  assert.deepEqual(calculateSavings(50000, 60000), { savedBytes: 0, savedPercent: 0 });
});

test('Image Compress: validates output size against targetBytes', () => {
  assert.equal(isTargetMet(49000, 51200), true);
  assert.equal(isTargetMet(51200, 51200), true);
  assert.equal(isTargetMet(52000, 51200), false);
  assert.equal(isTargetMet(52000, null), true);
});

import { resolveOutputMimeAndExt } from '../../src/lib/calculators/image-compress.js';

test('resolveOutputMimeAndExt prevents mislabeling when AVIF falls back to PNG', () => {
  const res = resolveOutputMimeAndExt('image/avif', 'image/png');
  assert.equal(res.mime, 'image/png');
  assert.equal(res.ext, 'png');
  assert.equal(res.fellBack, true);

  const ok = resolveOutputMimeAndExt('image/avif', 'image/avif');
  assert.equal(ok.mime, 'image/avif');
  assert.equal(ok.ext, 'avif');
  assert.equal(ok.fellBack, false);
});
