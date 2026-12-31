/**
 * Text & Markdown Studio Utilities (100% local, zero external dependencies)
 * Includes safe Markdown->HTML, strict HTML sanitization, standalone HTML export,
 * and HTML->Markdown conversion.
 */

export const MAX_TEXT_BYTES = 10 * 1024 * 1024; // 10 MB

export function getTextStats(text) {
  const s = String(text ?? '');
  const chars = s.length;
  const words = s.trim() ? s.trim().split(/\s+/).length : 0;
  const lines = s.length === 0 ? 0 : s.split(/\r\n|\r|\n/).length;
  return { chars, words, lines };
}

export function getExtendedTextStats(text) {
  const s = String(text ?? '');
  const base = getTextStats(s);
  const trimmed = s.trim();
  if (!trimmed) {
    return { ...base, sentences: 0, paragraphs: 0 };
  }
  // Split on English/Devanagari sentence terminators (. ! ? । ॥)
  const sentenceParts = trimmed.split(/[.!?।॥]+/).map((p) => p.trim()).filter(Boolean);
  const sentences = sentenceParts.length || 1;
  const paragraphs = trimmed.split(/(?:\r\n|\r|\n)[ \t]*(?:\r\n|\r|\n)+/).map((p) => p.trim()).filter(Boolean).length;
  return { ...base, sentences, paragraphs };
}

export function findAndReplaceText(text, query, replacement = '', options = {}) {
  const src = String(text ?? '');
  const q = String(query ?? '');
  const rep = String(replacement ?? '');
  const { caseSensitive = false, replaceAll = false, startIndex = 0 } = options;

  if (!q) {
    return { text: src, count: 0, nextIndex: startIndex, matchStart: -1, matchEnd: -1 };
  }

  const hay = caseSensitive ? src : src.toLowerCase();
  const needle = caseSensitive ? q : q.toLowerCase();

  if (replaceAll) {
    let idx = 0;
    let count = 0;
    let result = '';
    while (idx <= hay.length) {
      const found = hay.indexOf(needle, idx);
      if (found === -1) {
        result += src.slice(idx);
        break;
      }
      result += src.slice(idx, found) + rep;
      idx = found + q.length;
      count++;
    }
    return { text: result, count, nextIndex: 0, matchStart: -1, matchEnd: -1 };
  }

  const clampedStart = Math.max(0, Math.min(startIndex, hay.length));
  let found = hay.indexOf(needle, clampedStart);
  if (found === -1 && clampedStart > 0) {
    found = hay.indexOf(needle, 0);
  }
  if (found === -1) {
    return { text: src, count: 0, nextIndex: 0, matchStart: -1, matchEnd: -1 };
  }
  const result = src.slice(0, found) + rep + src.slice(found + q.length);
  return {
    text: result,
    count: 1,
    nextIndex: found + rep.length,
    matchStart: found,
    matchEnd: found + rep.length,
  };
}

export function removeDuplicateLines(text) {
  const s = String(text ?? '');
  if (!s) return { text: '', removed: 0 };
  const lines = s.split(/\r\n|\r|\n/);
  const seen = new Set();
  const kept = [];
  let removed = 0;
  for (const line of lines) {
    if (seen.has(line)) {
      removed++;
    } else {
      seen.add(line);
      kept.push(line);
    }
  }
  return { text: kept.join('\n'), removed };
}

export function cleanupBlankLines(text) {
  const s = String(text ?? '');
  if (!s) return { text: '', removed: 0 };
  const lines = s.split(/\r\n|\r|\n/);
  const kept = lines.filter((line) => line.trim().length > 0);
  return { text: kept.join('\n'), removed: lines.length - kept.length };
}

export function trimLineWhitespace(text) {
  const s = String(text ?? '');
  if (!s) return { text: '', changed: 0 };
  const lines = s.split(/\r\n|\r|\n/);
  let changed = 0;
  const trimmed = lines.map((line) => {
    const t = line.trim();
    if (t !== line) changed++;
    return t;
  });
  return { text: trimmed.join('\n'), changed };
}

export function sortLines(text, direction = 'asc') {
  const s = String(text ?? '');
  if (!s) return { text: '' };
  const lines = s.split(/\r\n|\r|\n/);
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  const sorted = [...lines].sort((a, b) => collator.compare(a, b));
  if (direction === 'desc') sorted.reverse();
  return { text: sorted.join('\n') };
}

