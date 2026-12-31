/**
 * Browser-Local OCR Studio helpers (lazy-loaded tesseract.js, Apache-2.0)
 */

export const OCR_LANGUAGES = {
  eng: { id: 'eng', label: 'English', approxSize: '~4 MB' },
  mar: { id: 'mar', label: 'Marathi (मराठी)', approxSize: '~2.5 MB' },
  'eng+mar': { id: 'eng+mar', label: 'English + Marathi', approxSize: '~6.5 MB' },
};

export async function createOcrWorker(lang = 'eng', onProgress) {
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker(lang, 1, {
    logger: (m) => {
      if (typeof onProgress === 'function' && m?.status) {
        const pct = typeof m.progress === 'number' ? Math.round(m.progress * 100) : null;
        onProgress({ status: m.status, progress: pct });
      }
    },
  });
  return worker;
}

export async function terminateOcrWorker(worker) {
  if (!worker) return;
  try {
    await worker.terminate();
  } catch {
    // Ignore cleanup errors
  }
}

/**
 * Map a MediaDevices getUserMedia error into a clear, user-facing message.
 * @param {any} err
 * @returns {string}
 */
export function getCameraErrorMessage(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera permission was denied. Allow camera access in your browser settings or upload a photo instead.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera was found on this device. You can upload a document photo instead.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Camera is currently in use by another app or unavailable. Close other camera apps and try again.';
  }
  return 'Unable to access the camera. Check browser permissions or upload a photo instead.';
}

/**
 * Check whether a <video> element has decoded a valid frame suitable for capture.
 * @param {any} videoEl
 * @returns {boolean}
 */
export function isVideoFrameReady(videoEl) {
  return Boolean(
    videoEl &&
    Number(videoEl.videoWidth) > 0 &&
    Number(videoEl.videoHeight) > 0
  );
}

export const DEFAULT_SCAN_ADJUSTMENTS = Object.freeze({
  brightness: 0,
  contrast: 0,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return Math.round(v);
}

/**
 * Compute Otsu global luminance threshold from a 256-bin histogram.
 * @param {ArrayLike<number>} histogram
 * @param {number} totalPixels
 * @returns {number}
 */
export function computeOtsuThreshold(histogram, totalPixels) {
  if (!totalPixels || totalPixels <= 0) return 128;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * (histogram[i] || 0);

  let sumB = 0;
  let wB = 0;
  let maxVariance = -1;
  let threshold = 128;

  for (let i = 0; i < 256; i++) {
    const count = histogram[i] || 0;
    wB += count;
    if (wB === 0) continue;
    const wF = totalPixels - wB;
    if (wF === 0) break;

    sumB += i * count;
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const variance = wB * wF * (mB - mF) * (mB - mF);
    if (variance > maxVariance) {
      maxVariance = variance;
      threshold = i;
    }
  }
  return maxVariance <= 0 ? 128 : threshold;
}

/**
 * Bradley-Roth integral-image adaptive local threshold for uneven lighting / shadows.
 * Runs in O(width * height) time with zero external dependencies.
 * @param {Uint8ClampedArray | number[]} rgba
 * @param {number} width
 * @param {number} height
 * @param {{ windowRatio?: number, bias?: number }} [options]
 */
export function applyAdaptiveThreshold(rgba, width, height, options = {}) {
  const w = Math.floor(Number(width) || 0);
  const h = Math.floor(Number(height) || 0);
  if (w < 1 || h < 1 || rgba.length < w * h * 4) return;

  const winSize = Math.max(8, Math.floor(Math.min(w, h) * (options.windowRatio ?? 0.125)));
  const half = Math.floor(winSize / 2);
  const bias = typeof options.bias === 'number' ? options.bias : 0.12; // 12% below local mean
  const stride = w + 1;
  // Use Float64Array so summed-area values never overflow above ~16.8 MP (exact up to 2^53 - 1)
  const integral = new Float64Array(stride * (h + 1));

  // Build summed-area table over luminance (already stored in R channel by caller)
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    const baseOut = (y + 1) * stride;
    const prevOut = y * stride;
    const rowOffset = y * w * 4;
    for (let x = 0; x < w; x++) {
      rowSum += rgba[rowOffset + x * 4];
      integral[baseOut + x + 1] = integral[prevOut + x + 1] + rowSum;
    }
  }

  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - half);
    const y1 = Math.min(h - 1, y + half);
    const top = y0 * stride;
    const bot = (y1 + 1) * stride;
    const rowOffset = y * w * 4;
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - half);
      const x1 = Math.min(w - 1, x + half);
      const area = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum =
        integral[bot + x1 + 1] -
        integral[top + x1 + 1] -
        integral[bot + x0] +
        integral[top + x0];
      const idx = rowOffset + x * 4;
      const bw = rgba[idx] * area < sum * (1 - bias) ? 0 : 255;
      rgba[idx] = rgba[idx + 1] = rgba[idx + 2] = bw;
    }
  }
}

