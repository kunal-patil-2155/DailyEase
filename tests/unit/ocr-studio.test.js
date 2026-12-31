import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  OCR_LANGUAGES,
  terminateOcrWorker,
  getCameraErrorMessage,
  isVideoFrameReady,
  DEFAULT_SCAN_ADJUSTMENTS,
  computeOtsuThreshold,
  applyScanImageFilter,
  getScanPageMimeType,
  buildScanPageFilename,
  switchCameraFacingMode,
  acquireCameraStream,
  parseOcrPageRanges,
  applyOcrPreprocessing,
  summarizeOcrConfidence,
  summarizePageConfidences,
  embedDevanagariOcrFont,
  drawOcrWordLayer,
} from '../../src/lib/calculators/ocr-studio.js';

test('OCR Studio: defines English, Marathi, and combined language metadata', () => {
  assert.equal(OCR_LANGUAGES.eng.id, 'eng');
  assert.equal(OCR_LANGUAGES.mar.id, 'mar');
  assert.equal(OCR_LANGUAGES['eng+mar'].id, 'eng+mar');
});

test('OCR Studio: terminateOcrWorker handles null and mock workers safely', async () => {
  let terminated = false;
  await terminateOcrWorker(null);
  await terminateOcrWorker({ terminate: async () => { terminated = true; } });
  assert.equal(terminated, true);
});

test('OCR Studio: embeds English, Marathi (matras/conjuncts), and mixed searchable PDF layers', async () => {
  const fontBytes = fs.readFileSync('public/fonts/NotoSansDevanagari.ttf');
  const pdf = await PDFDocument.create();
  const asciiFont = await pdf.embedFont(StandardFonts.Helvetica);
  const unicodeFont = await embedDevanagariOcrFont(pdf, async () => fontBytes);

  const page = pdf.addPage([600, 150]);
  drawOcrWordLayer({
    page,
    canvasWidth: 600,
    canvasHeight: 150,
    pageWidth: 600,
    pageHeight: 150,
    asciiFont,
    unicodeFont,
    rgb,
    words: [
      { text: 'DailyEase', bbox: { x0: 20, y0: 20, x1: 120, y1: 45 } },
      { text: 'नमस्कार', bbox: { x0: 130, y0: 20, x1: 240, y1: 45 } },
      { text: 'महाराष्ट्र', bbox: { x0: 250, y0: 20, x1: 380, y1: 45 } },
    ],
  });

  const outBytes = await pdf.save();
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(outBytes) }).promise;
  const p = await doc.getPage(1);
  const tc = await p.getTextContent();
  const extracted = tc.items.map((it) => it.str).join(' ');
  await doc.destroy?.();

  assert.match(extracted, /DailyEase/);
  assert.match(extracted, /नमस्कार/);
  assert.match(extracted, /महाराष्ट्र/);
});

test('OCR Studio: embedDevanagariOcrFont rejects empty font bytes and fontkit failures', async () => {
  const pdf = await PDFDocument.create();
  await assert.rejects(
    () => embedDevanagariOcrFont(pdf, async () => new Uint8Array(0)),
    /empty or unavailable/i
  );
  await assert.rejects(
    () => embedDevanagariOcrFont(pdf, async () => new Uint8Array([1, 2]), async () => null),
    /fontkit/i
  );
});

test('OCR Studio S-1A: getCameraErrorMessage maps permission, missing, and busy errors clearly', () => {
  assert.match(getCameraErrorMessage({ name: 'NotAllowedError' }), /permission was denied/i);
  assert.match(getCameraErrorMessage({ name: 'NotFoundError' }), /no camera was found/i);
  assert.match(getCameraErrorMessage({ name: 'NotReadableError' }), /in use/i);
  assert.match(getCameraErrorMessage({ name: 'UnknownError' }), /unable to access/i);
});