export function validateMarkdownFile(file) {
  if (!file) return { valid: false, error: 'No file selected.' };
  if (!/\.(md|markdown|txt)$/i.test(file.name || '')) {
    return { valid: false, error: 'Please select a valid .md, .markdown, or .txt file.' };
  }
  if (typeof file.size === 'number' && file.size > MAX_TEXT_BYTES) {
    return { valid: false, error: 'File exceeds 10 MB limit.' };
  }
  return { valid: true, error: '' };
}

export function applyMarkdownFormat(value, selectionStart, selectionEnd, action) {
  const text = String(value ?? '');
  const start = Math.max(0, Math.min(Number(selectionStart) || 0, text.length));
  const end = Math.max(start, Math.min(Number(selectionEnd) || start, text.length));
  const selected = text.slice(start, end);
  const before = text.slice(0, start);
  const after = text.slice(end);

  const wrap = (prefix, suffix, placeholder) => {
    const inner = selected || placeholder;
    const inserted = `${prefix}${inner}${suffix}`;
    return {
      value: before + inserted + after,
      selectionStart: start + prefix.length,
      selectionEnd: start + prefix.length + inner.length,
    };
  };

  const prefixLines = (prefix, placeholder) => {
    const inner = selected || placeholder;
    const lines = inner.split('\n').map((line) => `${prefix}${line}`);
    const inserted = lines.join('\n');
    return {
      value: before + inserted + after,
      selectionStart: start + prefix.length,
      selectionEnd: start + inserted.length,
    };
  };

  switch (action) {
    case 'h1':
      return prefixLines('# ', 'Heading 1');
    case 'h2':
      return prefixLines('## ', 'Heading 2');
    case 'h3':
      return prefixLines('### ', 'Heading 3');
    case 'bold':
      return wrap('**', '**', 'bold text');
    case 'italic':
      return wrap('*', '*', 'italic text');
    case 'inlineCode':
      return wrap('`', '`', 'code');
    case 'codeBlock': {
      const inner = selected || 'code here';
      const inserted = `\`\`\`\n${inner}\n\`\`\``;
      return {
        value: before + inserted + after,
        selectionStart: start + 4,
        selectionEnd: start + 4 + inner.length,
      };
    }
    case 'link': {
      const label = selected || 'link text';
      const url = 'https://example.com';
      const inserted = `[${label}](${url})`;
      return {
        value: before + inserted + after,
        selectionStart: start + label.length + 3,
        selectionEnd: start + label.length + 3 + url.length,
      };
    }
    case 'list':
      return prefixLines('- ', 'List item');
    case 'quote':
      return prefixLines('> ', 'Quoted text');
    case 'table': {
      const snippet = '| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |';
      const needsLead = !before ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const needsTrail = !after ? '' : after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
      const inserted = `${needsLead}${snippet}${needsTrail}`;
      return {
        value: before + inserted + after,
        selectionStart: start + needsLead.length,
        selectionEnd: start + needsLead.length + snippet.length,
      };
    }
    default:
      return { value: text, selectionStart: start, selectionEnd: end };
  }
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeHtmlEntities(str) {
  return String(str ?? '')
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);?/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&amp;/gi, '&');
}

function normalizeUrlForCheck(url) {
  // Decode entities (twice to catch double-encoding) and strip ASCII control chars/whitespace
  const decoded = decodeHtmlEntities(decodeHtmlEntities(String(url ?? '')));
  // eslint-disable-next-line no-control-regex
  return decoded.replace(/[\u0000-\u0020\u007F]+/g, '');
}

