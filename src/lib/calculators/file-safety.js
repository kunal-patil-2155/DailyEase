/**
 * Shared browser-local file, image, and PDF safety limits for DailyEase.
 */

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_IMAGE_PIXELS = 40_000_000; // 40 MP
export const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_PDF_PAGES = 150;
export const MAX_BATCH_IMAGES = 30;
export const MAX_BATCH_IMAGE_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_BATCH_PDFS = 20;
export const MAX_BATCH_PDF_BYTES = 150 * 1024 * 1024; // 150 MB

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

export function validateImageBatch(files) {
  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, error: 'Select at least one image file.' };
  }
  if (files.length > MAX_BATCH_IMAGES) {
    return { ok: false, error: `Select at most ${MAX_BATCH_IMAGES} images per batch.` };
  }
  let totalBytes = 0;
  for (const f of files) {
    const check = validateImageFile(f);
    if (!check.ok) return check;
    totalBytes += f.size || 0;
  }
  if (totalBytes > MAX_BATCH_IMAGE_BYTES) {
    return { ok: false, error: `Total image batch size exceeds ${MAX_BATCH_IMAGE_BYTES / (1024 * 1024)} MB.` };
  }
  return { ok: true };
}

export function validatePdfBatch(files) {
  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, error: 'Select at least one PDF file.' };
  }
  if (files.length > MAX_BATCH_PDFS) {
    return { ok: false, error: `Select at most ${MAX_BATCH_PDFS} PDF files per batch.` };
  }
  let totalBytes = 0;
  for (const f of files) {
    const check = validatePdfFile(f);
    if (!check.ok) return check;
    totalBytes += f.size || 0;
  }
  if (totalBytes > MAX_BATCH_PDF_BYTES) {
    return { ok: false, error: `Total PDF batch size exceeds ${MAX_BATCH_PDF_BYTES / (1024 * 1024)} MB.` };
  }
  return { ok: true };
}