/**
 * Apply brightness, contrast, and document scan filter in place on an RGBA buffer.
 * Keeps original source Blobs untouched when called on a render canvas buffer.
 * @param {Uint8ClampedArray | number[]} rgba
 * @param {{ mode?: 'original' | 'enhance' | 'bw' | 'adaptive', brightness?: number, contrast?: number, width?: number, height?: number }} [options]
 * @returns {{ threshold: number | null }}
 */
export function applyScanImageFilter(rgba, options = {}) {
  const mode = options.mode || 'enhance';
  const brightness = Math.max(-100, Math.min(100, Number(options.brightness) || 0));
  const contrast = Math.max(-100, Math.min(100, Number(options.contrast) || 0));

  const hasAdjustments = brightness !== 0 || contrast !== 0;
  const bOffset = brightness * 1.2;
  const cVal = contrast * 1.2;
  const cFactor = (259 * (cVal + 255)) / (255 * (259 - cVal));

  const applyBC = (val) => (hasAdjustments ? clampByte(cFactor * (val - 128) + 128 + bOffset) : val);

  if (mode === 'original') {
    if (hasAdjustments) {
      for (let i = 0; i < rgba.length; i += 4) {
        rgba[i] = applyBC(rgba[i]);
        rgba[i + 1] = applyBC(rgba[i + 1]);
        rgba[i + 2] = applyBC(rgba[i + 2]);
      }
    }
    return { threshold: null };
  }

  if (mode === 'enhance') {
    for (let i = 0; i < rgba.length; i += 4) {
      const r = applyBC(rgba[i]);
      const g = applyBC(rgba[i + 1]);
      const b = applyBC(rgba[i + 2]);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const v = lum > 175 ? 255 : Math.max(0, (lum - 20) * 1.15);
      rgba[i] = rgba[i + 1] = rgba[i + 2] = clampByte(v);
    }
    return { threshold: null };
  }

  if (mode === 'adaptive' && options.width && options.height) {
    for (let i = 0; i < rgba.length; i += 4) {
      const r = applyBC(rgba[i]);
      const g = applyBC(rgba[i + 1]);
      const b = applyBC(rgba[i + 2]);
      const lum = clampByte(0.299 * r + 0.587 * g + 0.114 * b);
      rgba[i] = rgba[i + 1] = rgba[i + 2] = lum;
    }
    applyAdaptiveThreshold(rgba, options.width, options.height);
    return { threshold: null };
  }

  // Black & White (Otsu global threshold)
  const totalPixels = Math.floor(rgba.length / 4);
  const histogram = new Uint32Array(256);
  for (let i = 0; i < rgba.length; i += 4) {
    const r = applyBC(rgba[i]);
    const g = applyBC(rgba[i + 1]);
    const b = applyBC(rgba[i + 2]);
    const lum = clampByte(0.299 * r + 0.587 * g + 0.114 * b);
    rgba[i] = rgba[i + 1] = rgba[i + 2] = lum;
    histogram[lum]++;
  }
  const threshold = computeOtsuThreshold(histogram, totalPixels);
  for (let i = 0; i < rgba.length; i += 4) {
    const bw = rgba[i] > threshold ? 255 : 0;
    rgba[i] = rgba[i + 1] = rgba[i + 2] = bw;
  }
  return { threshold };
}

export function getScanPageMimeType(format = 'jpg') {
  return String(format).toLowerCase() === 'png' ? 'image/png' : 'image/jpeg';
}

