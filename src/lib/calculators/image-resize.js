/**
 * Pure dimension calculation helpers for client-side Image Resizer.
 */

/**
 * Compute resized integer dimensions, optionally preserving aspect ratio.
 * @param {{ origW: number, origH: number, targetW?: number, targetH?: number, maintainAspect?: boolean, changedAxis?: 'w'|'h' }} opts
 * @returns {{ width: number, height: number } | null}
 */
export function computeResizedDimensions({
  origW,
  origH,
  targetW,
  targetH,
  maintainAspect = true,
  changedAxis = 'w',
}) {
  if (!Number.isFinite(origW) || !Number.isFinite(origH) || origW <= 0 || origH <= 0) return null;
  const w = Number(targetW);
  const h = Number(targetH);

  if (maintainAspect) {
    if (changedAxis === 'w') {
      if (!Number.isFinite(w) || w < 1 || w > 10000) return null;
      return {
        width: Math.round(w),
        height: Math.max(1, Math.round((w / origW) * origH)),
      };
    }
    if (!Number.isFinite(h) || h < 1 || h > 10000) return null;
    return {
      width: Math.max(1, Math.round((h / origH) * origW)),
      height: Math.round(h),
    };
  }

  if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1 || w > 10000 || h > 10000) {
    return null;
  }
  return { width: Math.round(w), height: Math.round(h) };
}

/**
 * Compute resized dimensions by percentage (1 - 400%).
 * @param {number} origW
 * @param {number} origH
 * @param {number} percent
 * @returns {{ width: number, height: number } | null}
 */
export function computePercentageDimensions(origW, origH, percent) {
  if (!Number.isFinite(origW) || !Number.isFinite(origH) || origW <= 0 || origH <= 0) return null;
  const p = Number(percent);
  if (!Number.isFinite(p) || p <= 0 || p > 400) return null;
  const scale = p / 100;
  return {
    width: Math.max(1, Math.round(origW * scale)),
    height: Math.max(1, Math.round(origH * scale)),
  };
}
