/**
 * Client-Side PDF Health Inspector Engine (pdfjs-dist, 100% Local)
 * Structural & metadata inspection only — NOT an antivirus or malware scanner.
 */

import { destroyPdfJsDoc } from './pdf-utils.js';

export const HEALTH_LABELS = Object.freeze({
  HEALTHY: 'Healthy',
  WARNING: 'Warning',
  INFO: 'Information',
  NOT_INSPECTED: 'Not inspected',
});

/**
 * Inspect a PDF byte array using pdfjs-dist and return a structured health report.
 * @param {Uint8Array} bytes
 * @param {{ name?: string, size?: number }} fileMeta
 * @param {any} pdfjsLib
 */
export async function inspectPdfHealth(bytes, fileMeta, pdfjsLib) {
  let doc = null;
  try {
    doc = await pdfjsLib.getDocument({ data: bytes }).promise;
    const numPages = doc.numPages;

    let info = {};
    try {
      const meta = await doc.getMetadata();
      info = meta?.info || {};
    } catch {
      info = {};
    }

    let outlineCount = 0;
    try {
      const outline = await doc.getOutline();
      outlineCount = Array.isArray(outline) ? outline.length : 0;
    } catch {
      outlineCount = 0;
    }

    const OPS = pdfjsLib.OPS || {};
    const imageOps = new Set(
      [OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject].filter(
        (v) => typeof v === 'number'
      )
    );

    const pages = [];
    const sizeSet = new Set();

    for (let i = 1; i <= numPages; i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale: 1 });
      const widthPt = Math.round(vp.width);
      const heightPt = Math.round(vp.height);
      const orientation = widthPt > heightPt ? 'Landscape' : widthPt < heightPt ? 'Portrait' : 'Square';
      sizeSet.add(`${widthPt}x${heightPt}`);

      let textChars = 0;
      try {
        const tc = await page.getTextContent();
        textChars = (tc?.items || []).reduce((sum, it) => sum + String(it.str || '').trim().length, 0);
      } catch {
        textChars = 0;
      }

      let imageCount = 0;
      try {
        const opList = await page.getOperatorList();
        const fnArray = opList?.fnArray || [];
        for (let k = 0; k < fnArray.length; k++) {
          if (imageOps.has(fnArray[k])) imageCount++;
        }
      } catch {
        imageCount = 0;
      }

      let linkCount = 0;
      let annotationCount = 0;
      try {
        const annots = await page.getAnnotations();
        annotationCount = Array.isArray(annots) ? annots.length : 0;
        linkCount = Array.isArray(annots) ? annots.filter((a) => a.subtype === 'Link').length : 0;
      } catch {
        annotationCount = 0;
        linkCount = 0;
      }

      page.cleanup?.();

      const hasText = textChars > 0;
      const isApparentlyBlank = !hasText && imageCount === 0;
      const isImageOnly = !hasText && imageCount > 0;

      pages.push({
        pageNumber: i,
        widthPt,
        heightPt,
        orientation,
        rotation: page.rotate || 0,
        textChars,
        hasText,
        imageCount,
        annotationCount,
        linkCount,
        isApparentlyBlank,
        isImageOnly,
      });
    }

    const warnings = [];
    const hasMetadata = Boolean(info.Title || info.Author || info.Subject);
    if (!hasMetadata) {
      warnings.push({ label: HEALTH_LABELS.WARNING, message: 'Missing document metadata (Title, Author, and Subject are empty).' });
    }
    if (sizeSet.size > 1) {
      warnings.push({ label: HEALTH_LABELS.WARNING, message: `Mixed page sizes detected (${sizeSet.size} distinct dimensions).` });
    }
    const unusualPages = pages.filter((p) => p.widthPt < 72 || p.heightPt < 72 || p.widthPt > 3000 || p.heightPt > 3000);
    if (unusualPages.length > 0) {
      warnings.push({ label: HEALTH_LABELS.WARNING, message: `${unusualPages.length} page(s) have unusual dimensions (<72 pt or >3000 pt).` });
    }
    const blankPages = pages.filter((p) => p.isApparentlyBlank);
    if (blankPages.length > 0) {
      warnings.push({ label: HEALTH_LABELS.WARNING, message: `${blankPages.length} page(s) appear blank (no text or image operators found).` });
    }
    const imageOnlyPages = pages.filter((p) => p.isImageOnly);
    if (imageOnlyPages.length > 0) {
      warnings.push({ label: HEALTH_LABELS.INFO, message: `${imageOnlyPages.length} page(s) appear image-based/scanned with no extractable text.` });
    }

    const fileSize = Number(fileMeta?.size ?? bytes.length);
    const bytesPerPage = numPages > 0 ? fileSize / numPages : 0;
    if (numPages > 0 && (bytesPerPage < 512 || bytesPerPage > 10 * 1024 * 1024)) {
      warnings.push({ label: HEALTH_LABELS.WARNING, message: `Unusual file size per page (${Math.round(bytesPerPage)} bytes/page).` });
    }

    const hasWarnings = warnings.some((w) => w.label === HEALTH_LABELS.WARNING);

    return {
      status: hasWarnings ? HEALTH_LABELS.WARNING : HEALTH_LABELS.HEALTHY,
      disclaimer: 'Structural inspection only. Not an antivirus, malware, or security scanner.',
      documentInfo: {
        filename: fileMeta?.name || 'document.pdf',
        fileSizeBytes: fileSize,
        pageCount: numPages,
        pdfVersion: info.PDFFormatVersion || 'Not reported',
        title: info.Title || '',
        author: info.Author || '',
        subject: info.Subject || '',
        creator: info.Creator || '',
        producer: info.Producer || '',
        creationDate: info.CreationDate || '',
        modDate: info.ModDate || '',
        hasMetadata,
        outlineItems: outlineCount,
        encrypted: false,
      },
      pages,
      warnings,
      notInspected: [
        'Malware, JavaScript actions, and security threat scanning (Not inspected)',
        'Full embedded font-subset glyph table integrity (Not inspected)',
      ],
    };
  } finally {
    await destroyPdfJsDoc(doc);
  }
}
