import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { createPptxFromImages, parsePptx } from '../../src/lib/calculators/pptx-studio.js';
import { inspectPptxPreflight } from '../../src/lib/calculators/pptx-inspector.js';
import { verifyOfficePackage } from '../../src/lib/calculators/document-studio.js';

test('PowerPoint Studio: createPptxFromImages generates valid PPTX for 16:9, 4:3, and 9:16 and parsePptx reads slides', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const pptxBytes = createPptxFromImages([
    { bytes: new Uint8Array(png), mime: 'image/png', width: 800, height: 600 },
    { bytes: new Uint8Array(png), mime: 'image/png', width: 1200, height: 800 },
  ]);

  assert.equal(await verifyOfficePackage(pptxBytes, 'pptx'), true);
  assert.equal(await verifyOfficePackage(pptxBytes, 'docx'), false);

  const parsed = await parsePptx(pptxBytes);
  assert.equal(parsed.widthPt, 960);
  assert.equal(parsed.heightPt, 540);
  assert.equal(parsed.slides.length, 2);
  assert.equal(parsed.slides[0].images.length, 1);

  const pptx43 = await parsePptx(createPptxFromImages([{ bytes: new Uint8Array(png), mime: 'image/png', width: 800, height: 600 }], { aspect: '4:3' }));
  assert.equal(pptx43.widthPt, 720);
  assert.equal(pptx43.heightPt, 540);

  const pptx916 = await parsePptx(createPptxFromImages([{ bytes: new Uint8Array(png), mime: 'image/png', width: 600, height: 1000 }], { aspect: '9:16' }));
  assert.equal(pptx916.widthPt, 540);
  assert.equal(pptx916.heightPt, 960);
});

test('PowerPoint Studio P-1A/P-1B: resolves reordered sldIdLst, hidden slides, comments, and master/layout counts', async () => {
  const zip = new JSZip();
  zip.file('[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>');
  zip.file('_rels/.rels', '<Relationships><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>');
  zip.file(
    'ppt/presentation.xml',
    '<p:presentation xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldIdLst><p:sldId id="256" r:id="rId2"/><p:sldId id="257" r:id="rId1"/></p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/></p:presentation>'
  );
  zip.file(
    'ppt/_rels/presentation.xml.rels',
    '<Relationships><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/></Relationships>'
  );
  zip.file('ppt/slides/slide1.xml', '<p:sld show="0" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Hidden Slide One</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>');
  zip.file('ppt/slides/slide2.xml', '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Visible Slide Two First</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>');
  zip.file('ppt/slideMasters/slideMaster1.xml', '<p:sldMaster/>');
  zip.file('ppt/slideLayouts/slideLayout1.xml', '<p:sldLayout/>');
  zip.file('ppt/slideLayouts/slideLayout2.xml', '<p:sldLayout/>');
  zip.file('ppt/comments/comment1.xml', '<p:cmLst><p:cm text="Check font"/><p:cm text="Verify chart"/></p:cmLst>');

  const bytes = await zip.generateAsync({ type: 'uint8array' });
  const parsed = await parsePptx(bytes);
  assert.equal(parsed.slides[0].sourceName, 'slide2.xml');
  assert.equal(parsed.slides[0].paragraphs[0], 'Visible Slide Two First');
  assert.equal(parsed.slides[0].isHidden, false);
  assert.equal(parsed.slides[1].sourceName, 'slide1.xml');
  assert.equal(parsed.slides[1].isHidden, true);
  assert.equal(parsed.hiddenCount, 1);

  const report = await inspectPptxPreflight(bytes, { name: 'reordered.pptx', size: bytes.length });
  assert.equal(report.presentationInfo.hiddenSlideCount, 1);
  assert.equal(report.presentationInfo.slideMasterCount, 1);
  assert.equal(report.presentationInfo.slideLayoutCount, 2);
  assert.equal(report.presentationInfo.commentCount, 2);
  assert.equal(report.slides[1].isHidden, true);
});

test('PowerPoint Studio: parsePptx rejects empty or malformed files', async () => {
  await assert.rejects(() => parsePptx(new Uint8Array([1, 2, 3, 4])), /Can't find end of central directory|zip/i);
});
