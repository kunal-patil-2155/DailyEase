/**
 * Markdown Quality & Accessibility Checker (100% browser-local, zero external requests)
 * Inspects statistics, heading hierarchy, local anchors, link/image syntax,
 * formatting issues, and accessibility findings.
 */

import { getTextStats } from './text-markdown.js';

export const MD_STATUSES = {
  HEALTHY: 'Healthy',
  WARNING: 'Warning',
  ERROR: 'Error',
  INFO: 'Information',
};

function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function stripInlineCode(line) {
  return String(line || '').replace(/`[^`]*`/g, (m) => ' '.repeat(m.length));
}

function countUnescapedMarkers(str, pattern) {
  const matches = str.match(pattern);
  return matches ? matches.length : 0;
}

/**
 * Inspect Markdown source text and return structured quality, link, and accessibility findings.
 * @param {string} markdownText
 * @param {{ filename?: string }} meta
 */
export function inspectMarkdownQuality(markdownText, meta = {}) {
  const source = String(markdownText ?? '').replace(/\r\n|\r/g, '\n');
  const filename = meta.filename || 'document.md';
  const baseStats = getTextStats(source);
  const lines = source.length === 0 ? [] : source.split('\n');

  const headings = [];
  const rawLinks = [];
  const rawImages = [];
  const findings = [];

  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  let fenceStartLine = 0;
  let codeBlockCount = 0;
  let tableCount = 0;
  let paragraphCount = 0;
  let inParagraph = false;
  let consecutiveBlanks = 0;
  let trailingWhitespaceLines = 0;

  const headingStyles = new Set();

  for (let idx = 0; idx < lines.length; idx++) {
    const lineNum = idx + 1;
    const line = lines[idx];
    const trimmed = line.trim();

    // Handle fenced code blocks (``` or ~~~)
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})(.*)$/);
    if (!inFence && fenceMatch) {
      inFence = true;
      fenceChar = fenceMatch[1][0];
      fenceLen = fenceMatch[1].length;
      fenceStartLine = lineNum;
      inParagraph = false;
      consecutiveBlanks = 0;
      continue;
    }

    if (inFence) {
      const closeRe = new RegExp(`^${fenceChar}{${fenceLen},}\\s*$`);
      if (closeRe.test(trimmed)) {
        inFence = false;
        codeBlockCount++;
      }
      continue;
    }

    // Blank line tracking
    if (!trimmed) {
      inParagraph = false;
      consecutiveBlanks++;
      if (consecutiveBlanks === 3) {
        findings.push({
          severity: MD_STATUSES.WARNING,
          category: 'formatting',
          code: 'excessive_blank_lines',
          description: '3 or more consecutive blank lines detected.',
          lineNumber: lineNum,
          suggestion: 'Collapse consecutive blank lines to a single blank line.',
        });
      }
      continue;
    }
    consecutiveBlanks = 0;

    // Trailing whitespace (excluding standard 2-space hard line break)
    const wsMatch = line.match(/([ \t]+)$/);
    if (wsMatch && wsMatch[1] !== '  ') {
      trailingWhitespaceLines++;
      if (trailingWhitespaceLines <= 5) {
        findings.push({
          severity: MD_STATUSES.INFO,
          category: 'formatting',
          code: 'trailing_whitespace',
          description: 'Trailing spaces or tabs detected at end of line.',
          lineNumber: lineNum,
          suggestion: 'Remove unnecessary trailing whitespace (keep exactly 2 spaces only for hard line breaks).',
        });
      }
    }

    // ATX Heading (# to ######)
    const atxMatch = line.match(/^(#{1,6})(?:\s+(.*)|(\s*))$/);
    if (atxMatch && (trimmed === atxMatch[1] || /^\s/.test(line.slice(atxMatch[1].length)))) {
      inParagraph = false;
      const level = atxMatch[1].length;
      const rawTitle = (atxMatch[2] || '').replace(/\s+#+\s*$/, '').trim();
      headingStyles.add('atx');
      headings.push({
        level,
        text: rawTitle,
        slug: slugifyHeading(rawTitle),
        style: 'atx',
        lineNumber: lineNum,
        isEmpty: rawTitle.length === 0,
        isDuplicate: false,
      });
      continue;
    }

    // Setext Heading (lookahead for === or ---)
    if (
      idx + 1 < lines.length &&
      !/^[>#*+-]|^\d+\./.test(trimmed) &&
      !trimmed.includes('|') &&
      /^\s*(=+|-{2,})\s*$/.test(lines[idx + 1])
    ) {
      inParagraph = false;
      const underline = lines[idx + 1].trim();
      const level = underline[0] === '=' ? 1 : 2;
      headingStyles.add('setext');
      headings.push({
        level,
        text: trimmed,
        slug: slugifyHeading(trimmed),
        style: 'setext',
        lineNumber: lineNum,
        isEmpty: trimmed.length === 0,
        isDuplicate: false,
      });
      idx++; // skip underline
      continue;
    }

    // GFM Table detection (header | separator | rows)
    if (
      line.includes('|') &&
      idx + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[idx + 1])
    ) {
      inParagraph = false;
      tableCount++;
      const parseCols = (r) =>
        r
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
      const headerCols = parseCols(line);
      const headerLine = lineNum;
      idx += 2;
      while (idx < lines.length && lines[idx].includes('|') && lines[idx].trim()) {
        const rowCols = parseCols(lines[idx]);
        if (rowCols.length !== headerCols.length) {
          findings.push({
            severity: MD_STATUSES.WARNING,
            category: 'formatting',
            code: 'malformed_table',
            description: `Table row has ${rowCols.length} column(s), expected ${headerCols.length} matching header at line ${headerLine}.`,
            lineNumber: idx + 1,
            suggestion: 'Ensure every table row has the same number of pipe-separated columns as the header.',
          });
        }
        idx++;
      }
      idx--; // step back so outer loop increments properly
      continue;
    }

    // Pipe block without a valid table header separator
    if (
      line.includes('|') &&
      idx + 1 < lines.length &&
      lines[idx + 1].includes('|') &&
      !/^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[idx + 1]) &&
      !trimmed.startsWith('>')
    ) {
      inParagraph = false;
      findings.push({
        severity: MD_STATUSES.WARNING,
        category: 'accessibility',
        code: 'table_without_header',
        description: 'Pipe-delimited rows appear to form a table without a detectable Markdown header separator row (| --- |).',
        lineNumber: lineNum,
        suggestion: 'Add a header row and separator line (e.g., | Col 1 | Col 2 | and | --- | --- |) for accessible table semantics.',
      });
      while (idx + 1 < lines.length && lines[idx + 1].includes('|') && lines[idx + 1].trim()) {
        idx++;
      }
      continue;
    }

    // Unbalanced inline syntax check (outside inline code)
    const backticks = countUnescapedMarkers(line, /(?<!\\)`/g);
    if (backticks % 2 !== 0) {
      findings.push({
        severity: MD_STATUSES.WARNING,
        category: 'formatting',
        code: 'unbalanced_inline_code',
        description: 'Unclosed inline code backtick (`) on this line.',
        lineNumber: lineNum,
        suggestion: 'Add the matching closing backtick (`) or escape literal backticks with \\`.',
      });
    }

    const scanLine = stripInlineCode(line);
    const boldMarkers = countUnescapedMarkers(scanLine, /\*\*/g);
    if (boldMarkers % 2 !== 0) {
      findings.push({
        severity: MD_STATUSES.WARNING,
        category: 'formatting',
        code: 'unbalanced_bold',
        description: 'Unclosed bold (** ) syntax marker on this line.',
        lineNumber: lineNum,
        suggestion: 'Close the bold span with matching ** or escape literal asterisks.',
      });
    }

    // Extract images: ![alt](dest)
    const imgMatches = scanLine.matchAll(/!\[([^\]]*)\]\(([^)]*)\)/g);
    for (const m of imgMatches) {
      rawImages.push({
        alt: m[1],
        destination: m[2].trim(),
        lineNumber: lineNum,
      });
    }

    // Extract links: [text](dest) excluding images
    const linkMatches = scanLine.matchAll(/(?<!!)\[([^\]]*)\]\(([^)]*)\)/g);
    for (const m of linkMatches) {
      rawLinks.push({
        text: m[1],
        destination: m[2].trim(),
        lineNumber: lineNum,
      });
    }

    // Detect unclosed link parenthesis like [label](https://...
    if (/(?<!!)\[[^\]]+\]\([^)\s]*$/.test(scanLine)) {
      findings.push({
        severity: MD_STATUSES.ERROR,
        category: 'link',
        code: 'malformed_link',
        description: 'Unclosed Markdown link parenthesis.',
        lineNumber: lineNum,
        suggestion: 'Close the link destination with a matching ")" character.',
      });
    }

    // Paragraph counting (prose lines not starting blockquotes/lists/hrs)
    if (!/^\s*(?:>|[-*+]\s+|\d+\.\s+|(?:[-*_]\s*){3,}$)/.test(line)) {
      if (!inParagraph) {
        paragraphCount++;
        inParagraph = true;
      }
    } else {
      inParagraph = false;
    }
  }

  // Unclosed code fence at EOF
  if (inFence) {
    findings.push({
      severity: MD_STATUSES.ERROR,
      category: 'formatting',
      code: 'unclosed_code_fence',
      description: `Code fence opened at line ${fenceStartLine} is never closed before the end of the document.`,
      lineNumber: fenceStartLine,
      suggestion: `Add a closing ${fenceChar.repeat(fenceLen)} line after the code block.`,
    });
  }

  // Heading structure analysis
  const slugCounts = new Map();
  let h1Count = 0;
  let prevLevel = 0;

  if (headingStyles.size > 1) {
    findings.push({
      severity: MD_STATUSES.WARNING,
      category: 'formatting',
      code: 'inconsistent_heading_style',
      description: 'Document mixes ATX (# Heading) and Setext (=== / ---) heading styles.',
      lineNumber: headings[0]?.lineNumber || 1,
      suggestion: 'Standardize on ATX headings (#, ##, ###) throughout the document.',
    });
  }

  for (const h of headings) {
    if (h.level === 1) h1Count++;
    if (h.isEmpty) {
      findings.push({
        severity: MD_STATUSES.ERROR,
        category: 'heading',
        code: 'empty_heading',
        description: `Empty H${h.level} heading has no text.`,
        lineNumber: h.lineNumber,
        suggestion: 'Add descriptive heading text or remove the empty heading.',
      });
    }

    if (h.slug) {
      const seen = slugCounts.get(h.slug) || 0;
      slugCounts.set(h.slug, seen + 1);
      if (seen > 0) {
        h.isDuplicate = true;
        findings.push({
          severity: MD_STATUSES.WARNING,
          category: 'accessibility',
          code: 'duplicate_heading',
          description: `Duplicate heading "${h.text}" (#${h.slug}) creates ambiguous navigation anchors.`,
          lineNumber: h.lineNumber,
          suggestion: 'Use distinct, descriptive heading text so each section has a unique anchor.',
        });
      }
    }

    if (prevLevel > 0 && h.level > prevLevel + 1) {
      findings.push({
        severity: MD_STATUSES.WARNING,
        category: 'accessibility',
        code: 'skipped_heading_level',
        description: `Heading level jumps from H${prevLevel} to H${h.level} (skipped H${prevLevel + 1}).`,
        lineNumber: h.lineNumber,
        suggestion: `Use H${prevLevel + 1} instead of H${h.level} to preserve a sequential heading hierarchy.`,
      });
    }
    prevLevel = h.level;
  }

  if (h1Count > 1) {
    const secondH1 = headings.filter((h) => h.level === 1)[1];
    findings.push({
      severity: MD_STATUSES.WARNING,
      category: 'heading',
      code: 'multiple_h1',
      description: `Document contains ${h1Count} H1 headings; a single top-level H1 is recommended.`,
      lineNumber: secondH1?.lineNumber || 1,
      suggestion: 'Keep one H1 for the document title and demote subsequent top-level sections to H2.',
    });
  }

  // Image validation
  for (const img of rawImages) {
    if (!img.alt.trim()) {
      findings.push({
        severity: MD_STATUSES.WARNING,
        category: 'accessibility',
        code: 'image_missing_alt',
        description: `Image "${img.destination || '(empty)'}" is missing alternative text.`,
        lineNumber: img.lineNumber,
        suggestion: 'Add concise, descriptive alt text inside ![alt text](url).',
      });
    }
    if (!img.destination) {
      findings.push({
        severity: MD_STATUSES.ERROR,
        category: 'link',
        code: 'empty_image_destination',
        description: 'Image reference has an empty source URL/path.',
        lineNumber: img.lineNumber,
        suggestion: 'Provide a valid image URL or relative path inside ![alt](path).',
      });
    } else if (!/^(https?:|data:image\/)/i.test(img.destination)) {
      findings.push({
        severity: MD_STATUSES.INFO,
        category: 'link',
        code: 'local_image_unverified',
        description: `Local image reference "${img.destination}" cannot be verified on disk from the browser.`,
        lineNumber: img.lineNumber,
        suggestion: 'Confirm this relative image path exists in your repository or published folder.',
      });
    }
  }

  // Link validation
  const validSlugs = new Set(headings.map((h) => h.slug).filter(Boolean));
  const analyzedLinks = [];
  let externalLinkCount = 0;
  let localLinkCount = 0;
  let anchorLinkCount = 0;

  for (const lk of rawLinks) {
    const textEmpty = !lk.text.trim();
    const dest = lk.destination;

    if (textEmpty) {
      findings.push({
        severity: MD_STATUSES.ERROR,
        category: 'accessibility',
        code: 'empty_link_text',
        description: `Link to "${dest || '(empty)'}" has empty link text.`,
        lineNumber: lk.lineNumber,
        suggestion: 'Add descriptive link text inside [label](url) for screen readers.',
      });
    }

    if (!dest) {
      findings.push({
        severity: MD_STATUSES.ERROR,
        category: 'link',
        code: 'empty_link_destination',
        description: `Link "${lk.text || '(empty)'}" has an empty destination.`,
        lineNumber: lk.lineNumber,
        suggestion: 'Provide a target URL, relative path, or #heading-anchor.',
      });
      analyzedLinks.push({
        type: 'empty',
        text: lk.text,
        destination: '',
        lineNumber: lk.lineNumber,
        valid: false,
        issue: 'Empty link destination',
      });
      continue;
    }

    if (/\s/.test(dest) && !/^<.*>$/.test(dest)) {
      findings.push({
        severity: MD_STATUSES.ERROR,
        category: 'link',
        code: 'malformed_link',
        description: `Link destination "${dest}" contains unencoded whitespace.`,
        lineNumber: lk.lineNumber,
        suggestion: 'Encode spaces as %20 or wrap the destination in angle brackets.',
      });
      analyzedLinks.push({
        type: 'malformed',
        text: lk.text,
        destination: dest,
        lineNumber: lk.lineNumber,
        valid: false,
        issue: 'Unencoded whitespace in URL',
      });
      continue;
    }

    if (dest.startsWith('#')) {
      anchorLinkCount++;
      const targetSlug = slugifyHeading(dest.slice(1));
      const exists = Boolean(targetSlug && validSlugs.has(targetSlug));
      if (!exists) {
        findings.push({
          severity: MD_STATUSES.ERROR,
          category: 'link',
          code: 'broken_local_anchor',
          description: `Local anchor link "${dest}" does not match any heading in this document.`,
          lineNumber: lk.lineNumber,
          suggestion: 'Update the #anchor to match an existing heading slug or add the missing heading.',
        });
      }
      analyzedLinks.push({
        type: 'anchor',
        text: lk.text,
        destination: dest,
        lineNumber: lk.lineNumber,
        valid: exists,
        issue: exists ? undefined : 'Target heading anchor not found',
      });
    } else if (/^(https?:|mailto:)/i.test(dest)) {
      externalLinkCount++;
      analyzedLinks.push({
        type: 'external',
        text: lk.text,
        destination: dest,
        lineNumber: lk.lineNumber,
        valid: true,
      });
    } else {
      localLinkCount++;
      analyzedLinks.push({
        type: 'local',
        text: lk.text,
        destination: dest,
        lineNumber: lk.lineNumber,
        valid: true,
      });
    }
  }

  const hasError = findings.some((f) => f.severity === MD_STATUSES.ERROR);
  const hasWarning = findings.some((f) => f.severity === MD_STATUSES.WARNING);
  const status = hasError
    ? MD_STATUSES.ERROR
    : hasWarning
      ? MD_STATUSES.WARNING
      : MD_STATUSES.HEALTHY;

  const accessibilityFindings = findings.filter((f) => f.category === 'accessibility');

  return {
    status,
    filename,
    stats: {
      wordCount: baseStats.words,
      charCount: baseStats.chars,
      lineCount: baseStats.lines,
      paragraphCount,
      headingCount: headings.length,
      linkCount: analyzedLinks.length,
      externalLinkCount,
      localLinkCount,
      anchorLinkCount,
      imageCount: rawImages.length,
      codeBlockCount,
      tableCount,
    },
    headings,
    links: analyzedLinks,
    findings,
    accessibilityFindings,
    limitations: [
      'External URLs (http/https/mailto) are not fetched or pinged to preserve privacy.',
      'Relative local file and image paths cannot be verified against your local filesystem from the browser.',
    ],
  };
}
