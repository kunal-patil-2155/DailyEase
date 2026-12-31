import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectAndFormatXml } from '../../src/lib/calculators/xml-tools.js';
import { validateDocumentFile } from '../../src/lib/calculators/document-studio.js';

test('XML Tools: validates, formats (2/4 spaces), and minifies valid XML with namespaces, attributes, comments, CDATA, and PIs', () => {
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<root xmlns="https://example.com/ns" xmlns:app="https://dailyease.local" version="1.0">',
    '  <!-- Header comment -->',
    '  <app:item id="1" note="AT&amp;T">Hello &lt;world&gt;</app:item>',
    '  <payload><![CDATA[<raw>keep &amp; verbatim</raw>]]></payload>',
    '</root>',
  ].join('\n');

  const fmt2 = inspectAndFormatXml(xml, { indent: 2 });
  assert.equal(fmt2.ok, true);
  assert.equal(fmt2.stats.rootElement, 'root');
  assert.equal(fmt2.stats.namespaces.length, 2);
  assert.equal(fmt2.stats.totalElements, 3);
  assert.equal(fmt2.stats.totalAttributes, 5);
  assert.equal(fmt2.stats.commentCount, 1);
  assert.equal(fmt2.stats.cdataCount, 1);
  assert.equal(fmt2.stats.piCount, 1);
  assert.equal(fmt2.stats.maxDepth, 2);
  assert.ok(fmt2.formatted.includes('<!-- Header comment -->'));
  assert.ok(fmt2.formatted.includes('<![CDATA[<raw>keep &amp; verbatim</raw>]]>'));

  const fmt4 = inspectAndFormatXml(xml, { indent: 4 });
  assert.ok(fmt4.formatted.includes('    <app:item'));

  const min = inspectAndFormatXml(xml, { minify: true });
  assert.equal(min.ok, true);
  assert.ok(!min.formatted.includes('\n'));
});

test('XML Tools: rejects empty XML, multiple roots, missing closing tags, mismatched tags, and XXE/entity declarations', () => {
  const empty = inspectAndFormatXml('   \n ');
  assert.equal(empty.ok, false);
  assert.equal(empty.isEmpty, true);

  const multiRoot = inspectAndFormatXml('<a/><b/>');
  assert.equal(multiRoot.ok, false);
  assert.match(multiRoot.error, /Multiple root/i);

  const unclosed = inspectAndFormatXml('<root><child>text</root>');
  assert.equal(unclosed.ok, false);
  assert.match(unclosed.error, /Mismatched closing tag/i);

  const eofUnclosed = inspectAndFormatXml('<root><child>');
  assert.equal(eofUnclosed.ok, false);
  assert.match(eofUnclosed.error, /Unclosed element/i);

  const xxe = inspectAndFormatXml('<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><root>&xxe;</root>');
  assert.equal(xxe.ok, false);
  assert.match(xxe.error, /XXE|entity/i);
});

test('XML Tools: preserves mixed-content whitespace and flags hasMixedContent', () => {
  const xml = '<article><p>Hello <b>bold world</b>!</p></article>';
  const res = inspectAndFormatXml(xml, { indent: 2 });
  assert.equal(res.ok, true);
  assert.equal(res.hasMixedContent, true);
  assert.ok(res.formatted.includes('<p>Hello <b>bold world</b>!</p>'));
});

test('XML Tools: handles deep nesting iteratively and large XML without stack overflow, and rejects invalid file extensions', () => {
  const depth = 400;
  const openTags = Array.from({ length: depth }, (_, i) => `<n${i}>`).join('');
  const closeTags = Array.from({ length: depth }, (_, i) => `</n${depth - 1 - i}>`).join('');
  const deepRes = inspectAndFormatXml(openTags + 'leaf' + closeTags, { indent: 2 });
  assert.equal(deepRes.ok, true);
  assert.equal(deepRes.stats.maxDepth, depth);

  const items = Array.from({ length: 3000 }, (_, i) => `<row id="${i}">val-${i}</row>`).join('');
  const largeRes = inspectAndFormatXml(`<rows>${items}</rows>`, { minify: true });
  assert.equal(largeRes.ok, true);
  assert.equal(largeRes.stats.totalElements, 3001);

  assert.equal(validateDocumentFile({ name: 'bad.json', type: 'application/json', size: 10 }, ['xml']).ok, false);
  assert.equal(validateDocumentFile({ name: 'good.xml', type: 'application/xml', size: 10 }, ['xml']).ok, true);
});
