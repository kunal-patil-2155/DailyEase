/**
 * Word & DOCX Studio helpers (lazy-loaded mammoth + zero-dep OOXML DOCX writer).
 */

import { createStoredZip } from './pdf-utils.js';
import { sanitizeHtml, buildStandaloneHtml, htmlToMarkdown } from './text-markdown.js';

export async function loadMammoth() {
  const mod = await import('mammoth');
  return mod.default || mod;
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Convert plain text into a valid, minimal OOXML .docx archive.
 * Preserves blank-line paragraph breaks and single line breaks.
 * @param {string} text
 * @returns {Uint8Array}
 */
export function createDocxFromText(text) {
  const normalized = String(text || '').replace(/\r\n/g, '\n');
  const paragraphs = normalized.split(/\n{2,}/);

  const bodyXml = paragraphs
    .map((para) => {
      const lines = para.split('\n');
      const runs = lines
        .map((line, idx) => {
          const t = `<w:t xml:space="preserve">${escapeXml(line)}</w:t>`;
          return idx < lines.length - 1 ? `<w:r>${t}<w:br/></w:r>` : `<w:r>${t}</w:r>`;
        })
        .join('');
      return `<w:p>${runs || '<w:r><w:t></w:t></w:r>'}</w:p>`;
    })
    .join('');

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${bodyXml}<w:sectPr/></w:body>
</w:document>`;

  const enc = new TextEncoder();
  return createStoredZip([
    { name: '[Content_Types].xml', data: enc.encode(contentTypes) },
    { name: '_rels/.rels', data: enc.encode(rels) },
    { name: 'word/document.xml', data: enc.encode(docXml) },
  ]);
}

/**
 * Convert a .docx buffer to sanitized HTML, standalone HTML, and Markdown locally.
 * @param {ArrayBuffer | Uint8Array} bytes
 * @param {string} [title]
 */
export async function convertDocxToHtmlAndMarkdown(bytes, title = 'Document') {
  const mammoth = await loadMammoth();
  const ab =
    bytes instanceof ArrayBuffer
      ? bytes
      : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

  const input =
    typeof Buffer !== 'undefined' && typeof window === 'undefined'
      ? { buffer: Buffer.from(ab) }
      : { arrayBuffer: ab };
  const result = await mammoth.convertToHtml(input);
  const sanitizedHtml = sanitizeHtml(result.value || '');
  const standaloneHtml = buildStandaloneHtml(sanitizedHtml, title);
  const markdown = htmlToMarkdown(sanitizedHtml);
  const warnings = (result.messages || []).map((m) => m.message || String(m));

  return {
    sanitizedHtml,
    standaloneHtml,
    markdown,
    warnings,
  };
}
