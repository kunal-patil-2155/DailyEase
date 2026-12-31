/**
 * Client-Side DOCX Structure Inspector Engine (JSZip OOXML, 100% Local)
 * Inspects OOXML structure, headers/footers, extended metadata, media/OLE inventory,
 * hyperlink & relationship integrity, and structured tables without simulating Word layout.
 */

import { loadJsZip } from './pptx-studio.js';
import { serializeCsv } from './excel-studio.js';
import { assertSafeZipArchive } from './document-studio.js';

export const DOCX_INSPECT_LABELS = Object.freeze({
  HEALTHY: 'Healthy',
  WARNING: 'Warning',
  INFO: 'Information',
  NOT_INSPECTED: 'Not inspected',
});

function decodeXml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function readTagText(xml, tagName) {
  if (!xml) return '';
  const re = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = xml.match(re);
  return m ? decodeXml(m[1].replace(/<[^>]+>/g, '')).trim() : '';
}

function extractParagraphTexts(xml) {
  const pMatches = String(xml || '').match(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g) || [];
  const out = [];
  for (const pXml of pMatches) {
    const textParts = (pXml.match(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g) || []).map((t) =>
      decodeXml(t.replace(/<[^>]+>/g, ''))
    );
    const joined = textParts.join('').trim();
    if (joined) out.push(joined);
  }
  return out;
}

function getZipEntrySize(entry) {
  if (!entry) return 0;
  if (entry._data && typeof entry._data.uncompressedSize === 'number') {
    return entry._data.uncompressedSize;
  }
  if (typeof entry.uncompressedSize === 'number') {
    return entry.uncompressedSize;
  }
  return 0;
}

function normalizeWordTarget(target) {
  const raw = String(target || '').trim().replace(/\\/g, '/');
  if (!raw) return '';
  if (raw.startsWith('/')) return raw.slice(1);
  if (raw.startsWith('../')) return raw.replace(/^(\.\.\/)+/, '');
  if (raw.startsWith('word/')) return raw;
  return `word/${raw}`;
}

function formatFromFilename(name) {
  const dot = String(name || '').lastIndexOf('.');
  return dot >= 0 ? name.slice(dot + 1).toUpperCase() : 'UNKNOWN';
}

/**
 * Inspect a .docx Uint8Array/ArrayBuffer and return a comprehensive structured report.
 * @param {Uint8Array | ArrayBuffer} bytes
 * @param {{ name?: string, size?: number }} fileMeta
 */