function decodeBase64Prefix(b64, maxBytes = 16) {
  // Decode only enough Base64 characters (multiple of 4) to inspect magic bytes
  const prefixChars = Math.min(b64.length, Math.ceil(maxBytes / 3) * 4);
  const chunk = b64.slice(0, prefixChars);
  try {
    if (typeof atob === 'function') {
      const bin = atob(chunk);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    if (typeof Buffer !== 'undefined') {
      return new Uint8Array(Buffer.from(chunk, 'base64'));
    }
  } catch {
    return null;
  }
  return null;
}

function matchesImageSignature(mime, bytes) {
  if (!bytes || bytes.length < 3) return false;
  switch (mime) {
    case 'image/png':
      return (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
      );
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/gif':
      return (
        bytes.length >= 6 &&
        bytes[0] === 0x47 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x38 &&
        (bytes[4] === 0x37 || bytes[4] === 0x39) &&
        bytes[5] === 0x61
      );
    case 'image/webp':
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    default:
      return false;
  }
}

export function isSafeRasterImageDataUrl(url) {
  const decoded = decodeHtmlEntities(String(url ?? '')).trim();
  const match = decoded.match(/^data:(image\/(?:png|jpeg|gif|webp));base64,([A-Za-z0-9+/]+={0,2})$/i);
  if (!match) return false;
  const mime = match[1].toLowerCase();
  const payload = match[2];
  if (!payload || payload.length % 4 !== 0) return false;
  const eqIdx = payload.indexOf('=');
  if (eqIdx !== -1 && eqIdx < payload.length - 2) return false;
  const bytes = decodeBase64Prefix(payload, 16);
  if (!matchesImageSignature(mime, bytes)) return false;
  return true;
}

export function isSafeUrl(url, options = {}) {
  const { allowRasterImageData = false } = options;
  const raw = String(url ?? '').trim();
  if (!raw) return false;
  if (allowRasterImageData && /^data:/i.test(decodeHtmlEntities(raw).trim())) {
    return isSafeRasterImageDataUrl(raw);
  }
  const compact = normalizeUrlForCheck(raw);
  if (!compact) return false;
  if (compact.startsWith('#')) return true;
  if (compact.startsWith('/') && !compact.startsWith('//')) return true;
  try {
    const parsed = new URL(compact, 'https://dailyease.local');
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function renderInline(md) {
  // Strip null bytes so placeholder delimiters cannot collide with input
  let out = escapeHtml(String(md ?? '').replace(/\u0000/g, ''));

  // Protect inline code spans before bold/italic/link/image formatting
  const codeTokens = [];
  out = out.replace(/`([^`]+)`/g, (_, code) => {
    const token = `\u0000CODE_${codeTokens.length}\u0000`;
    codeTokens.push(`<code>${code}</code>`);
    return token;
  });

  // Images ![alt](url)
  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
    const trimmedUrl = url.trim();
    const safe = isSafeUrl(trimmedUrl) ? escapeHtml(decodeHtmlEntities(trimmedUrl)) : '';
    return safe ? `<img src="${safe}" alt="${alt}" loading="lazy" />` : `[Image: ${alt}]`;
  });

  // Links [text](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const trimmedUrl = url.trim();
    if (!isSafeUrl(trimmedUrl)) return label;
    const decoded = decodeHtmlEntities(trimmedUrl);
    const safe = escapeHtml(decoded);
    if (decoded.trim().startsWith('#')) {
      return `<a href="${safe}">${label}</a>`;
    }
    return `<a href="${safe}" rel="noopener noreferrer" target="_blank">${label}</a>`;
  });

  // Strikethrough, Bold & Italic
  out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // Restore protected inline code spans
  out = out.replace(/\u0000CODE_(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] ?? '');
  return out;
}

const LIST_ITEM_RE = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
const HR_RE = /^\s*(?:---+|\*\*\*+|___+)\s*$/;

function parseListBlock(lines, startIdx) {
  const firstMatch = lines[startIdx].match(LIST_ITEM_RE);
  if (!firstMatch) return { html: '', nextIdx: startIdx };

  const baseIndent = firstMatch[1].length;
  const isOrdered = /^\d+\.$/.test(firstMatch[2]);
  const tag = isOrdered ? 'ol' : 'ul';
  const items = [];
  let i = startIdx;

  while (i < lines.length) {
    const m = lines[i].match(LIST_ITEM_RE);
    if (!m) break;
    const indent = m[1].length;
    if (indent < baseIndent) break;

    if (indent > baseIndent) {
      const nested = parseListBlock(lines, i);
      if (items.length > 0) {
        items[items.length - 1] = items[items.length - 1].replace(/<\/li>$/, `${nested.html}</li>`);
      } else {
        items.push(`<li>${nested.html}</li>`);
      }
      i = nested.nextIdx;
      continue;
    }

    const itemIsOrdered = /^\d+\.$/.test(m[2]);
    if (itemIsOrdered !== isOrdered) break;

    const rawText = m[3];
    const taskMatch = !isOrdered ? rawText.match(/^\[([ xX])\]\s+(.*)$/) : null;
    if (taskMatch) {
      const checked = taskMatch[1].toLowerCase() === 'x' ? ' checked' : '';
      items.push(`<li class="task-list-item"><input type="checkbox" disabled${checked} /> ${renderInline(taskMatch[2])}</li>`);
    } else {
      items.push(`<li>${renderInline(rawText)}</li>`);
    }
    i++;
  }

  return { html: `<${tag}>${items.join('')}</${tag}>`, nextIdx: i };
}

/**
 * Convert Markdown to sanitized HTML.
 * Escapes raw HTML tags by default to prevent script/event-handler injection.
 * @param {string} md
 * @returns {string}
 */
export function markdownToSafeHtml(md) {
  const lines = String(md ?? '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (/^```/.test(line.trim())) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(escapeHtml(lines[i]));
        i++;
      }
      i++; // skip closing ```
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      html.push(`<pre><code${cls}>${codeLines.join('\n')}</code></pre>`);
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Horizontal rule (must run before list checks so *** / --- are handled cleanly)
    if (HR_RE.test(line)) {
      html.push('<hr />');
      i++;
      continue;
    }

    // Heading
    const hMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      html.push(`<h${level}>${renderInline(hMatch[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(renderInline(lines[i].replace(/^>\s?/, '')));
        i++;
      }
      html.push(`<blockquote><p>${quoteLines.join('<br />')}</p></blockquote>`);
      continue;
    }

    // Table (header | divider | rows)
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        bodyRows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${bodyRows.map((r) => `<tr>${headers.map((_, idx) => `<td>${renderInline(r[idx] || '')}</td>`).join('')}</tr>`).join('')}</tbody>`;
      html.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    // Unordered, task, or ordered list (with nested indentation support)
    if (LIST_ITEM_RE.test(line)) {
      const listResult = parseListBlock(lines, i);
      html.push(listResult.html);
      i = listResult.nextIdx;
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !HR_RE.test(lines[i]) &&
      !/^(#{1,6}\s+|>\s?|```|\s*[-*+]\s+|\s*\d+\.\s+)/.test(lines[i])
    ) {
      paraLines.push(renderInline(lines[i]));
      i++;
    }
    html.push(`<p>${paraLines.join(' ')}</p>`);
  }

  return html.join('\n');
}

const ALLOWED_TAGS = new Set([
  'a', 'abbr', 'b', 'blockquote', 'br', 'code', 'del', 'div', 'em',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'input',
  'li', 'ol', 'p', 'pre', 's', 'span', 'strong', 'sub', 'sup',
  'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul',
]);

const DROP_CONTENT_TAGS = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'svg', 'math',
  'noscript', 'template', 'head', 'form', 'textarea', 'select',
  'option', 'button',
]);

