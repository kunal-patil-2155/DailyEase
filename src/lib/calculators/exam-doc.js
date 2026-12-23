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

  const kb = actual.sizeBytes / 1024;
  if (kb < spec.minKb) {
    issues.push(`File size (${kb.toFixed(1)} KB) is below minimum ${spec.minKb} KB.`);
  }
  if (kb > spec.maxKb) {
    issues.push(`File size (${kb.toFixed(1)} KB) exceeds maximum ${spec.maxKb} KB.`);
  }

  if (spec.minWidth && actual.width < spec.minWidth) {
    issues.push(`Width (${actual.width} px) is below minimum ${spec.minWidth} px.`);
  }
  if (spec.maxWidth && actual.width > spec.maxWidth) {
    issues.push(`Width (${actual.width} px) exceeds maximum ${spec.maxWidth} px.`);
  }
  if (spec.minHeight && actual.height < spec.minHeight) {
    issues.push(`Height (${actual.height} px) is below minimum ${spec.minHeight} px.`);
  }
  if (spec.maxHeight && actual.height > spec.maxHeight) {
    issues.push(`Height (${actual.height} px) exceeds maximum ${spec.maxHeight} px.`);
  }

  return { ok: issues.length === 0, issues };
}
