import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTextStats,
  getExtendedTextStats,
  findAndReplaceText,
  removeDuplicateLines,
  cleanupBlankLines,
  trimLineWhitespace,
  sortLines,
  validateMarkdownFile,
  applyMarkdownFormat,
  MAX_TEXT_BYTES,
  isSafeUrl,
  isSafeRasterImageDataUrl,
  markdownToSafeHtml,
  sanitizeHtml,
  buildStandaloneHtml,
  htmlToMarkdown,
} from '../../src/lib/calculators/text-markdown.js';
import { createStoredZip } from '../../src/lib/calculators/pdf-utils.js';
import { convertDocxToHtmlAndMarkdown } from '../../src/lib/calculators/docx-studio.js';

test('Text & Markdown: getTextStats counts chars, words, and lines with Marathi & emoji', () => {
  assert.deepEqual(getTextStats('Hello नमस्कार 😊\nLine 2'), { chars: 23, words: 5, lines: 2 });
  assert.deepEqual(getTextStats(''), { chars: 0, words: 0, lines: 0 });
});

test('Text & Markdown: markdownToSafeHtml renders headings, tables, code, and blocks XSS', () => {
  const md = '# Title\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n[bad](javascript:alert(1))\n\n<script>alert(1)</script>';
  const html = markdownToSafeHtml(md);
  assert.match(html, /<h1>Title<\/h1>/);
  assert.match(html, /<table><thead><tr><th>A<\/th><th>B<\/th><\/tr><\/thead>/);
  assert.doesNotMatch(html, /javascript:/i);
  assert.doesNotMatch(html, /<script>/i);
});

