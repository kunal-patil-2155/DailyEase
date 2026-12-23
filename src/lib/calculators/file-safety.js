/**
 * Shared browser-local file, image, and PDF safety limits for DailyEase.
 */

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_IMAGE_PIXELS = 40_000_000; // 40 MP
export const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_PDF_PAGES = 150;

export function validateImageFile(file) {
  if (!file || typeof file.size !== 'number') return { ok: false, error: 'No image file provided.' };
  if (file.size <= 0) return { ok: false, error: `${file.name || 'File'} is empty (0 bytes).` };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: `${file.name || 'Image'} exceeds 25 MB limit.` };
  const nameOk = /\.(png|jpe?g|webp|avif)$/i.test(file.name || '');
  const mimeOk = /^image\/(png|jpeg|webp|avif)$/i.test(file.type || '');
  if (!nameOk && !mimeOk) return { ok: false, error: `${file.name || 'File'} is not a supported image (PNG, JPEG, WebP, AVIF).` };
  return { ok: true };
}

export function validateImageDimensions(width, height) {
  const w = Number(width);
  const h = Number(height);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1) {
    return { ok: false, error: 'Invalid image dimensions.' };
  }
  if (w > 10000 || h > 10000 || w * h > MAX_IMAGE_PIXELS) {
    return { ok: false, error: `Image (${w}×${h}) exceeds 40 MP / 10,000 px browser safety limit.` };
  }
  return { ok: true };
}

export function validatePdfFile(file) {
  if (!file || typeof file.size !== 'number') return { ok: false, error: 'No PDF file provided.' };
  if (file.size <= 0) return { ok: false, error: `${file.name || 'PDF'} is empty (0 bytes).` };
  if (file.size > MAX_PDF_BYTES) return { ok: false, error: `${file.name || 'PDF'} exceeds 50 MB browser limit.` };
  const nameOk = /\.pdf$/i.test(file.name || '');
  const mimeOk = file.type === 'application/pdf' || file.type === '';
  if (!nameOk && !mimeOk) return { ok: false, error: `${file.name || 'File'} is not a valid PDF.` };
  return { ok: true };
}

export function validatePdfPageCount(pages) {
  const n = Number(pages);
  if (!Number.isInteger(n) || n < 1) return { ok: false, error: 'PDF has no readable pages.' };
  if (n > MAX_PDF_PAGES) return { ok: false, error: `PDF has ${n} pages, exceeding the ${MAX_PDF_PAGES}-page browser limit.` };
  return { ok: true };
}