const ALLOWED_ATTRS = {
  a: new Set(['href', 'title', 'target', 'rel']),
  img: new Set(['src', 'alt', 'title', 'loading', 'width', 'height']),
  code: new Set(['class']),
  input: new Set(['type', 'checked', 'disabled']),
  li: new Set(['class']),
  th: new Set(['colspan', 'rowspan', 'align']),
  td: new Set(['colspan', 'rowspan', 'align']),
  ol: new Set(['start']),
};

function sanitizeDomNode(node) {
  const children = Array.from(node.childNodes);
  for (const child of children) {
    if (child.nodeType === 8) {
      // Remove HTML comments
      child.remove();
      continue;
    }
    if (child.nodeType !== 1) continue;

    const tag = child.tagName.toLowerCase();
    if (DROP_CONTENT_TAGS.has(tag)) {
      child.remove();
      continue;
    }

    // Recurse before deciding to unwrap
    sanitizeDomNode(child);

    if (!ALLOWED_TAGS.has(tag)) {
      const parent = child.parentNode;
      if (parent) {
        while (child.firstChild) {
          parent.insertBefore(child.firstChild, child);
        }
        child.remove();
      }
      continue;
    }

    // Filter attributes against explicit per-tag allowlist
    const allowed = ALLOWED_ATTRS[tag] || new Set();
    for (const attr of Array.from(child.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on') || !allowed.has(name)) {
        child.removeAttribute(attr.name);
        continue;
      }
      if (name === 'href' || name === 'src') {
        const allowRasterImageData = tag === 'img' && name === 'src';
        if (!isSafeUrl(attr.value, { allowRasterImageData })) {
          child.removeAttribute(attr.name);
        }
      } else if (tag === 'code' && name === 'class') {
        if (!/^language-[a-zA-Z0-9_-]+$/.test(attr.value.trim())) {
          child.removeAttribute(attr.name);
        }
      } else if (tag === 'li' && name === 'class') {
        if (attr.value.trim() !== 'task-list-item') {
          child.removeAttribute(attr.name);
        }
      }
    }

    if (tag === 'input') {
      if ((child.getAttribute('type') || '').toLowerCase() !== 'checkbox') {
        child.remove();
      } else {
        child.setAttribute('disabled', '');
      }
    } else if (tag === 'a') {
      const href = (child.getAttribute('href') || '').trim();
      if (href.startsWith('#')) {
        child.removeAttribute('target');
        child.removeAttribute('rel');
      } else if (child.getAttribute('target') === '_blank') {
        child.setAttribute('rel', 'noopener noreferrer');
      }
    }
  }
}

