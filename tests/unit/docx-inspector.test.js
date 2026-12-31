import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { inspectDocxStructure, DOCX_INSPECT_LABELS } from '../../src/lib/calculators/docx-inspector.js';
import { createDocxFromText, convertDocxToHtmlAndMarkdown } from '../../src/lib/calculators/docx-studio.js';
import { sanitizeHtml } from '../../src/lib/calculators/text-markdown.js';

test('DOCX Inspector: inspects healthy DOCX with metadata, headings, table, image, and link', async () => {
  const zip = new JSZip();
  zip.file(
    'docProps/core.xml',
    '<cp:coreProperties xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dcterms="http://purl.org/dc/terms/"><dc:title>Spec</dc:title><dc:creator>DailyEase</dc:creator><cp:lastModifiedBy>Kunal</cp:lastModifiedBy><dcterms:created>2026-01-01T00:00:00Z</dcterms:created></cp:coreProperties>'
  );
  zip.file(
    'docProps/app.xml',
    '<Properties><Application>Microsoft Word</Application><Pages>2</Pages></Properties>'
  );
  zip.file('word/media/image1.png', new Uint8Array([1, 2, 3, 4]));
  zip.file('word/header1.xml', '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>Confidential Header</w:t></w:r></w:p></w:hdr>');
  zip.file('word/footer1.xml', '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>Page Footer</w:t></w:r></w:p></w:ftr>');
  zip.file(
    'word/_rels/document.xml.rels',
    '<Relationships><Relationship Id="rIdExt" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.com" TargetMode="External"/></Relationships>'
  );
  zip.file(
    'word/document.xml',
    `
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <w:body>
        <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Intro</w:t></w:r></w:p>
        <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Scope</w:t></w:r></w:p>
        <w:p><w:hyperlink r:id="rIdExt"><w:r><w:t>Docs</w:t></w:r></w:hyperlink><w:hyperlink w:anchor="Scope"><w:r><w:t>Jump</w:t></w:r></w:hyperlink></w:p>
        <w:tbl><w:tr><w:tc><w:p><w:r><w:t>A</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>B</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
        <w:sectPr/>
      </w:body>
    </w:document>
  `
  );
  const bytes = await zip.generateAsync({ type: 'uint8array' });
  const rep = await inspectDocxStructure(bytes, { name: 'healthy.docx', size: bytes.length });

  assert.equal(rep.status, DOCX_INSPECT_LABELS.HEALTHY);
  assert.equal(rep.documentInfo.title, 'Spec');
  assert.equal(rep.documentInfo.application, 'Microsoft Word');
  assert.equal(rep.documentInfo.lastModifiedBy, 'Kunal');
  assert.equal(rep.headers.length, 1);
  assert.equal(rep.headers[0].text, 'Confidential Header');
  assert.equal(rep.footers.length, 1);
  assert.equal(rep.footers[0].text, 'Page Footer');
  assert.equal(rep.documentInfo.embeddedImages, 1);
  assert.equal(rep.mediaInventory[0].filename, 'image1.png');
  assert.equal(rep.mediaInventory[0].format, 'PNG');
  assert.equal(rep.documentInfo.hyperlinkCount, 2);
  assert.equal(rep.hyperlinks[0].kind, 'external');
  assert.equal(rep.hyperlinks[0].target, 'https://example.com');
  assert.equal(rep.hyperlinks[1].kind, 'internal');
  assert.equal(rep.hyperlinks[1].target, '#Scope');
  assert.equal(rep.documentInfo.tableCount, 1);
  assert.equal(rep.tables[0].rows, 1);
  assert.equal(rep.tables[0].cols, 2);
  assert.deepEqual(rep.tables[0].rowsData, [['A', 'B']]);
  assert.equal(rep.tables[0].csv, 'A,B');
});

test('DOCX Inspector: detects skipped heading levels, empty heading, empty table, missing metadata, OLE, and broken relationships', async () => {
  const zip = new JSZip();
  zip.file('word/embeddings/oleObject1.bin', new Uint8Array([9, 8, 7]));
  zip.file(
    'word/_rels/document.xml.rels',
    '<Relationships><Relationship Id="rIdMissingMedia" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/missing.png"/></Relationships>'
  );
  zip.file(
    'word/document.xml',
    `
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <w:body>
        <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>H1</w:t></w:r></w:p>
        <w:p><w:pPr><w:pStyle w:val="Heading3"/></w:pPr><w:r><w:t></w:t></w:r></w:p>
        <w:p><w:hyperlink r:id="rIdMissingLink"><w:r><w:t>Dead</w:t></w:r></w:hyperlink></w:p>
        <w:tbl><w:tr><w:tc><w:p></w:p></w:tc></w:tr></w:tbl>
      </w:body>
    </w:document>
  `
  );
  const bytes = await zip.generateAsync({ type: 'uint8array' });
  const rep = await inspectDocxStructure(bytes, { name: 'warn.docx', size: bytes.length });

  assert.equal(rep.status, DOCX_INSPECT_LABELS.WARNING);
  assert.equal(rep.oleInventory.length, 1);
  assert.equal(rep.brokenRelationships.length, 2);
  assert.ok(rep.warnings.some((w) => /empty heading/i.test(w.message)));
  assert.ok(rep.warnings.some((w) => /skipped heading/i.test(w.message)));
  assert.ok(rep.warnings.some((w) => /empty table/i.test(w.message)));
  assert.ok(rep.warnings.some((w) => /Missing document metadata/i.test(w.message)));
  assert.ok(rep.warnings.some((w) => /broken internal\/hyperlink relationship/i.test(w.message)));
  assert.ok(rep.warnings.some((w) => /OLE object/i.test(w.message)));
});

test('DOCX Inspector: rejects malformed DOCX files', async () => {
  await assert.rejects(() => inspectDocxStructure(new Uint8Array([1, 2, 3, 4])), /zip|central directory/i);
});

test('DOCX to HTML & Markdown: converts Marathi Unicode DOCX to sanitized HTML and Markdown', async () => {
  const docxBytes = createDocxFromText('नमस्कार महाराष्ट्र\n\nDailyEase DOCX conversion test.');
  const res = await convertDocxToHtmlAndMarkdown(docxBytes, 'Marathi Doc');
  assert.ok(res.sanitizedHtml.includes('नमस्कार महाराष्ट्र'));
  assert.ok(res.standaloneHtml.includes('<title>Marathi Doc</title>'));
  assert.ok(res.markdown.includes('नमस्कार महाराष्ट्र'));
  assert.ok(res.markdown.includes('DailyEase DOCX conversion test.'));

  const dirty = '<p onclick="alert(1)">Safe</p><script>alert(2)</script>';
  const clean = sanitizeHtml(dirty);
  assert.ok(!clean.includes('<script'));
  assert.ok(!clean.includes('onclick'));
});
