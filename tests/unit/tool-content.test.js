import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TOOL_CONTENT } from '../../src/data/tool-content.js';

const PRIORITY_17 = [
  'sip-calculator',
  'salary-calculator',
  'date-difference-calculator',
  'todo-list',
  'image-compressor',
  'electricity-cost-estimator',
  'deadline-planner',
  'grade-calculator',
  'qr-code-generator',
  'compound-interest-calculator',
  'exam-countdown',
  'appliance-consumption-calculator',
  'habit-tracker',
  'paint-quantity-calculator',
  'room-area-calculator',
  'text-utilities',
  'trip-budget-calculator',
];

test('Tool Content: every entry has non-empty overview or whatItDoes', () => {
  for (const [id, entry] of Object.entries(TOOL_CONTENT)) {
    const intro = entry.overview || entry.whatItDoes;
    assert.equal(typeof intro, 'string', `${id} missing overview/whatItDoes`);
    assert.ok(intro.trim().length > 20, `${id} intro too short`);
  }
});

test('Tool Content: [slug].astro supports both overview and whatItDoes', () => {
  const slugSrc = fs.readFileSync(new URL('../../src/pages/tools/[slug].astro', import.meta.url), 'utf8');
  assert.match(slugSrc, /content\.overview\s*\|\|\s*content\.whatItDoes/);
});

test('Tool Content: all 17 prioritized tools have complete explanation fields', () => {
  for (const id of PRIORITY_17) {
    const entry = TOOL_CONTENT[id];
    assert.ok(entry, `Missing TOOL_CONTENT for ${id}`);
    assert.ok(Array.isArray(entry.whenToUse) && entry.whenToUse.length > 0, `${id} missing whenToUse`);
    assert.ok(Array.isArray(entry.examples) && entry.examples.length > 0, `${id} missing examples`);
    assert.ok(Array.isArray(entry.faqs) && entry.faqs.length > 0, `${id} missing faqs`);
  }
});