export async function inspectDocxStructure(bytes, fileMeta = {}) {
  const JSZip = await loadJsZip();
  const zip = await JSZip.loadAsync(bytes);
  assertSafeZipArchive(zip);

  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('This file is not a valid Word (.docx) package (missing word/document.xml).');
  }
  const docXml = await docFile.async('string');

  // Extended Core Metadata (docProps/core.xml)
  let title = '';
  let author = '';
  let subject = '';
  let keywords = '';
  let description = '';
  let created = '';
  let modified = '';
  let lastModifiedBy = '';
  const coreFile = zip.file('docProps/core.xml');
  if (coreFile) {
    const coreXml = await coreFile.async('string');
    title = readTagText(coreXml, 'dc:title');
    author = readTagText(coreXml, 'dc:creator');
    subject = readTagText(coreXml, 'dc:subject');
    keywords = readTagText(coreXml, 'cp:keywords');
    description = readTagText(coreXml, 'dc:description');
    created = readTagText(coreXml, 'dcterms:created');
    modified = readTagText(coreXml, 'dcterms:modified');
    lastModifiedBy = readTagText(coreXml, 'cp:lastModifiedBy');
  }

  // Application Metadata (docProps/app.xml)
  let application = '';
  let appVersion = '';
  let template = '';
  let declaredPages = '';
  let declaredWords = '';
  const appFile = zip.file('docProps/app.xml');
  if (appFile) {
    const appXml = await appFile.async('string');
    application = readTagText(appXml, 'Application');
    appVersion = readTagText(appXml, 'AppVersion');
    template = readTagText(appXml, 'Template');
    declaredPages = readTagText(appXml, 'Pages');
    declaredWords = readTagText(appXml, 'Words');
  }

  // Per-file Media Inventory (metadata-only, no pixel decoding)
  const mediaFiles = Object.keys(zip.files)
    .filter((n) => !zip.files[n].dir && /^word\/media\/.+/i.test(n))
    .sort();
  const mediaInventory = mediaFiles.map((path) => {
    const filename = path.split('/').pop();
    return {
      path,
      filename,
      format: formatFromFilename(filename),
      sizeBytes: getZipEntrySize(zip.files[path]),
    };
  });
  const embeddedImages = mediaInventory.length;

  // Embedded OLE Objects Inventory (word/embeddings/* + inline oleObject tags)
  const embeddingFiles = Object.keys(zip.files)
    .filter((n) => !zip.files[n].dir && /^word\/embeddings\/.+/i.test(n))
    .sort();
  const oleInventory = embeddingFiles.map((path) => {
    const filename = path.split('/').pop();
    return {
      path,
      filename,
      format: formatFromFilename(filename),
      sizeBytes: getZipEntrySize(zip.files[path]),
    };
  });
  const oleTagCount = (docXml.match(/<(?:w:oleObject|o:OLEObject)\b/gi) || []).length;

  // Relationships Map & Integrity Check (word/_rels/document.xml.rels)
  const relsMap = new Map();
  const brokenRelationships = [];
  const relsFile = zip.file('word/_rels/document.xml.rels');
  if (relsFile) {
    const relsXml = await relsFile.async('string');
    const relTags = relsXml.matchAll(/<Relationship\b[^>]*>/gi);
    for (const m of relTags) {
      const tag = m[0];
      const id = tag.match(/Id="([^"]+)"/i)?.[1] || '';
      const type = tag.match(/Type="([^"]+)"/i)?.[1] || '';
      const target = decodeXml(tag.match(/Target="([^"]+)"/i)?.[1] || '');
      const targetMode = tag.match(/TargetMode="([^"]+)"/i)?.[1] || '';
      if (id) {
        relsMap.set(id, { id, type, target, targetMode });
      }
      if (
        targetMode.toLowerCase() !== 'external' &&
        target &&
        /(?:media|embeddings|header|footer)/i.test(target)
      ) {
        const norm = normalizeWordTarget(target);
        const entry = zip.file(norm);
        if (!entry || entry.dir) {
          brokenRelationships.push({
            id: id || '(unknown)',
            type: type.split('/').pop() || 'relationship',
            target: norm,
            reason: 'Referenced internal package part is missing.',
          });
        }
      }
    }
  }

  // Hyperlinks (labels, targets, internal vs external, broken r:id)
  const hyperlinks = [];
  const hMatches = docXml.matchAll(/<w:hyperlink\b([^>]*)>([\s\S]*?)<\/w:hyperlink>/gi);
  for (const hm of hMatches) {
    const attrs = hm[1] || '';
    const inner = hm[2] || '';
    const rId = attrs.match(/r:id="([^"]+)"/i)?.[1] || '';
    const anchor = decodeXml(attrs.match(/w:anchor="([^"]+)"/i)?.[1] || '');
    const label = (inner.match(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g) || [])
      .map((t) => decodeXml(t.replace(/<[^>]+>/g, '')))
      .join('')
      .trim();

    if (rId) {
      const rel = relsMap.get(rId);
      if (!rel) {
        brokenRelationships.push({
          id: rId,
          type: 'hyperlink',
          target: anchor ? `#${anchor}` : '(missing)',
          reason: `Hyperlink references missing relationship ID "${rId}".`,
        });
        hyperlinks.push({
          label: label || '(empty)',
          target: '(broken)',
          kind: 'broken',
          broken: true,
        });
      } else {
        const isExternal =
          rel.targetMode.toLowerCase() === 'external' ||
          /^(https?:|mailto:|ftp:)/i.test(rel.target);
        const fullTarget = anchor && !rel.target.includes('#') ? `${rel.target}#${anchor}` : rel.target;
        hyperlinks.push({
          label: label || '(empty)',
          target: fullTarget,
          kind: isExternal ? 'external' : 'internal',
          broken: false,
        });
      }
    } else if (anchor) {
      hyperlinks.push({
        label: label || '(empty)',
        target: `#${anchor}`,
        kind: 'internal',
        broken: false,
      });
    } else {
      hyperlinks.push({
        label: label || '(empty)',
        target: '(no target)',
        kind: 'internal',
        broken: false,
      });
    }
  }

  let hyperlinkCount = hyperlinks.length;
  if (hyperlinkCount === 0) {
    for (const rel of relsMap.values()) {
      if (/relationships\/hyperlink$/i.test(rel.type)) {
        hyperlinkCount++;
        hyperlinks.push({
          label: '(link in rels)',
          target: rel.target,
          kind: rel.targetMode.toLowerCase() === 'external' ? 'external' : 'internal',
          broken: false,
        });
      }
    }
  }

  // Header & Footer Extraction (word/header*.xml, word/footer*.xml)
  const headerPaths = Object.keys(zip.files)
    .filter((n) => !zip.files[n].dir && /^word\/header\d*\.xml$/i.test(n))
    .sort();
  const footerPaths = Object.keys(zip.files)
    .filter((n) => !zip.files[n].dir && /^word\/footer\d*\.xml$/i.test(n))
    .sort();

  const headers = [];
  for (const hp of headerPaths) {
    const hXml = await zip.file(hp).async('string');
    const paragraphs = extractParagraphTexts(hXml);
    headers.push({ part: hp.split('/').pop(), paragraphs, text: paragraphs.join(' | ') });
  }

  const footers = [];
  for (const fp of footerPaths) {
    const fXml = await zip.file(fp).async('string');
    const paragraphs = extractParagraphTexts(fXml);
    footers.push({ part: fp.split('/').pop(), paragraphs, text: paragraphs.join(' | ') });
  }

  // Paragraphs & Headings
  const pMatches = docXml.match(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g) || [];
  const paragraphCount = pMatches.length;
  let emptyParagraphs = 0;
  let wordCount = 0;
  let charCount = 0;

  const headingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const headings = [];
  let emptyHeadings = 0;
  let skippedLevels = 0;
  let prevLevel = 0;

  for (const pXml of pMatches) {
    const textParts = (pXml.match(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g) || []).map((t) =>
      decodeXml(t.replace(/<[^>]+>/g, ''))
    );
    const text = textParts.join('').trim();
    if (!text) {
      emptyParagraphs++;
    } else {
      charCount += text.length;
      wordCount += text.split(/\s+/).length;
    }

    const styleMatch = pXml.match(/<w:pStyle\s+w:val="(?:Heading|heading)\s*([1-6])"/i);
    if (styleMatch) {
      const level = Number(styleMatch[1]);
      headingCounts[level]++;
      if (!text) emptyHeadings++;
      if (prevLevel > 0 && level > prevLevel + 1) {
        skippedLevels++;
      }
      prevLevel = level;
      headings.push({ level, text: text || '(Empty heading)', isEmpty: !text });
    }
  }

  // Structured Table Extraction
  const tblMatches = docXml.match(/<w:tbl\b[^>]*>[\s\S]*?<\/w:tbl>/g) || [];
  const tables = tblMatches.map((tblXml, idx) => {
    const trMatches = tblXml.match(/<w:tr\b[^>]*>[\s\S]*?<\/w:tr>/g) || [];
    const rowsData = [];
    let maxCols = 0;
    let hasText = false;

    for (const trXml of trMatches) {
      const tcMatches = trXml.match(/<w:tc\b[^>]*>[\s\S]*?<\/w:tc>/g) || [];
      const rowCells = tcMatches.map((tcXml) => {
        const cellParas = extractParagraphTexts(tcXml);
        const val = cellParas.join('\n');
        if (val) hasText = true;
        return val;
      });
      if (rowCells.length > maxCols) maxCols = rowCells.length;
      rowsData.push(rowCells);
    }

    return {
      index: idx + 1,
      rows: rowsData.length,
      cols: maxCols,
      isEmpty: !hasText,
      rowsData,
      csv: serializeCsv(rowsData),
    };
  });

  const emptyTables = tables.filter((t) => t.isEmpty).length;
  const sectionCount = Math.max(1, (docXml.match(/<w:sectPr\b/g) || []).length);
  const explicitPageBreaks = (docXml.match(/<w:br\b[^>]*w:type="page"/gi) || []).length;

  const warnings = [];
  if (!title && !author && !subject) {
    warnings.push({
      label: DOCX_INSPECT_LABELS.WARNING,
      message: 'Missing document metadata (Title, Author, and Subject are empty).',
    });
  }
  if (emptyHeadings > 0) {
    warnings.push({
      label: DOCX_INSPECT_LABELS.WARNING,
      message: `${emptyHeadings} empty heading(s) detected.`,
    });
  }
  if (skippedLevels > 0) {
    warnings.push({
      label: DOCX_INSPECT_LABELS.WARNING,
      message: `${skippedLevels} skipped heading level transition(s) (e.g. H1 directly to H3).`,
    });
  }
  if (emptyParagraphs > 5 && emptyParagraphs > paragraphCount * 0.3) {
    warnings.push({
      label: DOCX_INSPECT_LABELS.WARNING,
      message: `Excessive empty paragraphs (${emptyParagraphs} of ${paragraphCount}).`,
    });
  }
  if (emptyTables > 0) {
    warnings.push({
      label: DOCX_INSPECT_LABELS.WARNING,
      message: `${emptyTables} empty table(s) detected.`,
    });
  }
  if (brokenRelationships.length > 0) {
    warnings.push({
      label: DOCX_INSPECT_LABELS.WARNING,
      message: `${brokenRelationships.length} broken internal/hyperlink relationship(s) detected.`,
    });
  }
  if (oleInventory.length > 0 || oleTagCount > 0) {
    warnings.push({
      label: DOCX_INSPECT_LABELS.INFO,
      message: `Contains embedded OLE object(s) (${Math.max(oleInventory.length, oleTagCount)}); OLE payloads are inventoried only and never executed.`,
    });
  }

  const hasWarnings = warnings.some((w) => w.label === DOCX_INSPECT_LABELS.WARNING);

  return {
    status: hasWarnings ? DOCX_INSPECT_LABELS.WARNING : DOCX_INSPECT_LABELS.HEALTHY,
    disclaimer: 'OOXML structural inspection only. Does not simulate Microsoft Word pagination or visual layout.',
    documentInfo: {
      filename: fileMeta?.name || 'document.docx',
      fileSizeBytes: Number(fileMeta?.size ?? bytes.byteLength ?? 0),
      title,
      author,
      subject,
      keywords,
      description,
      created,
      modified,
      lastModifiedBy,
      application,
      appVersion,
      template,
      declaredPages,
      declaredWords,
      paragraphCount,
      emptyParagraphs,
      wordCount,
      charCount,
      tableCount: tables.length,
      embeddedImages,
      oleObjectCount: Math.max(oleInventory.length, oleTagCount),
      hyperlinkCount,
      sectionCount,
      explicitPageBreaks,
    },
    headingCounts,
    headings,
    headers,
    footers,
    mediaInventory,
    oleInventory,
    hyperlinks,
    brokenRelationships,
    tables,
    warnings,
    limitations: [
      { label: 'Microsoft Word dynamic page count and visual layout', status: DOCX_INSPECT_LABELS.NOT_INSPECTED },
      { label: 'Image codec decoding & pixel rendering fidelity', status: DOCX_INSPECT_LABELS.NOT_INSPECTED },
      { label: 'Macros/VBA & embedded OLE payload execution/scanning', status: DOCX_INSPECT_LABELS.NOT_INSPECTED },
    ],
  };
}
