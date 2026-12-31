/**
 * XML Formatter & Well-Formedness Inspector (100% browser-local, zero dependencies)
 * Uses native browser DOMParser('application/xml') when available plus an iterative
 * tokenizer/validator for stack-safe deep nesting, mixed-content preservation, and XXE guards.
 */

export const MAX_XML_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_XML_TREE_NODES = 1500;

const ATTR_RE = /^([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/;

function checkXxeAndDtd(raw) {
  if (/<!ENTITY\b/i.test(raw)) {
    return {
      safe: false,
      reason:
        'XML contains <!ENTITY> declarations. External or custom entity expansion is blocked for XXE security.',
    };
  }
  if (/<!DOCTYPE\b[^>]*(?:\bSYSTEM\b|\bPUBLIC\b)/i.test(raw)) {
    return {
      safe: false,
      reason:
        'XML contains an external DOCTYPE (SYSTEM/PUBLIC). External DTD fetching is disabled for security and privacy.',
    };
  }
  return { safe: true, reason: '' };
}

/**
 * Parse attributes string strictly.
 */
function parseAttributes(attrStr) {
  const attrs = [];
  let s = attrStr.trim();
  while (s.length > 0) {
    const m = s.match(/^([^\s=/>"']+)\s*=\s*("([^"]*)"|'([^']*)')/);
    if (!m) {
      return { ok: false, error: `Invalid attribute syntax near: ${s.slice(0, 40)}` };
    }
    const name = m[1];
    const quote = m[2][0];
    const value = m[3] !== undefined ? m[3] : m[4];
    attrs.push({ name, value, quote });
    s = s.slice(m[0].length).trim();
  }
  return { ok: true, attrs };
}

/**
 * Iterative XML tokenizer and AST builder (stack-safe for deep nesting).
 */
function tokenizeAndBuildAst(raw) {
  const len = raw.length;
  let pos = 0;
  let line = 1;
  let col = 1;

  const advance = (count) => {
    for (let k = 0; k < count; k++) {
      if (raw[pos] === '\n') {
        line++;
        col = 1;
      } else {
        col++;
      }
      pos++;
    }
  };

  // Strip optional UTF-8 BOM
  if (raw.charCodeAt(0) === 0xfeff) {
    pos = 1;
    col = 2;
  }

  const rootChildren = [];
  const stack = [{ type: 'document', children: rootChildren, name: '#document' }];
  const namespaces = new Map();
  let totalElements = 0;
  let totalAttributes = 0;
  let commentCount = 0;
  let cdataCount = 0;
  let piCount = 0;
  let maxDepth = 0;
  let rootElementCount = 0;
  let rootElementName = '';

  const fail = (msg, l = line, c = col) => ({
    ok: false,
    error: `Invalid XML (Line ${l}, Column ${c}): ${msg}`,
    line: l,
    column: c,
  });

  while (pos < len) {
    const ltIdx = raw.indexOf('<', pos);
    if (ltIdx === -1) {
      const tail = raw.slice(pos);
      if (stack.length === 1 && tail.trim()) {
        return fail('Unexpected text outside root element.');
      }
      if (stack.length > 1 && tail.length > 0) {
        stack[stack.length - 1].children.push({ type: 'text', text: tail });
      }
      break;
    }

    if (ltIdx > pos) {
      const textChunk = raw.slice(pos, ltIdx);
      if (stack.length === 1) {
        if (textChunk.trim()) {
          return fail('Text content is not allowed outside the root element.');
        }
      } else {
        stack[stack.length - 1].children.push({ type: 'text', text: textChunk });
      }
      advance(ltIdx - pos);
    }

    const tagLine = line;
    const tagCol = col;

    // Comment <!-- ... -->
    if (raw.startsWith('<!--', pos)) {
      const end = raw.indexOf('-->', pos + 4);
      if (end === -1) return fail('Unclosed XML comment.', tagLine, tagCol);
      const body = raw.slice(pos + 4, end);
      if (body.includes('--')) {
        return fail('XML comment cannot contain "--".', tagLine, tagCol);
      }
      commentCount++;
      stack[stack.length - 1].children.push({ type: 'comment', text: body });
      advance(end + 3 - pos);
      continue;
    }

    // CDATA <![CDATA[ ... ]]>
    if (raw.startsWith('<![CDATA[', pos)) {
      if (stack.length === 1) {
        return fail('CDATA section is not allowed outside the root element.', tagLine, tagCol);
      }
      const end = raw.indexOf(']]>', pos + 9);
      if (end === -1) return fail('Unclosed CDATA section.', tagLine, tagCol);
      const body = raw.slice(pos + 9, end);
      cdataCount++;
      stack[stack.length - 1].children.push({ type: 'cdata', text: body });
      advance(end + 3 - pos);
      continue;
    }

    // Processing instruction <? ... ?>
    if (raw.startsWith('<?', pos)) {
      const end = raw.indexOf('?>', pos + 2);
      if (end === -1) return fail('Unclosed processing instruction.', tagLine, tagCol);
      const body = raw.slice(pos + 2, end);
      if (!/^[^\s?>]+/.test(body)) {
        return fail('Invalid processing instruction target.', tagLine, tagCol);
      }
      piCount++;
      stack[stack.length - 1].children.push({ type: 'pi', text: body });
      advance(end + 2 - pos);
      continue;
    }

    // DOCTYPE (internal non-entity)
    if (raw.startsWith('<!DOCTYPE', pos)) {
      const end = raw.indexOf('>', pos + 9);
      if (end === -1) return fail('Unclosed DOCTYPE declaration.', tagLine, tagCol);
      const body = raw.slice(pos, end + 1);
      stack[stack.length - 1].children.push({ type: 'doctype', text: body });
      advance(end + 1 - pos);
      continue;
    }

    // Closing tag </name>
    if (raw.startsWith('</', pos)) {
      const end = raw.indexOf('>', pos + 2);
      if (end === -1) return fail('Unclosed closing tag.', tagLine, tagCol);
      const closeName = raw.slice(pos + 2, end).trim();
      if (!closeName || /\s/.test(closeName)) {
        return fail(`Invalid closing tag "</${closeName}>".`, tagLine, tagCol);
      }
      if (stack.length === 1) {
        return fail(`Unexpected closing tag </${closeName}> with no matching opening tag.`, tagLine, tagCol);
      }
      const top = stack.pop();
      if (top.name !== closeName) {
        return fail(
          `Mismatched closing tag </${closeName}>; expected </${top.name}>.`,
          tagLine,
          tagCol
        );
      }
      advance(end + 1 - pos);
      continue;
    }

    // Opening or self-closing tag <name ...>
    let cursor = pos + 1;
    let inQuote = null;
    while (cursor < len) {
      const ch = raw[cursor];
      if (inQuote) {
        if (ch === inQuote) inQuote = null;
      } else {
        if (ch === '"' || ch === "'") inQuote = ch;
        else if (ch === '<') {
          return fail('Unclosed "<" inside tag.', tagLine, tagCol);
        } else if (ch === '>') {
          break;
        }
      }
      cursor++;
    }
    if (cursor >= len || raw[cursor] !== '>') {
      return fail('Unclosed opening tag.', tagLine, tagCol);
    }

    let inner = raw.slice(pos + 1, cursor).trim();
    const selfClosing = inner.endsWith('/');
    if (selfClosing) inner = inner.slice(0, -1).trim();

    const nameMatch = inner.match(/^([A-Za-z_:\u00C0-\u02FF\u0370-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][A-Za-z0-9._:\-\u00B7\u00C0-\u02FF\u0300-\u036F\u0370-\u1FFF\u200C-\u200D\u203F-\u2040\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]*)/);
    if (!nameMatch) {
      return fail(`Invalid XML element name near "<${inner.slice(0, 30)}".`, tagLine, tagCol);
    }

    const tagName = nameMatch[1];
    const attrStr = inner.slice(tagName.length);
    if (attrStr.length > 0 && !/^\s/.test(attrStr)) {
      return fail(`Invalid syntax after tag name <${tagName}>.`, tagLine, tagCol);
    }

    const parsedAttrs = parseAttributes(attrStr);
    if (!parsedAttrs.ok) {
      return fail(parsedAttrs.error, tagLine, tagCol);
    }

    // Check duplicate attributes
    const seenAttrNames = new Set();
    for (const a of parsedAttrs.attrs) {
      if (seenAttrNames.has(a.name)) {
        return fail(`Duplicate attribute "${a.name}" on <${tagName}>.`, tagLine, tagCol);
      }
      seenAttrNames.add(a.name);
      if (a.name === 'xmlns' || a.name.startsWith('xmlns:')) {
        const prefix = a.name === 'xmlns' ? '(default)' : a.name.slice(6);
        namespaces.set(prefix, a.value);
      }
    }

    if (stack.length === 1) {
      rootElementCount++;
      if (rootElementCount > 1) {
        return fail(`Multiple root elements detected (<${tagName}> after <${rootElementName}>).`, tagLine, tagCol);
      }
      rootElementName = tagName;
    }

    totalElements++;
    totalAttributes += parsedAttrs.attrs.length;
    const depth = stack.length; // root element = depth 1
    if (depth > maxDepth) maxDepth = depth;

    const node = {
      type: 'element',
      name: tagName,
      attrs: parsedAttrs.attrs,
      children: [],
    };
    stack[stack.length - 1].children.push(node);

    if (!selfClosing) {
      stack.push(node);
    }

    advance(cursor + 1 - pos);
  }

  if (stack.length > 1) {
    const unclosed = stack[stack.length - 1];
    return fail(`Unclosed element <${unclosed.name}> at end of document.`);
  }
  if (rootElementCount === 0) {
    return fail('Missing root XML element.');
  }

  return {
    ok: true,
    ast: rootChildren,
    stats: {
      rootElement: rootElementName,
      namespaces: Array.from(namespaces.entries()).map(([prefix, uri]) => ({ prefix, uri })),
      totalElements,
      totalAttributes,
      commentCount,
      cdataCount,
      piCount,
      maxDepth,
    },
  };
}

function serializeAttrs(attrs) {
  if (!attrs || attrs.length === 0) return '';
  return attrs.map((a) => ` ${a.name}=${a.quote}${a.value}${a.quote}`).join('');
}

function isElementOnlyContainer(node) {
  let hasElement = false;
  let hasNonWsText = false;
  for (const ch of node.children) {
    if (ch.type === 'element') hasElement = true;
    else if (ch.type === 'text' && ch.text.trim().length > 0) hasNonWsText = true;
    else if (ch.type === 'cdata') hasNonWsText = true;
  }
  return { hasElement, isMixed: hasElement && hasNonWsText };
}

/**
 * Iterative XML formatter / minifier that preserves mixed-content whitespace.
 */
function formatAst(ast, { indent = 2, minify = false } = {}) {
  const indentUnit = ' '.repeat(indent === 4 ? 4 : 2);
  let hasMixedContent = false;
  const out = [];

  const serializeRawInline = (rootNode) => {
    const parts = [];
    const stack = [{ node: rootNode, phase: 'open' }];
    while (stack.length > 0) {
      const frame = stack.pop();
      const n = frame.node;
      if (n.type === 'text') {
        parts.push(n.text);
      } else if (n.type === 'comment') {
        parts.push(`<!--${n.text}-->`);
      } else if (n.type === 'cdata') {
        parts.push(`<![CDATA[${n.text}]]>`);
      } else if (n.type === 'pi') {
        parts.push(`<?${n.text}?>`);
      } else if (n.type === 'doctype') {
        parts.push(n.text);
      } else if (n.type === 'element') {
        if (n.children.length === 0) {
          parts.push(`<${n.name}${serializeAttrs(n.attrs)}/>`);
        } else if (frame.phase === 'open') {
          parts.push(`<${n.name}${serializeAttrs(n.attrs)}>`);
          stack.push({ node: n, phase: 'close' });
          for (let i = n.children.length - 1; i >= 0; i--) {
            stack.push({ node: n.children[i], phase: 'open' });
          }
        } else {
          parts.push(`</${n.name}>`);
        }
      }
    }
    return parts.join('');
  };

  const stack = [];
  for (let i = ast.length - 1; i >= 0; i--) {
    stack.push({ node: ast[i], depth: 0, phase: 'open' });
  }

  while (stack.length > 0) {
    const frame = stack.pop();
    const { node, depth, phase } = frame;
    const pad = minify ? '' : indentUnit.repeat(depth);

    if (node.type === 'pi') {
      out.push(`${pad}<?${node.text}?>`);
      continue;
    }
    if (node.type === 'doctype') {
      out.push(`${pad}${node.text}`);
      continue;
    }
    if (node.type === 'comment') {
      out.push(`${pad}<!--${node.text}-->`);
      continue;
    }
    if (node.type === 'cdata') {
      out.push(`${pad}<![CDATA[${node.text}]]>`);
      continue;
    }
    if (node.type === 'text') {
      if (node.text.trim()) {
        out.push(minify ? node.text.trim() : `${pad}${node.text.trim()}`);
      }
      continue;
    }

    if (node.type === 'element') {
      if (node.children.length === 0) {
        out.push(`${pad}<${node.name}${serializeAttrs(node.attrs)}/>`);
        continue;
      }

      const { hasElement, isMixed } = isElementOnlyContainer(node);
      if (isMixed) {
        hasMixedContent = true;
        out.push(`${pad}${serializeRawInline(node)}`);
        continue;
      }

      // Single text or CDATA child without element siblings -> keep inline to preserve text
      const nonEmptyChildren = node.children.filter(
        (c) => !(c.type === 'text' && !c.text.trim())
      );
      if (!hasElement && nonEmptyChildren.length === 1 && (nonEmptyChildren[0].type === 'text' || nonEmptyChildren[0].type === 'cdata')) {
        const inner =
          nonEmptyChildren[0].type === 'cdata'
            ? `<![CDATA[${nonEmptyChildren[0].text}]]>`
            : nonEmptyChildren[0].text;
        out.push(`${pad}<${node.name}${serializeAttrs(node.attrs)}>${inner}</${node.name}>`);
        continue;
      }

      if (phase === 'open') {
        out.push(`${pad}<${node.name}${serializeAttrs(node.attrs)}>`);
        stack.push({ node, depth, phase: 'close' });
        for (let i = node.children.length - 1; i >= 0; i--) {
          const ch = node.children[i];
          if (ch.type === 'text' && !ch.text.trim()) continue;
          stack.push({ node: ch, depth: depth + 1, phase: 'open' });
        }
      } else {
        out.push(`${pad}</${node.name}>`);
      }
    }
  }

  return {
    formatted: minify ? out.join('') : out.join('\n'),
    hasMixedContent,
  };
}

/**
 * Validate, inspect, and format/minify XML.
 * Uses native browser DOMParser('application/xml') when present, plus iterative AST checks.
 * @param {string} xmlText
 * @param {{ indent?: 2 | 4, minify?: boolean }} [options]
 */
export function inspectAndFormatXml(xmlText, options = {}) {
  const { indent = 2, minify = false } = options;
  const raw = String(xmlText ?? '');

  if (!raw.trim()) {
    return {
      ok: false,
      isEmpty: true,
      error: 'Input is empty. Paste XML text or upload a .xml file.',
    };
  }

  const inputBytes = new TextEncoder().encode(raw).byteLength;
  if (inputBytes > MAX_XML_BYTES) {
    return {
      ok: false,
      isEmpty: false,
      error: `XML input exceeds the ${Math.round(MAX_XML_BYTES / (1024 * 1024))} MB browser limit.`,
    };
  }

  const xxeCheck = checkXxeAndDtd(raw);
  if (!xxeCheck.safe) {
    return {
      ok: false,
      isEmpty: false,
      error: xxeCheck.reason,
    };
  }

  // Native browser DOMParser well-formedness check when running in a browser
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, 'application/xml');
    const parserErr = doc.getElementsByTagName('parsererror')[0];
    if (parserErr) {
      const errText = (parserErr.textContent || 'Invalid XML syntax.').trim().replace(/\s+/g, ' ');
      return {
        ok: false,
        isEmpty: false,
        error: `Invalid XML: ${errText}`,
      };
    }
  }

  const parsed = tokenizeAndBuildAst(raw);
  if (!parsed.ok) {
    return {
      ok: false,
      isEmpty: false,
      error: parsed.error,
    };
  }

  const { formatted, hasMixedContent } = formatAst(parsed.ast, { indent, minify });

  return {
    ok: true,
    isEmpty: false,
    formatted,
    hasMixedContent,
    ast: parsed.ast,
    stats: {
      ...parsed.stats,
      inputBytes,
    },
  };
}
