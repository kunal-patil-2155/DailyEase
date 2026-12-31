import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseStrictJson,
  formatJson,
  computeJsonStats,
  sortJsonKeys,
} from '../../src/lib/calculators/json-tools.js';
import { validateDocumentFile } from '../../src/lib/calculators/document-studio.js';

test('JSON Tools: parses valid object and array JSON and computes structural stats', () => {
  const input = '{"b": 2, "a": [1, {"nested": true}, "text", null]}';
  const res = parseStrictJson(input);
  assert.equal(res.ok, true);
  assert.equal(res.stats.rootType, 'object');
  assert.equal(res.stats.totalKeys, 3);
  assert.equal(res.stats.totalArrayElements, 4);
  assert.equal(res.stats.objectCount, 2);
  assert.equal(res.stats.arrayCount, 1);
  assert.equal(res.stats.maxDepth, 3);
});

test('JSON Tools: handles primitive roots and distinguishes valid null from empty input', () => {
  const nullRes = parseStrictJson('null');
  assert.equal(nullRes.ok, true);
  assert.equal(nullRes.value, null);
  assert.equal(nullRes.stats.rootType, 'null');

  const numRes = parseStrictJson('42');
  assert.equal(numRes.ok, true);
  assert.equal(numRes.value, 42);
  assert.equal(numRes.stats.rootType, 'number');

  const emptyRes = parseStrictJson('   \n  ');
  assert.equal(emptyRes.ok, false);
  assert.equal(emptyRes.isEmpty, true);
});

test('JSON Tools: rejects invalid syntax, trailing commas, and comments with line/column info', () => {
  const trailing = parseStrictJson('{\n  "a": 1,\n}');
  assert.equal(trailing.ok, false);
  assert.equal(trailing.isEmpty, false);
  assert.match(trailing.error, /Invalid JSON/i);

  const comment = parseStrictJson('// comment\n{"a": 1}');
  assert.equal(comment.ok, false);

  const json5 = parseStrictJson("{a: 'single'}");
  assert.equal(json5.ok, false);
});

test('JSON Tools: preserves Unicode, escaped chars, and array order when sorting keys', () => {
  const input = '{"z": [3, 1, 2], "a": {"y": "नमस्कार\\nLine2", "x": 10}}';
  const res = formatJson(input, { indent: 2, sortKeys: true });
  assert.equal(res.ok, true);
  const reparsed = JSON.parse(res.formatted);
  assert.deepEqual(Object.keys(reparsed), ['a', 'z']);
  assert.deepEqual(Object.keys(reparsed.a), ['x', 'y']);
  assert.deepEqual(reparsed.z, [3, 1, 2]);
  assert.equal(reparsed.a.y, 'नमस्कार\nLine2');
});

test('JSON Tools: supports 2-space, 4-space, tab indentation, and minification', () => {
  const input = '{"a":1,"b":[2,3]}';
  const fmt4 = formatJson(input, { indent: 4 });
  assert.ok(fmt4.formatted.includes('    "a": 1'));

  const fmtTab = formatJson(input, { indent: '\t' });
  assert.ok(fmtTab.formatted.includes('\t"a": 1'));

  const min = formatJson(fmt4.formatted, { minify: true });
  assert.equal(min.formatted, '{"a":1,"b":[2,3]}');
});

test('JSON Tools: handles deeply nested JSON iteratively without stack overflow', () => {
  let obj = { leaf: 'end' };
  for (let i = 0; i < 600; i++) {
    obj = { level: obj };
  }
  const stats = computeJsonStats(obj, 100);
  assert.equal(stats.maxDepth, 601);
  assert.equal(stats.objectCount, 601);

  const sorted = sortJsonKeys(obj);
  assert.ok(sorted.level);
});

test('JSON Tools: handles large JSON input and rejects invalid file extensions', () => {
  const arr = Array.from({ length: 5000 }, (_, i) => ({ id: i, name: `item-${i}` }));
  const raw = JSON.stringify(arr);
  const res = formatJson(raw, { minify: true });
  assert.equal(res.ok, true);
  assert.equal(res.stats.totalArrayElements, 5000);

  const badFile = validateDocumentFile({ name: 'notes.txt', type: 'text/plain', size: 100 }, ['json']);
  assert.equal(badFile.ok, false);
});