/**
 * Strip dangerous tags, event handlers, and unsafe URLs from an HTML string.
 * Uses browser DOMParser + explicit element/attribute allowlist when available.
 * In non-browser environments (Node.js tests without DOMParser), falls back to a
 * hardened multi-pass regex sanitizer (NOT equivalent to full browser DOM sanitization).
 * @param {string} html
 * @returns {string}
 */
export function sanitizeHtml(html) {
  const raw = String(html ?? '');
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(raw, 'text/html');
    sanitizeDomNode(doc.body);
    return doc.body.innerHTML;
  }

  // Non-browser fallback (tightened multi-pass regex; not equivalent to DOMParser)
  let clean = raw;
  const dropPattern = Array.from(DROP_CONTENT_TAGS).join('|');
  const pairedDropRe = new RegExp(`<(${dropPattern})\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>`, 'gi');
  const singleDropRe = new RegExp(`<\\/?(${dropPattern}|link|meta|base)\\b[^>]*\\/?>`, 'gi');

  let prev;
  let guard = 0;
  do {
    prev = clean;
    clean = clean.replace(/<!--[\s\S]*?-->/g, '');
    clean = clean.replace(pairedDropRe, '');
    clean = clean.replace(singleDropRe, '');
    guard++;
  } while (clean !== prev && guard < 10);

  // Strip non-allowlisted tags (keeping inner text)
  clean = clean.replace(/<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>/g, (match, tagName) => {
    const lower = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(lower)) return '';
    if (match.startsWith('</')) return `</${lower}>`;

    // Strip event-handler attributes and validate href/src (quoted & unquoted)
    let tag = match.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    tag = tag.replace(/\s+style\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    tag = tag.replace(
      /\s+(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
      (_, attrName, dq, sq, uq) => {
        const attrLower = attrName.toLowerCase();
        const val = dq ?? sq ?? uq ?? '';
        const allowRasterImageData = lower === 'img' && attrLower === 'src';
        return isSafeUrl(val, { allowRasterImageData })
          ? ` ${attrLower}="${escapeHtml(decodeHtmlEntities(val).trim())}"`
          : '';
      }
    );
    return tag;
  });

  return clean;
}

/**
 * Wrap sanitized body HTML in a standalone, styled HTML5 document.
 */
