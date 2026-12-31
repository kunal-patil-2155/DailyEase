import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { inspectPptxPreflight, PPTX_INSPECT_STATUSES } from '../../src/lib/calculators/pptx-inspector.js';

async function buildSamplePptx({
  withMetadata = true,
  widthEmu = 12192000, // 960 pt (13.33 in, 16:9)
  heightEmu = 6858000, // 540 pt (7.50 in, 16:9)
  includeEmptySlide = false,
  includeLowTextSlide = false,
  includeMissingMedia = false,
  includeChart = false,
} = {}) {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/></Types>'
  );
  zip.file(
    '_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>'
  );

  if (withMetadata) {
    zip.file(
      'docProps/core.xml',
      '<?xml version="1.0" encoding="UTF-8"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Q4 Engineering Deck</dc:title><dc:creator>Kunal Patil</dc:creator><dc:subject>Architecture</dc:subject></cp:coreProperties>'
    );
  }

  zip.file(
    'ppt/presentation.xml',
    `<?xml version="1.0" encoding="UTF-8"?><p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldSz cx="${widthEmu}" cy="${heightEmu}"/></p:presentation>`
  );

  // Slide 1: Text + Shape + Hyperlink + Font + Speaker Notes
  zip.file(
    'ppt/slides/slide1.xml',
    `<?xml version="1.0" encoding="UTF-8"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:rPr><a:latin typeface="Calibri"/></a:rPr><a:t>DailyEase Preflight Presentation Overview with sufficient descriptive text.</a:t></a:r><a:r><a:rPr><a:hlinkClick r:id="rIdLink1"/></a:rPr><a:t>Visit Site</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
  );
  zip.file(
    'ppt/slides/_rels/slide1.xml.rels',
    '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdLink1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.com" TargetMode="External"/><Relationship Id="rIdNotes1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide1.xml"/></Relationships>'
  );
  zip.file(
    'ppt/notesSlides/notesSlide1.xml',
    '<?xml version="1.0" encoding="UTF-8"?><p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Remember to explain the local browser architecture.</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:notes>'
  );

  // Slide 2: Image + optional missing media + optional chart
  zip.file('ppt/media/image1.png', new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]));
  zip.file(
    'ppt/slides/slide2.xml',
    `<?xml version="1.0" encoding="UTF-8"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:pic/><p:sp><p:txBody><a:p><a:r><a:t>Architecture Diagram</a:t></a:r></a:p></p:txBody></p:sp>${includeChart ? '<c:chart/>' : ''}</p:spTree></p:cSld></p:sld>`
  );
  zip.file(
    'ppt/slides/_rels/slide2.xml.rels',
    `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.png"/>${includeMissingMedia ? '<Relationship Id="rIdImg2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/missing.png"/>' : ''}</Relationships>`
  );

  let nextIdx = 3;
  if (includeEmptySlide) {
    zip.file(
      `ppt/slides/slide${nextIdx}.xml`,
      '<?xml version="1.0" encoding="UTF-8"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp/></p:spTree></p:cSld></p:sld>'
    );
    nextIdx++;
  }
  if (includeLowTextSlide) {
    zip.file(
      `ppt/slides/slide${nextIdx}.xml`,
      '<?xml version="1.0" encoding="UTF-8"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Hi</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>'
    );
  }

  return zip.generateAsync({ type: 'uint8array' });
}

test('PPTX Preflight Inspector: inspects healthy multi-slide PPTX with metadata, media, links, and notes', async () => {
  const bytes = await buildSamplePptx();
  const report = await inspectPptxPreflight(bytes, { name: 'healthy.pptx', size: bytes.byteLength });

  assert.equal(report.status, PPTX_INSPECT_STATUSES.HEALTHY);
  assert.equal(report.presentationInfo.title, 'Q4 Engineering Deck');
  assert.equal(report.presentationInfo.author, 'Kunal Patil');
  assert.equal(report.presentationInfo.slideCount, 2);
  assert.equal(report.presentationInfo.widthPt, 960);
  assert.equal(report.presentationInfo.heightPt, 540);
  assert.equal(report.presentationInfo.orientation, 'Landscape');
  assert.equal(report.presentationInfo.aspectRatioLabel, '16:9 Widescreen');
  assert.equal(report.presentationInfo.slidesWithNotes, 1);
  assert.equal(report.presentationInfo.totalHyperlinks, 1);
  assert.equal(report.presentationInfo.totalImages, 1);
  assert.deepEqual(report.presentationInfo.detectedFonts, ['Calibri']);
  assert.equal(report.mediaIntegrity.referencedMediaCount, 1);
  assert.equal(report.mediaIntegrity.presentMediaCount, 1);
  assert.equal(report.mediaIntegrity.missingMediaCount, 0);
  assert.ok(report.limitations.every((l) => l.status === PPTX_INSPECT_STATUSES.NOT_INSPECTED));
});

test('PPTX Preflight Inspector: detects empty slide, low-text slide, missing media, missing metadata, unusual size, and chart', async () => {
  const bytes = await buildSamplePptx({
    withMetadata: false,
    widthEmu: 4572000, // 360 pt Portrait
    heightEmu: 9144000, // 720 pt
    includeEmptySlide: true,
    includeLowTextSlide: true,
    includeMissingMedia: true,
    includeChart: true,
  });
  const report = await inspectPptxPreflight(bytes, { name: 'warn.pptx', size: bytes.byteLength });

  assert.equal(report.status, PPTX_INSPECT_STATUSES.WARNING);
  assert.equal(report.presentationInfo.slideCount, 4);
  assert.equal(report.presentationInfo.orientation, 'Portrait');
  assert.equal(report.presentationInfo.isUnusualDimensions, true);
  assert.equal(report.mediaIntegrity.missingMediaCount, 1);
  assert.equal(report.mediaIntegrity.missingMediaList[0].target, 'ppt/media/missing.png');

  const codes = report.warnings.map((w) => w.code);
  assert.ok(codes.includes('missing_metadata'));
  assert.ok(codes.includes('empty_slides'));
  assert.ok(codes.includes('low_text_slides'));
  assert.ok(codes.includes('missing_media'));
  assert.ok(codes.includes('unusual_dimensions'));
  assert.ok(codes.includes('unsupported_elements'));
});

test('PPTX Preflight Inspector: rejects malformed non-PPTX files', async () => {
  await assert.rejects(
    () => inspectPptxPreflight(new Uint8Array([1, 2, 3, 4]), { name: 'bad.pptx', size: 4 }),
    /valid PowerPoint/i
  );
});