test('OCR Studio S-1A: isVideoFrameReady rejects zero-sized and null video elements', () => {
  assert.equal(isVideoFrameReady(null), false);
  assert.equal(isVideoFrameReady({ videoWidth: 0, videoHeight: 0 }), false);
  assert.equal(isVideoFrameReady({ videoWidth: 1280, videoHeight: 0 }), false);
  assert.equal(isVideoFrameReady({ videoWidth: 1280, videoHeight: 720 }), true);
});

test('Scanner S-1B1: applyScanImageFilter supports original, enhance, B&W Otsu, and brightness/contrast', () => {
  assert.deepEqual(DEFAULT_SCAN_ADJUSTMENTS, { brightness: 0, contrast: 0 });

  // Original with brightness boost
  const orig = new Uint8ClampedArray([100, 100, 100, 255]);
  applyScanImageFilter(orig, { mode: 'original', brightness: 20, contrast: 0 });
  assert.ok(orig[0] > 100);
  assert.equal(orig[3], 255);

  // Enhance turns light paper to pure white
  const paper = new Uint8ClampedArray([210, 210, 210, 255, 30, 30, 30, 255]);
  applyScanImageFilter(paper, { mode: 'enhance' });
  assert.equal(paper[0], 255);
  assert.ok(paper[4] < 30);

  // B&W Otsu separates dark text from bright background
  const bw = new Uint8ClampedArray([
    20, 20, 20, 255,
    25, 25, 25, 255,
    230, 230, 230, 255,
    240, 240, 240, 255,
  ]);
  const res = applyScanImageFilter(bw, { mode: 'bw' });
  assert.ok(res.threshold !== null && res.threshold >= 25 && res.threshold < 230);
  assert.equal(bw[0], 0);
  assert.equal(bw[4], 0);
  assert.equal(bw[8], 255);
  assert.equal(bw[12], 255);

  // Uniform histogram falls back to 128
  const flatHist = new Uint32Array(256);
  flatHist[100] = 50;
  assert.equal(computeOtsuThreshold(flatHist, 50), 128);
});

test('Scanner S-1B1: individual page export helpers return correct MIME types and filenames', () => {
  assert.equal(getScanPageMimeType('jpg'), 'image/jpeg');
  assert.equal(getScanPageMimeType('png'), 'image/png');
  assert.equal(buildScanPageFilename(0, 'jpg'), 'scan-page-1.jpg');
  assert.equal(buildScanPageFilename(2, 'png'), 'scan-page-3.png');
});

test('Scanner S-1B1: camera switching and mocked acquireCameraStream fallback', async () => {
  assert.equal(switchCameraFacingMode('environment'), 'user');
  assert.equal(switchCameraFacingMode('user'), 'environment');

  const calls = [];
  const mockStream = { id: 's1', getTracks: () => [] };
  const stream = await acquireCameraStream(
    {
      getUserMedia: async (constraints) => {
        calls.push(constraints);
        if (constraints.video?.facingMode) {
          const e = new Error('overconstrained');
          e.name = 'OverconstrainedError';
          throw e;
        }
        return mockStream;
      },
    },
    'environment'
  );
  assert.equal(stream, mockStream);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], { video: { facingMode: { ideal: 'environment' } } });
  assert.deepEqual(calls[1], { video: true });
});

test('OCR Studio S-1B2: parseOcrPageRanges validates syntax, bounds, and duplicates', () => {
  assert.deepEqual(parseOcrPageRanges('', 5), { ok: true, pages: [1, 2, 3, 4, 5] });
  assert.deepEqual(parseOcrPageRanges('1-3', 5), { ok: true, pages: [1, 2, 3] });
  assert.deepEqual(parseOcrPageRanges('1,3,5', 5), { ok: true, pages: [1, 3, 5] });
  assert.deepEqual(parseOcrPageRanges('2-4,7', 8), { ok: true, pages: [2, 3, 4, 7] });

  assert.equal(parseOcrPageRanges('0-2', 5).ok, false);
  assert.equal(parseOcrPageRanges('2-6', 5).ok, false);
  assert.equal(parseOcrPageRanges('5-2', 5).ok, false);
  assert.equal(parseOcrPageRanges('1,2,2', 5).ok, false);
  assert.equal(parseOcrPageRanges('1,,3', 5).ok, false);
  assert.equal(parseOcrPageRanges('abc', 5).ok, false);
});

