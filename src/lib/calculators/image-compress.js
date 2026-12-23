/**
 * Pure helper utilities for client-side Image Compressor.
 */

/**
 * Convert target size value + unit ('KB' | 'MB') to bytes.
 * @param {number|string} value
 * @param {'KB'|'MB'} [unit]
 * @returns {number|null}
 */
export function parseTargetBytes(value, unit = 'KB') {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  const mult = unit === 'MB' ? 1024 * 1024 : 1024;
  return Math.round(n * mult);
}

/**
 * Compute scaled integer dimensions preserving aspect ratio.
 * @param {number} origW
 * @param {number} origH
 * @param {number} scale
 * @returns {{ width: number, height: number } | null}
 */
export function computeScaledDimensions(origW, origH, scale = 1) {
  if (!Number.isFinite(origW) || !Number.isFinite(origH) || origW <= 0 || origH <= 0) return null;
  if (!Number.isFinite(scale) || scale <= 0) return null;
  return {
    width: Math.max(1, Math.round(origW * scale)),
    height: Math.max(1, Math.round(origH * scale)),
  };
}

/**
 * Calculate byte and percentage savings.
 * @param {number} originalBytes
 * @param {number} outputBytes
 * @returns {{ savedBytes: number, savedPercent: number }}
 */
export function calculateSavings(originalBytes, outputBytes) {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0 || !Number.isFinite(outputBytes) || outputBytes < 0) {
    return { savedBytes: 0, savedPercent: 0 };
  }
  const savedBytes = Math.max(0, originalBytes - outputBytes);
  const savedPercent = Number(((savedBytes / originalBytes) * 100).toFixed(1));
  return { savedBytes, savedPercent };
}

/**
 * Verify whether actual output Blob size satisfies targetBytes.
 * @param {number} actualBytes
 * @param {number|null} targetBytes
 * @returns {boolean}
 */
export function isTargetMet(actualBytes, targetBytes) {
  if (targetBytes === null || targetBytes === undefined) return true;
  if (!Number.isFinite(actualBytes) || !Number.isFinite(targetBytes)) return false;
  return actualBytes <= targetBytes;
}

/**
 * Resolve actual output MIME type and file extension, preventing mislabeling
 * when a browser falls back (e.g. AVIF unsupported -> image/png).
 * @param {string} requestedMime
 * @param {string} actualBlobType
 * @returns {{ mime: string, ext: string, fellBack: boolean }}
 */
export function resolveOutputMimeAndExt(requestedMime, actualBlobType) {
  const actual = (actualBlobType || requestedMime || 'image/jpeg').toLowerCase();
  const extMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
  };
  const mime = extMap[actual] ? actual : 'image/png';
  return {
    mime,
    ext: extMap[mime],
    fellBack: Boolean(requestedMime && requestedMime !== 'auto' && mime !== requestedMime.toLowerCase()),
  };
}