export function buildStandaloneHtml(bodyHtml, title = 'Document') {
  const safeBody = sanitizeHtml(bodyHtml);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.65; max-width: 780px; margin: 40px auto; padding: 0 20px; color: #0f172a; }
    pre { background: #f1f5f9; padding: 12px 14px; border-radius: 8px; overflow-x: auto; }
    code { font-family: ui-monospace, monospace; font-size: 0.9em; }
    blockquote { border-left: 3px solid #cbd5e1; margin: 12px 0; padding: 4px 14px; color: #475569; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #f8fafc; }
    img { max-width: 100%; height: auto; }
    hr { border: none; border-top: 1px solid #cbd5e1; margin: 20px 0; }
  </style>
</head>
<body>
${safeBody}
</body>
</html>`;
}

function getHtmlAttr(attrs, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = String(attrs || '').match(re);
  return m ? decodeHtmlEntities(m[1] ?? m[2] ?? m[3] ?? '') : '';
}

function convertDomToMarkdown(node, ctx = { listDepth: 0, olIndex: null }) {
  if (node.nodeType === 3) {
    return node.nodeValue || '';
  }
  if (node.nodeType !== 1) return '';

  const tag = node.tagName.toLowerCase();
  const childMd = (nextCtx = ctx) =>
    Array.from(node.childNodes).map((c) => convertDomToMarkdown(c, nextCtx)).join('');

  if (tag === 'pre') {
    const codeText = (node.textContent || '').replace(/\n$/, '');
    return `\n\`\`\`\n${codeText}\n\`\`\`\n\n`;
  }
  if (tag === 'code') return `\`${node.textContent || ''}\``;
  if (tag === 'br') return '\n';
  if (tag === 'hr') return '\n---\n\n';
  if (tag === 'strong' || tag === 'b') return `**${childMd().trim()}**`;
  if (tag === 'em' || tag === 'i') return `*${childMd().trim()}*`;
  if (tag === 'del' || tag === 's') return `~~${childMd().trim()}~~`;
  if (tag === 'img') {
    const src = (node.getAttribute('src') || '').trim();
    const alt = node.getAttribute('alt') || '';
    return src && isSafeUrl(src, { allowRasterImageData: true }) ? `![${alt}](${src})` : (alt ? `[Image: ${alt}]` : '');
  }
  if (tag === 'a') {
    const href = (node.getAttribute('href') || '').trim();
    const text = childMd().trim();
    return href && isSafeUrl(href) ? `[${text || href}](${href})` : text;
  }
  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag[1]);
    return `\n${'#'.repeat(level)} ${childMd().trim()}\n\n`;
  }
  if (tag === 'blockquote') {
    const lines = childMd().trim().split('\n').map((l) => `> ${l}`);
    return `\n${lines.join('\n')}\n\n`;
  }
  if (tag === 'ul' || tag === 'ol') {
    const isOrdered = tag === 'ol';
    let idx = Number(node.getAttribute('start') || '1');
    if (!Number.isFinite(idx) || idx < 1) idx = 1;
    const indent = '  '.repeat(ctx.listDepth);
    const items = [];
    for (const child of Array.from(node.children)) {
      if (child.tagName.toLowerCase() !== 'li') continue;
      const checkbox = child.querySelector(':scope > input[type="checkbox"]');
      let prefix = isOrdered ? `${idx++}. ` : '- ';
      if (!isOrdered && checkbox) {
        prefix = checkbox.hasAttribute('checked') ? '- [x] ' : '- [ ] ';
      }
      const inlineParts = [];
      const nestedParts = [];
      for (const liChild of Array.from(child.childNodes)) {
        if (liChild.nodeType === 1 && ['ul', 'ol'].includes(liChild.tagName.toLowerCase())) {
          nestedParts.push(convertDomToMarkdown(liChild, { listDepth: ctx.listDepth + 1 }));
        } else if (liChild.nodeType === 1 && liChild.tagName.toLowerCase() === 'input') {
          continue;
        } else {
          inlineParts.push(convertDomToMarkdown(liChild, { listDepth: ctx.listDepth + 1 }));
        }
      }
      items.push(`${indent}${prefix}${inlineParts.join('').replace(/\n+/g, ' ').trim()}`);
      if (nestedParts.length) {
        items.push(nestedParts.map((p) => p.replace(/^\n+|\n+$/g, '')).join('\n'));
      }
    }
    const suffix = ctx.listDepth === 0 ? '\n\n' : '\n';
    return `\n${items.join('\n')}${suffix}`;
  }
  if (tag === 'table') {
    const rows = Array.from(node.querySelectorAll('tr'));
    if (!rows.length) return '';
    const matrix = rows.map((tr) =>
      Array.from(tr.querySelectorAll('th, td')).map((cell) =>
        convertDomToMarkdown(cell).replace(/\s*\n\s*/g, ' ').trim()
      )
    );
    const colCount = Math.max(...matrix.map((r) => r.length), 0);
    if (colCount === 0) return '';
    const formatRow = (r) => `| ${Array.from({ length: colCount }, (_, i) => r[i] ?? '').join(' | ')} |`;
    const sep = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
    const lines = [formatRow(matrix[0]), sep, ...matrix.slice(1).map(formatRow)];
    return `\n${lines.join('\n')}\n\n`;
  }
  if (tag === 'p' || tag === 'div') {
    const inner = childMd().trim();
    return inner ? `${inner}\n\n` : '';
  }
  return childMd();
}