test('Text & Markdown: sanitizeHtml & htmlToMarkdown strip scripts, event handlers, and unsafe links', () => {
  const dirty = '<h2 onclick="alert(1)">Hello</h2><script>evil()</script><a href="javascript:alert(2)">Click</a><p>मराठी</p>';
  const clean = sanitizeHtml(dirty);
  assert.doesNotMatch(clean, /onclick/i);
  assert.doesNotMatch(clean, /<script>/i);
  assert.doesNotMatch(clean, /javascript:/i);

  const md = htmlToMarkdown(dirty);
  assert.match(md, /## Hello/);
  assert.match(md, /मराठी/);
  assert.doesNotMatch(md, /evil\(\)/);

  const standalone = buildStandaloneHtml('<p>Test</p>', 'My Doc');
  assert.match(standalone, /<!DOCTYPE html>/);
  assert.match(standalone, /<title>My Doc<\/title>/);
});

test('Text & Markdown: sanitizeHtml blocks unquoted, entity-encoded, and nested XSS bypasses', () => {
  assert.doesNotMatch(
    sanitizeHtml('<a href=javascript:alert(1)>x</a>'),
    /javascript:/i
  );
  assert.doesNotMatch(
    sanitizeHtml('<a href="&#106;avascript:alert(1)">x</a>'),
    /href=/i
  );
  assert.doesNotMatch(
    sanitizeHtml('<img src="data:text/html,<script>alert(1)</script>" onerror=alert(1)>'),
    /onerror|data:text\/html|<script/i
  );
  assert.doesNotMatch(
    sanitizeHtml('<scr<script>ipt>alert(1)</scr</script>ipt>'),
    /<script/i
  );
  assert.equal(sanitizeHtml('<p>Safe <strong>text</strong></p>'), '<p>Safe <strong>text</strong></p>');
  assert.doesNotMatch(
    sanitizeHtml('<iframe src="https://evil.example"></iframe><svg onload="alert(1)"></svg>'),
    /<iframe|<svg|onload/i
  );
  assert.match(
    sanitizeHtml('<a href="https://example.com" style="color:red">ok</a>'),
    /<a href="https:\/\/example\.com">ok<\/a>/
  );
});

test('Text & Markdown: markdownToSafeHtml protects inline code and handles hr, task lists, nested lists, and anchors', () => {
  const inline = markdownToSafeHtml('Use `a * b * c` and `[x](https://example.com)` and [Jump](#sec-1).');
  assert.match(inline, /<code>a \* b \* c<\/code>/);
  assert.match(inline, /<code>\[x\]\(https:\/\/example\.com\)<\/code>/);
  assert.match(inline, /<a href="#sec-1">Jump<\/a>/);
  assert.doesNotMatch(inline, /href="#sec-1"[^>]*target="_blank"/);

  const blocks = markdownToSafeHtml('---\n\n- [ ] Todo\n- [x] Done\n  - Nested\n\n~~old~~');
  assert.match(blocks, /<hr \/>/);
  assert.match(blocks, /<li class="task-list-item"><input type="checkbox" disabled \/> Todo<\/li>/);
  assert.match(blocks, /<li class="task-list-item"><input type="checkbox" disabled checked \/> Done<ul><li>Nested<\/li><\/ul><\/li>/);
  assert.match(blocks, /<del>old<\/del>/);
});

test('Text & Markdown: htmlToMarkdown preserves img attr order, ordered lists, tables, hr, del, and Marathi', () => {
  const imgAltFirst = htmlToMarkdown('<img alt="Logo" src="https://example.com/logo.png" />');
  assert.equal(imgAltFirst, '![Logo](https://example.com/logo.png)');

  const imgSrcFirst = htmlToMarkdown('<img src="https://example.com/logo.png" alt="Logo" />');
  assert.equal(imgSrcFirst, '![Logo](https://example.com/logo.png)');

  const ol = htmlToMarkdown('<ol><li>First</li><li>Second</li></ol>');
  assert.match(ol, /1\. First/);
  assert.match(ol, /2\. Second/);

  const table = htmlToMarkdown('<table><thead><tr><th>Name</th><th>City</th></tr></thead><tbody><tr><td>Kunal</td><td>पुणे</td></tr></tbody></table>');
  assert.match(table, /\| Name \| City \|/);
  assert.match(table, /\| --- \| --- \|/);
  assert.match(table, /\| Kunal \| पुणे \|/);

  const misc = htmlToMarkdown('<hr /><p><del>old</del> and <s>gone</s></p>');
  assert.match(misc, /---/);
  assert.match(misc, /~~old~~/);
  assert.match(misc, /~~gone~~/);
});

test('Text & Markdown T-1B: extended stats count sentences and paragraphs with Marathi', () => {
  const stats = getExtendedTextStats('Hello world! How are you?\n\nनमस्कार महाराष्ट्र। दुसरे वाक्य.');
  assert.equal(stats.sentences, 4);
  assert.equal(stats.paragraphs, 2);
  assert.deepEqual(getExtendedTextStats(''), {
    chars: 0,
    words: 0,
    lines: 0,
    sentences: 0,
    paragraphs: 0,
  });
});

test('Text & Markdown T-1B: findAndReplaceText supports case sensitivity, replace next, and replace all', () => {
  const sample = 'Cat cat CAT मराठी cat';
  const next = findAndReplaceText(sample, 'cat', 'dog', { caseSensitive: true, replaceAll: false });
  assert.equal(next.count, 1);
  assert.equal(next.text, 'Cat dog CAT मराठी cat');

  const allInsensitive = findAndReplaceText(sample, 'cat', 'dog', { caseSensitive: false, replaceAll: true });
  assert.equal(allInsensitive.count, 4);
  assert.equal(allInsensitive.text, 'dog dog dog मराठी dog');

  const marathi = findAndReplaceText('पुणे आणि मुंबई आणि पुणे', 'पुणे', 'नाशिक', { replaceAll: true });
  assert.equal(marathi.count, 2);
  assert.equal(marathi.text, 'नाशिक आणि मुंबई आणि नाशिक');
});

test('Text & Markdown T-1B: duplicate removal, blank-line cleanup, whitespace trim, and sorting', () => {
  assert.deepEqual(removeDuplicateLines('a\nb\na\nc\nb'), { text: 'a\nb\nc', removed: 2 });
  assert.deepEqual(cleanupBlankLines('a\n\n  \nb\n'), { text: 'a\nb', removed: 3 });
  assert.deepEqual(trimLineWhitespace('  hi  \n\tमराठी\t'), { text: 'hi\nमराठी', changed: 2 });
  assert.equal(sortLines('cherry\nApple\nbanana', 'asc').text, 'Apple\nbanana\ncherry');
  assert.equal(sortLines('cherry\nApple\nbanana', 'desc').text, 'cherry\nbanana\nApple');
});

test('Text & Markdown T-1B: markdown toolbar formatting preserves selection and handles all actions', () => {
  const bold = applyMarkdownFormat('hello world', 6, 11, 'bold');
  assert.equal(bold.value, 'hello **world**');
  assert.equal(bold.value.slice(bold.selectionStart, bold.selectionEnd), 'world');

  const h2 = applyMarkdownFormat('Title', 0, 5, 'h2');
  assert.equal(h2.value, '## Title');

  const link = applyMarkdownFormat('DailyEase', 0, 9, 'link');
  assert.equal(link.value, '[DailyEase](https://example.com)');
  assert.equal(link.value.slice(link.selectionStart, link.selectionEnd), 'https://example.com');

  const table = applyMarkdownFormat('Intro', 5, 5, 'table');
  assert.equal(table.value, 'Intro\n\n| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |');
  assert.match(markdownToSafeHtml(table.value), /<table><thead><tr><th>Column 1<\/th><th>Column 2<\/th><\/tr><\/thead>/);

  const codeBlock = applyMarkdownFormat('const x = 1;', 0, 12, 'codeBlock');
  assert.equal(codeBlock.value, '```\nconst x = 1;\n```');
});

test('Text & Markdown T-1B: validateMarkdownFile enforces extension and 10 MB limit', () => {
  assert.equal(validateMarkdownFile({ name: 'notes.md', size: 100 }).valid, true);
  assert.equal(validateMarkdownFile({ name: 'README.MARKDOWN', size: 100 }).valid, true);
  assert.equal(validateMarkdownFile({ name: 'bad.exe', size: 100 }).valid, false);
  assert.equal(validateMarkdownFile({ name: 'huge.md', size: MAX_TEXT_BYTES + 1 }).valid, false);
});

test('Text & Markdown T-1B: buildStandaloneHtml sanitizes untrusted HTML for export & sandboxed preview', () => {
  const safe = buildStandaloneHtml('<p>Hello</p><script>alert(1)</script><img src="x" onerror="alert(2)">', 'Doc <1>');
  assert.match(safe, /<title>Doc &lt;1&gt;<\/title>/);
  assert.doesNotMatch(safe, /<script|onerror/i);
  assert.match(safe, /<p>Hello<\/p>/);
});

const PNG_1X1_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const JPEG_SIG_B64 = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA==';
const GIF_1X1_B64 = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const WEBP_SIG_B64 = Buffer.from('RIFF\x18\x00\x00\x00WEBPVP8 ', 'latin1').toString('base64');
const SVG_B64 = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>').toString('base64');

test('Text & Markdown: sanitizeHtml allows validated raster data URLs only on img src', () => {
  const pngUrl = `data:image/png;base64,${PNG_1X1_B64}`;
  const jpgUrl = `data:image/jpeg;base64,${JPEG_SIG_B64}`;
  const gifUrl = `data:image/gif;base64,${GIF_1X1_B64}`;
  const webpUrl = `data:image/webp;base64,${WEBP_SIG_B64}`;

  assert.equal(isSafeRasterImageDataUrl(pngUrl), true);
  assert.equal(isSafeRasterImageDataUrl(jpgUrl), true);
  assert.equal(isSafeRasterImageDataUrl(gifUrl), true);
  assert.equal(isSafeRasterImageDataUrl(webpUrl), true);

  assert.match(sanitizeHtml(`<img src="${pngUrl}" alt="p">`), /src="data:image\/png;base64,/);
  assert.match(sanitizeHtml(`<img src="${jpgUrl}" alt="j">`), /src="data:image\/jpeg;base64,/);
  assert.match(sanitizeHtml(`<img src="${gifUrl}" alt="g">`), /src="data:image\/gif;base64,/);
  assert.match(sanitizeHtml(`<img src="${webpUrl}" alt="w">`), /src="data:image\/webp;base64,/);

  // Blocked in href and in general isSafeUrl()
  assert.equal(isSafeUrl(pngUrl), false);
  assert.doesNotMatch(sanitizeHtml(`<a href="${pngUrl}">link</a>`), /href=/i);

  // Blocked MIME types and payloads
  assert.equal(isSafeRasterImageDataUrl(`data:image/svg+xml;base64,${SVG_B64}`), false);
  assert.doesNotMatch(sanitizeHtml(`<img src="data:image/svg+xml;base64,${SVG_B64}" alt="svg">`), /src=/i);
  assert.doesNotMatch(sanitizeHtml('<img src="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==">'), /src=/i);
  assert.doesNotMatch(sanitizeHtml('<a href="javascript:alert(1)">bad</a>'), /href=|javascript:/i);

  // Malformed Base64 & MIME/signature mismatch
  assert.equal(isSafeRasterImageDataUrl('data:image/png;base64,not!!valid'), false);
  assert.equal(isSafeRasterImageDataUrl('data:image/png;base64,'), false);
  assert.equal(isSafeRasterImageDataUrl(`data:image/png;base64,${JPEG_SIG_B64}`), false);
  assert.equal(isSafeRasterImageDataUrl(`data:image/gif;base64,${PNG_1X1_B64}`), false);
  assert.doesNotMatch(sanitizeHtml(`<img src="data:image/png;base64,${JPEG_SIG_B64}">`), /src=/i);
});

test('DOCX Studio integration: preserves embedded PNG raster image in HTML output', async () => {
  const enc = new TextEncoder();
  const pngBytes = new Uint8Array(Buffer.from(PNG_1X1_B64, 'base64'));
  const docxBytes = createStoredZip([
    {
      name: '[Content_Types].xml',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`),
    },
    {
      name: '_rels/.rels',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`),
    },
    {
      name: 'word/_rels/document.xml.rels',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/>
</Relationships>`),
    },
    {
      name: 'word/media/image1.png',
      data: pngBytes,
    },
    {
      name: 'word/document.xml',
      data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
  xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:body>
    <w:p><w:r><w:t>Embedded image below:</w:t></w:r></w:p>
    <w:p><w:r><w:drawing>
      <wp:inline>
        <wp:docPr id="1" name="Dot"/>
        <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
          <pic:pic>
            <pic:nvPicPr><pic:cNvPr id="1" name="Dot"/><pic:cNvPicPr/></pic:nvPicPr>
            <pic:blipFill><a:blip r:embed="rImg1"/></pic:blipFill>
            <pic:spPr/>
          </pic:pic>
        </a:graphicData></a:graphic>
      </wp:inline>
    </w:drawing></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>`),
    },
  ]);

  const result = await convertDocxToHtmlAndMarkdown(docxBytes, 'Image Doc');
  assert.match(result.sanitizedHtml, /<img[^>]+src="data:image\/png;base64,/);
  assert.match(result.standaloneHtml, /<img[^>]+src="data:image\/png;base64,/);
  assert.match(result.markdown, /!\[.*?\]\(data:image\/png;base64,/);
});
