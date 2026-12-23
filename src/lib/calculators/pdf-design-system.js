export const PDF_THEME = {
  a4: [595.28, 841.89],
  margin: 42,
  footerHeight: 32,
  colors: {
    primary: [0.11, 0.31, 0.65],      // #1C4FA6 restrained blue
    primaryLight: [0.94, 0.96, 1.0],  // #F0F5FF subtle card/total tint
    text: [0.09, 0.11, 0.15],         // #171C26 dark slate
    muted: [0.42, 0.46, 0.53],        // #6B7587 secondary text
    border: [0.84, 0.87, 0.91],       // #D6DEE8 hairline border
    rowAlt: [0.97, 0.98, 0.99],       // #F7F9FC zebra row
    white: [1, 1, 1],
  },
};

/**
 * Word-aware text wrapping using actual font metrics, with char fallback for long tokens.
 */
export function wrapText(text, font, size, maxWidth) {
  const raw = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!raw) return [''];
  const words = raw.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (font.widthOfTextAtSize(word, size) <= maxWidth) {
        current = word;
      } else {
        // Hard-break a single token wider than maxWidth
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, size) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

export function toRgb(rgbFn, tuple) {
  return rgbFn(tuple[0], tuple[1], tuple[2]);
}

export function createPagedPdfContext({ pdf, font, boldFont, rgb, pageSize = PDF_THEME.a4 }) {
  const [pageW, pageH] = pageSize;
  const margin = PDF_THEME.margin;
  const contentW = pageW - margin * 2;
  const minY = margin + PDF_THEME.footerHeight;
  const pages = [];

  let page = pdf.addPage(pageSize);
  pages.push(page);
  let y = pageH - margin;

  const newPage = () => {
    page = pdf.addPage(pageSize);
    pages.push(page);
    y = pageH - margin;
    return page;
  };

  const ensureSpace = (needed, onNewPage) => {
    if (y - needed < minY) {
      newPage();
      if (typeof onNewPage === 'function') onNewPage();
    }
  };

  const applyFooters = (brandText = 'Generated locally by DailyEase') => {
    const total = pages.length;
    const muted = toRgb(rgb, PDF_THEME.colors.muted);
    const border = toRgb(rgb, PDF_THEME.colors.border);
    pages.forEach((p, idx) => {
      const fy = margin + 10;
      p.drawLine({
        start: { x: margin, y: fy + 12 },
        end: { x: pageW - margin, y: fy + 12 },
        thickness: 0.6,
        color: border,
      });
      p.drawText(brandText, { x: margin, y: fy, size: 8, font, color: muted });
      const pageLabel = `Page ${idx + 1} of ${total}`;
      const lw = font.widthOfTextAtSize(pageLabel, 8);
      p.drawText(pageLabel, { x: pageW - margin - lw, y: fy, size: 8, font, color: muted });
    });
  };

  return {
    pageW,
    pageH,
    margin,
    contentW,
    minY,
    get page() { return page; },
    get y() { return y; },
    set y(val) { y = val; },
    pages,
    newPage,
    ensureSpace,
    applyFooters,
  };
}
