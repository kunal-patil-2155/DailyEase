import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectMarkdownQuality, MD_STATUSES } from '../../src/lib/calculators/markdown-inspector.js';

test('Markdown Quality Checker: inspects healthy Markdown with hierarchy, links, multiple code blocks, and table', () => {
  const md = [
    '# Project Guide',
    '',
    'Welcome to the guide. See [Setup](#setup) and [Docs](https://example.com).',
    '',
    '## Setup',
    '',
    '![Architecture diagram](https://example.com/arch.png)',
    '',
    '```js',
    'console.log("block 1");',
    '```',
    '',
    '### Configuration',
    '',
    '```bash',
    'npm test',
    '```',
    '',
    '| Key | Value |',
    '| --- | --- |',
    '| Env | Local |',
  ].join('\n');

  const report = inspectMarkdownQuality(md, { filename: 'README.md' });
  assert.equal(report.status, MD_STATUSES.HEALTHY);
  assert.equal(report.stats.headingCount, 3);
  assert.equal(report.stats.codeBlockCount, 2);
  assert.equal(report.stats.tableCount, 1);
  assert.equal(report.stats.linkCount, 2);
  assert.equal(report.stats.anchorLinkCount, 1);
  assert.equal(report.stats.externalLinkCount, 1);
  assert.equal(report.stats.imageCount, 1);
  assert.equal(report.findings.length, 0);
  assert.equal(report.accessibilityFindings.length, 0);
});

test('Markdown Quality Checker: detects heading hierarchy, duplicate headings, broken anchors, empty links, missing alt, unclosed fence, and malformed table', () => {
  const md = [
    '# Main Title',
    '',
    '### Skipped Level',
    '',
    '# Second H1',
    '',
    '## Repeated',
    '',
    '## Repeated',
    '',
    '## ',
    '',
    'See [Broken Anchor](#non-existent), [](https://example.com), [Empty Dest](), [Bad Space](https://a b.com).',
    '',
    '![](https://example.com/no-alt.png)',
    '',
    '| Col A | Col B |',
    '| --- | --- |',
    '| Only one |',
    '',
    '',
    '',
    '```python',
    'print("never closed")',
  ].join('\n');

  const report = inspectMarkdownQuality(md, { filename: 'broken.md' });
  assert.equal(report.status, MD_STATUSES.ERROR);

  const codes = report.findings.map((f) => f.code);
  assert.ok(codes.includes('skipped_heading_level'));
  assert.ok(codes.includes('multiple_h1'));
  assert.ok(codes.includes('duplicate_heading'));
  assert.ok(codes.includes('empty_heading'));
  assert.ok(codes.includes('broken_local_anchor'));
  assert.ok(codes.includes('empty_link_text'));
  assert.ok(codes.includes('empty_link_destination'));
  assert.ok(codes.includes('malformed_link'));
  assert.ok(codes.includes('image_missing_alt'));
  assert.ok(codes.includes('malformed_table'));
  assert.ok(codes.includes('excessive_blank_lines'));
  assert.ok(codes.includes('unclosed_code_fence'));
  assert.ok(report.accessibilityFindings.length >= 4);
});

test('Markdown Quality Checker: handles large 2500-line Markdown document quickly and accurately', () => {
  const sections = ['# Large Document'];
  for (let i = 1; i <= 500; i++) {
    sections.push('', `## Section ${i}`, '', `Paragraph ${i} with [Anchor](#section-${i}).`, '');
  }
  const md = sections.join('\n');
  const start = Date.now();
  const report = inspectMarkdownQuality(md, { filename: 'large.md' });
  const elapsedMs = Date.now() - start;

  assert.equal(report.status, MD_STATUSES.HEALTHY);
  assert.equal(report.stats.headingCount, 501);
  assert.equal(report.stats.anchorLinkCount, 500);
  assert.ok(elapsedMs < 2000, `Expected < 2000ms, got ${elapsedMs}ms`);
});
