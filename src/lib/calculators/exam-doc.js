/**
 * Pure validation helper for Exam Document Studio.
 */

/**
 * Validate an output image against an examination document specification.
 * @param {{ width: number, height: number, sizeBytes: number, mime: string }} actual
 * @param {{ formats: string[], minKb: number, maxKb: number, minWidth?: number, minHeight?: number, maxWidth?: number, maxHeight?: number }} spec
 * @returns {{ ok: boolean, issues: string[] }}
 */
export function validateExamDocument(actual, spec) {
  const issues = [];
  if (!actual || !spec) return { ok: false, issues: ['Missing document or specification.'] };

  if (!spec.formats.includes(actual.mime)) {
    issues.push(`Format ${actual.mime} is not in allowed formats (${spec.formats.join(', ')}).`);
  }

  const sizeBytes = Number(actual.sizeBytes);
  const width = Number(actual.width);
  const height = Number(actual.height);

  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    issues.push('File size is invalid.');
  } else {
    const kb = sizeBytes / 1024;
    if (kb < spec.minKb) {
      issues.push(`File size (${kb.toFixed(1)} KB) is below minimum ${spec.minKb} KB.`);
    }
    if (kb > spec.maxKb) {
      issues.push(`File size (${kb.toFixed(1)} KB) exceeds maximum ${spec.maxKb} KB.`);
    }
  }

  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    issues.push('Image dimensions are invalid.');
  } else {
    if (spec.minWidth && width < spec.minWidth) {
      issues.push(`Width (${width} px) is below minimum ${spec.minWidth} px.`);
    }
    if (spec.maxWidth && width > spec.maxWidth) {
      issues.push(`Width (${width} px) exceeds maximum ${spec.maxWidth} px.`);
    }
    if (spec.minHeight && height < spec.minHeight) {
      issues.push(`Height (${height} px) is below minimum ${spec.minHeight} px.`);
    }
    if (spec.maxHeight && height > spec.maxHeight) {
      issues.push(`Height (${height} px) exceeds maximum ${spec.maxHeight} px.`);
    }
  }

  return { ok: issues.length === 0, issues };
}