export function buildScanPageFilename(pageIndex, format = 'jpg') {
  const ext = String(format).toLowerCase() === 'png' ? 'png' : 'jpg';
  const num = Math.max(1, (Number(pageIndex) || 0) + 1);
  return `scan-page-${num}.${ext}`;
}

export function switchCameraFacingMode(current = 'environment') {
  return current === 'user' ? 'environment' : 'user';
}

/**
 * Acquire a camera MediaStream preferring the requested facingMode,
 * falling back to `{ video: true }` if the constraint is unsupported.
 * @param {MediaDevices} mediaDevices
 * @param {'environment' | 'user'} [facingMode='environment']
 * @returns {Promise<MediaStream>}
 */
export async function acquireCameraStream(mediaDevices, facingMode = 'environment') {
  if (!mediaDevices?.getUserMedia) {
    const err = new Error('Camera access is not supported in this browser.');
    err.name = 'NotSupportedError';
    throw err;
  }
  try {
    return await mediaDevices.getUserMedia({ video: { facingMode: { ideal: facingMode } } });
  } catch (err) {
    if (err?.name === 'OverconstrainedError' || err?.name === 'ConstraintNotSatisfiedError') {
      return mediaDevices.getUserMedia({ video: true });
    }
    throw err;
  }
}

/**
 * Parse and validate a PDF OCR page-range string (e.g. "1-5", "1,3,5", "2-4,7").
 * Empty input selects all pages [1..totalPages].
 * Rejects invalid syntax, inverted ranges, out-of-range numbers, and duplicates.
 * @param {string} input
 * @param {number} totalPages
 * @returns {{ ok: true, pages: number[] } | { ok: false, error: string }}
 */
export function parseOcrPageRanges(input, totalPages) {
  const max = Math.floor(Number(totalPages) || 0);
  if (max < 1) {
    return { ok: false, error: 'Document has no valid pages to process.' };
  }
  const raw = String(input ?? '').trim();
  if (!raw) {
    return { ok: true, pages: Array.from({ length: max }, (_, i) => i + 1) };
  }

  const seen = new Set();
  const pages = [];
  const parts = raw.split(',');

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) {
      return { ok: false, error: `Invalid page selection "${raw}". Remove extra commas.` };
    }
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > max || end > max) {
        return { ok: false, error: `Page range "${part}" is out of range (1–${max}).` };
      }
      if (start > end) {
        return { ok: false, error: `Invalid range "${part}": start page must be ≤ end page.` };
      }
      for (let p = start; p <= end; p++) {
        if (seen.has(p)) {
          return { ok: false, error: `Duplicate page ${p} in selection.` };
        }
        seen.add(p);
        pages.push(p);
      }
      continue;
    }

    if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p < 1 || p > max) {
        return { ok: false, error: `Page ${p} is out of range (1–${max}).` };
      }
      if (seen.has(p)) {
        return { ok: false, error: `Duplicate page ${p} in selection.` };
      }
      seen.add(p);
      pages.push(p);
      continue;
    }

    return { ok: false, error: `Invalid page token "${part}". Use formats like 1-5, 1,3,5, or 2-4,7.` };
  }

  return { ok: true, pages };
}

/**
 * Apply optional grayscale and contrast preprocessing in place on an RGBA buffer.
 * @param {Uint8ClampedArray | number[]} rgba
 * @param {{ grayscale?: boolean, contrast?: boolean }} [options]
 */
export function applyOcrPreprocessing(rgba, options = {}) {
  const useGray = Boolean(options.grayscale);
  const useContrast = Boolean(options.contrast);
  if (!useGray && !useContrast) return;

  const cFactor = (259 * (45 + 255)) / (255 * (259 - 45));
  for (let i = 0; i < rgba.length; i += 4) {
    let r = rgba[i];
    let g = rgba[i + 1];
    let b = rgba[i + 2];

    if (useGray) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = g = b = lum;
    }
    if (useContrast) {
      r = clampByte(cFactor * (r - 128) + 128);
      g = clampByte(cFactor * (g - 128) + 128);
      b = clampByte(cFactor * (b - 128) + 128);
    }
    rgba[i] = clampByte(r);
    rgba[i + 1] = clampByte(g);
    rgba[i + 2] = clampByte(b);
  }
}

/**
 * Summarize a single Tesseract confidence value (0–100) safely.
 * Never fabricates a score when missing or invalid.
 * @param {any} rawConfidence
 * @returns {{ value: number | null, label: string, warning: string }}
 */