test('OCR Studio S-1B2: applyOcrPreprocessing handles grayscale and contrast boost', () => {
  const rgba = new Uint8ClampedArray([200, 100, 50, 255]);
  applyOcrPreprocessing(rgba, { grayscale: true, contrast: false });
  assert.equal(rgba[0], rgba[1]);
  assert.equal(rgba[1], rgba[2]);
  assert.equal(rgba[3], 255);

  const contrastPx = new Uint8ClampedArray([180, 180, 180, 255, 80, 80, 80, 255]);
  applyOcrPreprocessing(contrastPx, { grayscale: false, contrast: true });
  assert.ok(contrastPx[0] > 180);
  assert.ok(contrastPx[4] < 80);
});

test('OCR Studio S-1B2: confidence helpers handle valid, low, missing, and invalid data', () => {
  assert.equal(summarizeOcrConfidence(92.4).label, 'High');
  assert.equal(summarizeOcrConfidence(92.4).value, 92);
  assert.equal(summarizeOcrConfidence(68).label, 'Moderate');
  assert.equal(summarizeOcrConfidence(40).label, 'Low');
  assert.match(summarizeOcrConfidence(40).warning, /Low confidence/i);
  assert.equal(summarizeOcrConfidence(null).value, null);
  assert.equal(summarizeOcrConfidence(NaN).label, 'Unavailable');
  assert.equal(summarizeOcrConfidence(150).value, null);

  const agg = summarizePageConfidences([
    { pageNumber: 1, confidence: 80 },
    { pageNumber: 2, confidence: 60 },
    { pageNumber: 3, confidence: null },
  ]);
  assert.equal(agg.value, 70);
  assert.equal(agg.label, 'Moderate');
  assert.equal(summarizePageConfidences([]).value, null);
});

test('Scanner S-1C: adaptive B&W threshold handles uneven lighting cleanly', () => {
  // 16x16 image: left side bright paper (220), right side shadowed paper (120),
  // with a dark text pixel on each side (60 on bright side, 40 on shadow side).
  const w = 16;
  const h = 16;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const base = x < 8 ? 220 : 120;
      rgba[idx] = rgba[idx + 1] = rgba[idx + 2] = base;
      rgba[idx + 3] = 255;
    }
  }
  const brightText = (8 * w + 3) * 4;
  const shadowText = (8 * w + 12) * 4;
  rgba[brightText] = rgba[brightText + 1] = rgba[brightText + 2] = 60;
  rgba[shadowText] = rgba[shadowText + 1] = rgba[shadowText + 2] = 40;

  applyScanImageFilter(rgba, { mode: 'adaptive', width: w, height: h });
  assert.equal(rgba[brightText], 0);
  assert.equal(rgba[shadowText], 0);
  assert.equal(rgba[(2 * w + 2) * 4], 255);
  assert.equal(rgba[(2 * w + 13) * 4], 255);

  // Invalid dimensions and undersized buffers must no-op safely
  const empty = new Uint8ClampedArray(0);
  assert.doesNotThrow(() => applyScanImageFilter(empty, { mode: 'adaptive', width: 0, height: 0 }));
  assert.doesNotThrow(() => applyScanImageFilter(empty, { mode: 'adaptive', width: -4, height: 10 }));
  assert.doesNotThrow(() => applyScanImageFilter(new Uint8ClampedArray(16), { mode: 'adaptive', width: 10, height: 10 }));
});
