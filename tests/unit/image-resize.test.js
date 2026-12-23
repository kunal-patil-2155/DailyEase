import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeResizedDimensions,
  computePercentageDimensions,
} from '../../src/lib/calculators/image-resize.js';

test('Image Resize: maintains aspect ratio when width or height changes', () => {
  assert.deepEqual(
    computeResizedDimensions({ origW: 1600, origH: 900, targetW: 800, maintainAspect: true, changedAxis: 'w' }),
    { width: 800, height: 450 },
  );
  assert.deepEqual(
    computeResizedDimensions({ origW: 1600, origH: 900, targetH: 450, maintainAspect: true, changedAxis: 'h' }),
    { width: 800, height: 450 },
  );
});

test('Image Resize: supports independent width and height when aspect ratio unlocked', () => {
  assert.deepEqual(
    computeResizedDimensions({ origW: 1600, origH: 900, targetW: 500, targetH: 500, maintainAspect: false }),
    { width: 500, height: 500 },
  );
});

test('Image Resize: percentage scaling and invalid dimension rejection', () => {
  assert.deepEqual(computePercentageDimensions(1000, 500, 50), { width: 500, height: 250 });
  assert.equal(computePercentageDimensions(1000, 500, 0), null);
  assert.equal(computeResizedDimensions({ origW: 1000, origH: 500, targetW: 0, maintainAspect: true, changedAxis: 'w' }), null);
  assert.equal(computeResizedDimensions({ origW: 1000, origH: 500, targetW: -10, targetH: 200, maintainAspect: false }), null);
});