function convertListsFallback(html, depth = 0) {
  let out = html;
  const indent = '  '.repeat(depth);
  // Process innermost lists first by matching lists that contain no nested <ul>/<ol>
  const innerListRe = /<(ul|ol)\b[^>]*>((?:(?!<(?:ul|ol)\b)[\s\S])*?)<\/\1>/gi;
  let guard = 0;
  while (innerListRe.test(out) && guard < 10) {
    innerListRe.lastIndex = 0;
    out = out.replace(innerListRe, (_, listTag, body) => {
      const isOrdered = listTag.toLowerCase() === 'ol';
      let num = 1;
      const lines = [];
      body.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (__, content) => {
        const cleaned = content.replace(/<[^>]+>/g, '').trim();
        if (cleaned) {
          lines.push(`${indent}${isOrdered ? `${num++}.` : '-'} ${cleaned}`);
        }
        return '';
      });
      return `\n${lines.join('\n')}\n`;
    });
    guard++;
  }
  return out;
}

/**
 * Convert HTML to clean Markdown (strips unsafe scripts/styles first).
 * @param {string} html
 * @returns {string}
 */
export function htmlToMarkdown(html) {
  const clean = sanitizeHtml(html);

  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(clean, 'text/html');
    return convertDomToMarkdown(doc.body)
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // Non-browser fallback (Node.js tests without DOMParser)
  let md = clean;
  md = md.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, (_, code) => `\n\`\`\`\n${code.trim()}\n\`\`\`\n\n`);
  md = md.replace(/<hr\b[^>]*\/?>/gi, '\n---\n\n');
  for (let level = 1; level <= 6; level++) {
    const re = new RegExp(`<h${level}[^>]*>([\\s\\S]*?)<\\/h${level}>`, 'gi');
    md = md.replace(re, (_, txt) => `\n${'#'.repeat(level)} ${txt.replace(/<[^>]+>/g, '').trim()}\n\n`);
  }
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, txt) => `\n> ${txt.replace(/<[^>]+>/g, '').trim()}\n\n`);

  // Convert tables with GFM separator row
  md = md.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_, tableInner) => {
    const rows = [];
    tableInner.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (__, trInner) => {
      const cells = [];
      trInner.replace(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi, (___, cell) => {
        cells.push(cell.replace(/<[^>]+>/g, '').trim());
        return '';
      });
      if (cells.length) rows.push(cells);
      return '';
    });
    if (!rows.length) return '';
    const colCount = Math.max(...rows.map((r) => r.length), 0);
    const fmt = (r) => `| ${Array.from({ length: colCount }, (_, i) => r[i] ?? '').join(' | ')} |`;
    const sep = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
    return `\n${[fmt(rows[0]), sep, ...rows.slice(1).map(fmt)].join('\n')}\n\n`;
  });

  md = md.replace(/<img\b([^>]*?)\/?\s*>/gi, (_, attrs) => {
    const src = getHtmlAttr(attrs, 'src').trim();
    const alt = getHtmlAttr(attrs, 'alt');
    return src && isSafeUrl(src, { allowRasterImageData: true }) ? `![${alt}](${src})` : (alt ? `[Image: ${alt}]` : '');
  });
  md = md.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_, attrs, txt) => {
    const href = getHtmlAttr(attrs, 'href').trim();
    const label = txt.replace(/<[^>]+>/g, '').trim();
    return href && isSafeUrl(href) ? `[${label || href}](${href})` : label;
  });
  md = md.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**');
  md = md.replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*');
  md = md.replace(/<(del|s)[^>]*>([\s\S]*?)<\/\1>/gi, '~~$2~~');
  md = md.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  md = convertListsFallback(md);
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, txt) => `- ${txt.replace(/<[^>]+>/g, '').trim()}\n`);
  md = md.replace(/<br\s*\/?>/gi, '\n');
  md = md.replace(/<\/(p|div|tr)>/gi, '\n\n');
  md = md.replace(/<[^>]+>/g, '');
  md = decodeHtmlEntities(md)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return md;
}