export function summarizeOcrConfidence(rawConfidence) {
  if (typeof rawConfidence !== 'number' || !Number.isFinite(rawConfidence) || rawConfidence < 0 || rawConfidence > 100) {
    return {
      value: null,
      label: 'Unavailable',
      warning: 'Confidence score was not reported by the OCR engine. Review extracted text carefully.',
    };
  }
  const value = Math.round(rawConfidence);
  if (value >= 80) {
    return { value, label: 'High', warning: '' };
  }
  if (value >= 55) {
    return {
      value,
      label: 'Moderate',
      warning: 'Moderate confidence estimate — review punctuation, names, and Devanagari matras carefully.',
    };
  }
  return {
    value,
    label: 'Low',
    warning: 'Low confidence estimate — try rotating, enabling grayscale/contrast preprocessing, or using a clearer scan.',
  };
}

/**
 * Aggregate per-page OCR confidence scores safely.
 * @param {Array<{ pageNumber: number, confidence: number | null }>} pageScores
 * @returns {{ value: number | null, label: string, warning: string }}
 */
export function summarizePageConfidences(pageScores) {
  if (!Array.isArray(pageScores) || pageScores.length === 0) {
    return summarizeOcrConfidence(null);
  }
  const valid = pageScores
    .map((p) => p?.confidence)
    .filter((c) => typeof c === 'number' && Number.isFinite(c) && c >= 0 && c <= 100);
  if (valid.length === 0) return summarizeOcrConfidence(null);
  const avg = valid.reduce((sum, n) => sum + n, 0) / valid.length;
  return summarizeOcrConfidence(avg);
}

export const DEVANAGARI_FONT_URL = '/fonts/NotoSansDevanagari.ttf';

/**
 * Lazy-load regenerator-runtime and @pdf-lib/fontkit only when Marathi/Unicode PDF embedding is needed.
 */
export async function loadFontkitWithRuntime() {
  await import('regenerator-runtime/runtime.js');
  const mod = await import('@pdf-lib/fontkit');
  return mod.default || mod;
}

/**
 * Register fontkit and embed the Devanagari Unicode font with subsetting enabled.
 * @param {any} pdf
 * @param {() => Promise<Uint8Array | ArrayBuffer>} loadFontBytesFn
 * @param {() => Promise<any>} [loadFontkitFn]
 */
export async function embedDevanagariOcrFont(pdf, loadFontBytesFn, loadFontkitFn = loadFontkitWithRuntime) {
  const fontkit = await loadFontkitFn();
  if (!fontkit) throw new Error('Unable to initialize Unicode fontkit runtime.');
  pdf.registerFontkit(fontkit);

  const fontBytes = await loadFontBytesFn();
  if (!fontBytes || fontBytes.byteLength === 0) {
    throw new Error('Marathi Unicode font data is empty or unavailable.');
  }
  return pdf.embedFont(fontBytes, { subset: true });
}

/**
 * Draw invisible selectable OCR word layer mapped from canvas coordinates to PDF points.
 */
export function drawOcrWordLayer({
  page,
  words,
  canvasWidth,
  canvasHeight,
  pageWidth,
  pageHeight,
  asciiFont,
  unicodeFont,
  rgb,
}) {
  if (!Array.isArray(words) || !canvasWidth || !canvasHeight) return;
  for (const w of words) {
    const raw = String(w?.text || '').trim();
    if (!raw || !w.bbox) continue;
    const isAscii = /^[\x20-\x7E]+$/.test(raw);
    const activeFont = isAscii ? asciiFont : unicodeFont;
    if (!activeFont) continue;

    const text = isAscii ? raw : raw;
    const x = (w.bbox.x0 / canvasWidth) * pageWidth;
    const y = pageHeight - (w.bbox.y1 / canvasHeight) * pageHeight;
    const h = Math.max(6, ((w.bbox.y1 - w.bbox.y0) / canvasHeight) * pageHeight);

    try {
      page.drawText(text, {
        x,
        y: Math.max(0, y),
        size: h,
        font: activeFont,
        color: rgb(0, 0, 0),
        opacity: 0,
      });
    } catch {
      // Skip individual unencodable glyph tokens safely
    }
  }
}
