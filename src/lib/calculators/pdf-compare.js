/**
 * Client-Side PDF Compare Engine (pdfjs-dist, 100% Local)
 * Compares metadata, page counts, dimensions/orientation/rotation, and extracted text.
 * Does not invent similarity percentages or claim pixel-perfect visual equivalence.
 */

import { destroyPdfJsDoc } from './pdf-utils.js';

export const COMPARE_STATUS = Object.freeze({
  ADDED: 'Added',
  REMOVED: 'Removed',
  MODIFIED: 'Modified',
  UNCHANGED: 'Unchanged',
  UNABLE: 'Unable to compare',
});

async function extractPdfSnapshot(bytes, fileMeta, pdfjsLib) {
  let doc = null;
  try {
    doc = await pdfjsLib.getDocument({ data: new Uint8Array(bytes).slice() }).promise;
    let info = {};
    try {
      const meta = await doc.getMetadata();
      info = meta?.info || {};
    } catch {
      info = {};
    }

    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale: 1 });
      const widthPt = Math.round(vp.width);
      const heightPt = Math.round(vp.height);
      const orientation = widthPt > heightPt ? 'Landscape' : widthPt < heightPt ? 'Portrait' : 'Square';

      let textLines = [];
      let text = '';
      try {
        const tc = await page.getTextContent();
        const items = tc?.items || [];
        let cur = '';
        for (const it of items) {
          cur += it.str || '';
          if (it.hasEOL) {
            const trimmed = cur.trim();
            if (trimmed) textLines.push(trimmed);
            cur = '';
          }
        }
        if (cur.trim()) textLines.push(cur.trim());
        text = textLines.join('\n');
      } catch {
        textLines = [];
        text = '';
      }

      page.cleanup?.();
      pages.push({
        pageNumber: i,
        widthPt,
        heightPt,
        orientation,
        rotation: page.rotate || 0,
        text,
        textLines,
        hasText: text.trim().length > 0,
      });
    }

    return {
      filename: fileMeta?.name || 'document.pdf',
      fileSizeBytes: Number(fileMeta?.size ?? bytes.length),
      pageCount: doc.numPages,
      title: info.Title || '',
      author: info.Author || '',
      subject: info.Subject || '',
      pages,
    };
  } finally {
    await destroyPdfJsDoc(doc);
  }
}

function diffLines(linesA, linesB) {
  const setA = new Set(linesA);
  const setB = new Set(linesB);
  const removed = linesA.filter((l) => !setB.has(l));
  const added = linesB.filter((l) => !setA.has(l));
  return { added, removed };
}

/**
 * Compare two PDF byte arrays using pdfjs-dist.
 */
export async function comparePdfDocuments(bytesA, metaA, bytesB, metaB, pdfjsLib) {
  const snapA = await extractPdfSnapshot(bytesA, metaA, pdfjsLib);
  const snapB = await extractPdfSnapshot(bytesB, metaB, pdfjsLib);

  const metadataDiffs = [];
  for (const field of ['title', 'author', 'subject']) {
    if (snapA[field] !== snapB[field]) {
      metadataDiffs.push({
        field,
        a: snapA[field] || '(empty)',
        b: snapB[field] || '(empty)',
      });
    }
  }

  const maxPages = Math.max(snapA.pageCount, snapB.pageCount);
  const pageComparisons = [];

  for (let i = 0; i < maxPages; i++) {
    const pA = snapA.pages[i] || null;
    const pB = snapB.pages[i] || null;
    const pageNumber = i + 1;

    if (!pA && pB) {
      pageComparisons.push({
        pageNumber,
        status: COMPARE_STATUS.ADDED,
        dimensionChanged: true,
        aDims: null,
        bDims: `${pB.widthPt}×${pB.heightPt} (${pB.orientation}, ${pB.rotation}°)`,
        addedLines: pB.textLines,
        removedLines: [],
        note: 'Page added in PDF B.',
      });
      continue;
    }

    if (pA && !pB) {
      pageComparisons.push({
        pageNumber,
        status: COMPARE_STATUS.REMOVED,
        dimensionChanged: true,
        aDims: `${pA.widthPt}×${pA.heightPt} (${pA.orientation}, ${pA.rotation}°)`,
        bDims: null,
        addedLines: [],
        removedLines: pA.textLines,
        note: 'Page removed in PDF B.',
      });
      continue;
    }

    const aDims = `${pA.widthPt}×${pA.heightPt} (${pA.orientation}, ${pA.rotation}°)`;
    const bDims = `${pB.widthPt}×${pB.heightPt} (${pB.orientation}, ${pB.rotation}°)`;
    const dimensionChanged = aDims !== bDims;

    if (!pA.hasText && !pB.hasText) {
      pageComparisons.push({
        pageNumber,
        status: dimensionChanged ? COMPARE_STATUS.MODIFIED : COMPARE_STATUS.UNABLE,
        dimensionChanged,
        aDims,
        bDims,
        addedLines: [],
        removedLines: [],
        note: dimensionChanged
          ? 'Dimensions/orientation changed; no extractable text on either page (likely image-based/blank).'
          : 'No extractable text on either page (likely image-based/scanned or blank). Text comparison unavailable.',
      });
      continue;
    }

    const { added, removed } = diffLines(pA.textLines, pB.textLines);
    const textChanged = added.length > 0 || removed.length > 0 || pA.text !== pB.text;
    const status = textChanged || dimensionChanged ? COMPARE_STATUS.MODIFIED : COMPARE_STATUS.UNCHANGED;

    pageComparisons.push({
      pageNumber,
      status,
      dimensionChanged,
      aDims,
      bDims,
      addedLines: added,
      removedLines: removed,
      note: status === COMPARE_STATUS.UNCHANGED ? 'Extracted text and dimensions match.' : 'Differences detected.',
    });
  }

  const counts = {
    added: pageComparisons.filter((p) => p.status === COMPARE_STATUS.ADDED).length,
    removed: pageComparisons.filter((p) => p.status === COMPARE_STATUS.REMOVED).length,
    modified: pageComparisons.filter((p) => p.status === COMPARE_STATUS.MODIFIED).length,
    unchanged: pageComparisons.filter((p) => p.status === COMPARE_STATUS.UNCHANGED).length,
    unable: pageComparisons.filter((p) => p.status === COMPARE_STATUS.UNABLE).length,
  };

  const overallStatus =
    metadataDiffs.length === 0 &&
    counts.added === 0 &&
    counts.removed === 0 &&
    counts.modified === 0 &&
    counts.unable === 0
      ? 'No differences detected (extracted text, dimensions & metadata match)'
      : 'Differences or uncomparable pages detected';

  return {
    overallStatus,
    disclaimer: 'Compares extracted text, page dimensions, orientation, rotation, and metadata. Not a pixel-by-pixel visual diff.',
    docA: {
      filename: snapA.filename,
      fileSizeBytes: snapA.fileSizeBytes,
      pageCount: snapA.pageCount,
      title: snapA.title,
      author: snapA.author,
      subject: snapA.subject,
    },
    docB: {
      filename: snapB.filename,
      fileSizeBytes: snapB.fileSizeBytes,
      pageCount: snapB.pageCount,
      title: snapB.title,
      author: snapB.author,
      subject: snapB.subject,
    },
    metadataDiffs,
    counts,
    pages: pageComparisons,
  };
}
