/**
 * PowerPoint (.pptx) Preflight Inspector (100% browser-local via JSZip OOXML)
 * Inspects presentation metadata, slide dimensions, slide-level structure,
 * speaker notes, media relationship integrity, and detectable font references.
 */

import { loadJsZip, resolveOrderedSlidePaths, MAX_PPTX_SLIDES } from './pptx-studio.js';
import { assertSafeZipArchive } from './document-studio.js';

const EMU_PER_PT = 12700;
const EMU_PER_INCH = 914400;

export const PPTX_INSPECT_STATUSES = {
  HEALTHY: 'Healthy',
  WARNING: 'Warning',
  INFO: 'Information',
  NOT_INSPECTED: 'Not inspected',
};

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function readTagText(xml, tagName) {
  if (!xml) return '';
  const re = new RegExp(`<(?:[a-z0-9_]+:)?${tagName}\\b[^>]*>([\\s\\S]*?)<\\/(?:[a-z0-9_]+:)?${tagName}>`, 'i');
  const m = xml.match(re);
  return m ? decodeXmlEntities(m[1].replace(/<[^>]+>/g, '')).trim() : '';
}

function countWords(text) {
  const t = String(text || '').trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

function normalizePptTarget(target) {
  const raw = String(target || '').trim().replace(/\\/g, '/');
  if (!raw) return '';
  if (raw.startsWith('/')) return raw.slice(1);
  if (raw.startsWith('../')) return `ppt/${raw.replace(/^(\.\.\/)+/, '')}`;
  if (raw.startsWith('ppt/')) return raw;
  return `ppt/slides/${raw}`;
}

function classifyDimensions(widthPt, heightPt) {
  const orientation =
    widthPt > heightPt ? 'Landscape' : widthPt < heightPt ? 'Portrait' : 'Square';
  const ratio = heightPt > 0 ? widthPt / heightPt : 0;

  let aspectRatioLabel = 'Custom';
  if (Math.abs(ratio - 16 / 9) < 0.04) aspectRatioLabel = '16:9 Widescreen';
  else if (Math.abs(ratio - 16 / 10) < 0.04) aspectRatioLabel = '16:10 Widescreen';
  else if (Math.abs(ratio - 4 / 3) < 0.04) aspectRatioLabel = '4:3 Standard';
  else if (Math.abs(ratio - 297 / 210) < 0.04 || Math.abs(ratio - 210 / 297) < 0.04) {
    aspectRatioLabel = 'A4';
  }

  const isUnusualDimensions =
    widthPt < 300 ||
    heightPt < 300 ||
    widthPt > 1800 ||
    heightPt > 1800 ||
    ratio > 2.5 ||
    ratio < 0.5 ||
    aspectRatioLabel === 'Custom';

  return { orientation, ratio, aspectRatioLabel, isUnusualDimensions };
}

function extractFontsFromXml(xml, outSet) {
  if (!xml) return;
  const matches = xml.matchAll(/<a:(?:latin|ea|cs|sym)\b[^>]*typeface="([^"]+)"/gi);
  for (const m of matches) {
    const face = decodeXmlEntities(m[1]).trim();
    if (!face || face.startsWith('+')) continue;
    outSet.add(face);
  }
}

function detectUnsupportedElements(xml) {
  const found = [];
  if (/<p:oleObj\b/i.test(xml)) found.push('Embedded OLE object');
  if (/<a:videoFile\b|<p:video\b/i.test(xml)) found.push('Embedded/linked video');
  if (/<a:audioFile\b|<p:audio\b/i.test(xml)) found.push('Embedded/linked audio');
  if (/<c:chart\b/i.test(xml)) found.push('Chart');
  if (/<dgm:/i.test(xml)) found.push('SmartArt diagram');
  if (/<a:tbl\b/i.test(xml)) found.push('Table');
  if (/<p:grpSp\b/i.test(xml)) found.push('Grouped shapes');
  return found;
}

/**
 * Inspect a .pptx presentation buffer and return structured preflight report.
 * @param {Uint8Array | ArrayBuffer} bytes
 * @param {{ name?: string, size?: number }} meta
 */
export async function inspectPptxPreflight(bytes, meta = {}) {
  const filename = meta.name || 'presentation.pptx';
  const fileSizeBytes = Number(meta.size) || (bytes ? bytes.byteLength : 0);

  let zip;
  try {
    const JSZip = await loadJsZip();
    zip = await JSZip.loadAsync(bytes);
  } catch {
    throw new Error('This file could not be opened as a valid PowerPoint (.pptx) package.');
  }
  assertSafeZipArchive(zip);

  const presFile = zip.file('ppt/presentation.xml');
  if (!presFile) {
    throw new Error('This file is not a valid PowerPoint (.pptx) presentation (missing ppt/presentation.xml).');
  }

  const slideNames = await resolveOrderedSlidePaths(zip);

  if (slideNames.length === 0) {
    throw new Error('No slides found in this PowerPoint (.pptx) presentation.');
  }
  if (slideNames.length > MAX_PPTX_SLIDES) {
    throw new Error(`Presentation has ${slideNames.length} slides, exceeding the ${MAX_PPTX_SLIDES}-slide browser limit.`);
  }

  // Presentation metadata from docProps/core.xml
  let title = '';
  let author = '';
  let subject = '';
  let created = '';
  let modified = '';
  const coreFile = zip.file('docProps/core.xml');
  if (coreFile) {
    const coreXml = await coreFile.async('string');
    title = readTagText(coreXml, 'title');
    author = readTagText(coreXml, 'creator');
    subject = readTagText(coreXml, 'subject');
    created = readTagText(coreXml, 'created');
    modified = readTagText(coreXml, 'modified');
  }
  const hasMetadata = Boolean(title || author || subject);

  // Slide dimensions and embedded font list from ppt/presentation.xml
  const presXml = await presFile.async('string');
  let widthPt = 960;
  let heightPt = 540;
  let widthInches = '13.33';
  let heightInches = '7.50';
  let hasExplicitSlideSize = false;
  const szMatch = presXml.match(/<p:sldSz[^>]*cx="(\d+)"[^>]*cy="(\d+)"/i);
  if (szMatch) {
    hasExplicitSlideSize = true;
    const cx = Number(szMatch[1]);
    const cy = Number(szMatch[2]);
    widthPt = Math.max(100, Math.round(cx / EMU_PER_PT));
    heightPt = Math.max(100, Math.round(cy / EMU_PER_PT));
    widthInches = (cx / EMU_PER_INCH).toFixed(2);
    heightInches = (cy / EMU_PER_INCH).toFixed(2);
  }
  const dimInfo = classifyDimensions(widthPt, heightPt);

  const fontFiles = Object.keys(zip.files).filter(
    (n) => !zip.files[n].dir && /^ppt\/fonts\/.+/i.test(n)
  );
  const hasEmbeddedFontTag = /<p:embeddedFontLst\b/i.test(presXml);
  const embeddedFontCount = fontFiles.length;

  // Theme fonts
  const detectedFontsSet = new Set();
  const themeNames = Object.keys(zip.files).filter(
    (n) => !zip.files[n].dir && /^ppt\/theme\/theme\d*\.xml$/i.test(n)
  );
  for (const tName of themeNames) {
    const tXml = await zip.file(tName).async('string');
    extractFontsFromXml(tXml, detectedFontsSet);
  }

  // Package media, masters, layouts & comments inventory
  const packageMediaFiles = Object.keys(zip.files).filter(
    (n) => !zip.files[n].dir && /^ppt\/media\/.+/i.test(n)
  );
  const slideMasterCount = Object.keys(zip.files).filter(
    (n) => !zip.files[n].dir && /^ppt\/slideMasters\/slideMaster\d*\.xml$/i.test(n)
  ).length;
  const slideLayoutCount = Object.keys(zip.files).filter(
    (n) => !zip.files[n].dir && /^ppt\/slideLayouts\/slideLayout\d*\.xml$/i.test(n)
  ).length;
  const commentFiles = Object.keys(zip.files).filter(
    (n) => !zip.files[n].dir && /^ppt\/comments\/comment\d*\.xml$/i.test(n)
  );
  let commentCount = 0;
  for (const cf of commentFiles) {
    const cXml = await zip.file(cf).async('string');
    commentCount += (cXml.match(/<p:cm\b/gi) || []).length;
  }

  const slides = [];
  const missingMediaList = [];
  const referencedMediaSet = new Set();
  const presentMediaSet = new Set();
  const unsupportedTypesSet = new Set();
  let totalTextElements = 0;
  let totalWords = 0;
  let totalImages = 0;
  let totalHyperlinks = 0;
  let totalShapes = 0;
  let slidesWithNotes = 0;
  let emptySlideCount = 0;
  let lowTextSlideCount = 0;
  let hiddenSlideCount = 0;

  for (let i = 0; i < slideNames.length; i++) {
    const sName = slideNames[i];
    const slideNumber = i + 1;
    const xml = await zip.file(sName).async('string');
    const isHidden = /<p:sld\b[^>]*\bshow="(?:0|false)"/i.test(xml);
    if (isHidden) hiddenSlideCount++;

    extractFontsFromXml(xml, detectedFontsSet);
    const unsupportedElements = detectUnsupportedElements(xml);
    unsupportedElements.forEach((u) => unsupportedTypesSet.add(u));

    const pMatches = xml.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g) || [];
    const textLines = [];
    for (const pXml of pMatches) {
      const tMatches = pXml.match(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g) || [];
      const line = tMatches
        .map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, '')))
        .join('')
        .trim();
      if (line) textLines.push(line);
    }

    const textElementCount = textLines.length;
    const fullText = textLines.join(' ');
    const wordCount = countWords(fullText);
    const charCount = fullText.length;

    const shapeCount =
      (xml.match(/<p:sp\b/g) || []).length +
      (xml.match(/<p:cxnSp\b/g) || []).length +
      (xml.match(/<p:graphicFrame\b/g) || []).length;
    const picTagCount = (xml.match(/<p:pic\b/g) || []).length;
    const hlinkClickCount = (xml.match(/<a:hlinkClick\b/g) || []).length;

    const slideFileOnly = sName.split('/').pop();
    const relsPath = `ppt/slides/_rels/${slideFileOnly}.rels`;
    const relsFile = zip.file(relsPath);

    let slideMediaTargets = 0;
    let relHyperlinks = 0;
    const slideMissingMedia = [];
    let hasNotes = false;
    let notesWordCount = 0;

    if (relsFile) {
      const relsXml = await relsFile.async('string');
      const relMatches = relsXml.matchAll(/<Relationship\b[^>]*>/gi);
      for (const rm of relMatches) {
        const tag = rm[0];
        const typeMatch = tag.match(/Type="([^"]+)"/i);
        const targetMatch = tag.match(/Target="([^"]+)"/i);
        const modeMatch = tag.match(/TargetMode="([^"]+)"/i);
        if (!targetMatch) continue;
        const relType = typeMatch ? typeMatch[1] : '';
        const targetRaw = targetMatch[1];
        const targetMode = modeMatch ? modeMatch[1] : '';

        if (/\/hyperlink$/i.test(relType)) {
          relHyperlinks++;
          continue;
        }

        if (
          targetMode.toLowerCase() !== 'external' &&
          (/media\//i.test(targetRaw) || /\/(image|video|audio|media)$/i.test(relType))
        ) {
          slideMediaTargets++;
          const normalized = normalizePptTarget(targetRaw);
          referencedMediaSet.add(normalized);
          const mediaEntry = zip.file(normalized);
          if (mediaEntry && !mediaEntry.dir) {
            presentMediaSet.add(normalized);
          } else {
            slideMissingMedia.push(normalized);
            missingMediaList.push({ slideNumber, target: normalized });
          }
        }

        if (/\/notesSlide$/i.test(relType) || /notesSlides\//i.test(targetRaw)) {
          const notesPath = normalizePptTarget(targetRaw);
          const notesFile = zip.file(notesPath);
          if (notesFile && !notesFile.dir) {
            const notesXml = await notesFile.async('string');
            const npMatches = notesXml.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g) || [];
            const noteLines = [];
            for (const np of npMatches) {
              const ntMatches = np.match(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g) || [];
              const nLine = ntMatches
                .map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, '')))
                .join('')
                .trim();
              if (nLine) noteLines.push(nLine);
            }
            const nw = countWords(noteLines.join(' '));
            if (nw > 0) {
              hasNotes = true;
              notesWordCount = nw;
            }
          }
        }
      }
    }

    const imageCount = Math.max(picTagCount, slideMediaTargets);
    const hyperlinkCount = Math.max(relHyperlinks, hlinkClickCount);
    const isEmpty = textElementCount === 0 && imageCount === 0;
    const isLowText = !isEmpty && imageCount === 0 && wordCount > 0 && wordCount < 5;

    if (isEmpty) emptySlideCount++;
    if (isLowText) lowTextSlideCount++;
    if (hasNotes) slidesWithNotes++;

    totalTextElements += textElementCount;
    totalWords += wordCount;
    totalImages += imageCount;
    totalHyperlinks += hyperlinkCount;
    totalShapes += shapeCount;

    slides.push({
      slideNumber,
      sourceName: slideFileOnly,
      isHidden,
      textElementCount,
      wordCount,
      charCount,
      shapeCount,
      imageCount,
      hyperlinkCount,
      hasSpeakerNotes: hasNotes,
      notesWordCount,
      isEmpty,
      isLowText,
      missingMedia: slideMissingMedia,
      unsupportedElements,
    });
  }

  // Warnings
  const warnings = [];
  if (!hasMetadata) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.WARNING,
      code: 'missing_metadata',
      message: 'Missing presentation metadata (Title, Author, and Subject are empty).',
    });
  }
  if (emptySlideCount > 0) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.WARNING,
      code: 'empty_slides',
      message: `${emptySlideCount} empty slide(s) with no detectable text or images.`,
    });
  }
  if (lowTextSlideCount > 0) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.WARNING,
      code: 'low_text_slides',
      message: `${lowTextSlideCount} slide(s) have very little text (under 5 words and no images).`,
    });
  }
  if (missingMediaList.length > 0) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.WARNING,
      code: 'missing_media',
      message: `${missingMediaList.length} broken media relationship(s) reference missing package files.`,
    });
  }
  if (dimInfo.isUnusualDimensions || !hasExplicitSlideSize) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.WARNING,
      code: 'unusual_dimensions',
      message: hasExplicitSlideSize
        ? `Unusual slide dimensions detected (${widthPt}×${heightPt} pt, ${dimInfo.orientation}, ${dimInfo.aspectRatioLabel}).`
        : 'Slide size declaration (<p:sldSz>) is missing from presentation.xml.',
    });
  }
  if (unsupportedTypesSet.size > 0) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.WARNING,
      code: 'unsupported_elements',
      message: `Contains elements not fully rendered or inspected in-browser: ${Array.from(unsupportedTypesSet).join(', ')}.`,
    });
  }

  const detectedFonts = Array.from(detectedFontsSet).sort();
  if (detectedFonts.length > 0 && embeddedFontCount === 0 && !hasEmbeddedFontTag) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.INFO,
      code: 'unembedded_fonts',
      message: `References ${detectedFonts.length} font(s) without embedded font files in the package (${detectedFonts.slice(0, 5).join(', ')}${detectedFonts.length > 5 ? ', …' : ''}); rendering depends on viewer device fonts.`,
    });
  }

  if (hiddenSlideCount > 0) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.INFO,
      code: 'hidden_slides',
      message: `${hiddenSlideCount} hidden slide(s) detected (show="0").`,
    });
  }
  if (commentCount > 0) {
    warnings.push({
      status: PPTX_INSPECT_STATUSES.INFO,
      code: 'slide_comments',
      message: `${commentCount} slide comment(s) found in presentation.`,
    });
  }

  const hasWarningSeverity = warnings.some((w) => w.status === PPTX_INSPECT_STATUSES.WARNING);
  const status = hasWarningSeverity
    ? PPTX_INSPECT_STATUSES.WARNING
    : PPTX_INSPECT_STATUSES.HEALTHY;

  const unreferencedMedia = packageMediaFiles.filter((m) => !referencedMediaSet.has(m));

  const limitations = [
    {
      label: 'Exact PowerPoint visual layout, animations, and slide transitions',
      status: PPTX_INSPECT_STATUSES.NOT_INSPECTED,
    },
    {
      label: 'Image, audio, and video codec decoding or pixel-level rendering fidelity',
      status: PPTX_INSPECT_STATUSES.NOT_INSPECTED,
    },
    {
      label: 'VBA macros, ActiveX controls, and security scanning',
      status: PPTX_INSPECT_STATUSES.NOT_INSPECTED,
    },
    {
      label: 'Local operating system font availability',
      status: PPTX_INSPECT_STATUSES.NOT_INSPECTED,
    },
  ];

  return {
    status,
    presentationInfo: {
      filename,
      fileSizeBytes,
      title,
      author,
      subject,
      created,
      modified,
      hasMetadata,
      slideCount: slides.length,
      hiddenSlideCount,
      slideMasterCount,
      slideLayoutCount,
      commentCount,
      widthPt,
      heightPt,
      widthInches,
      heightInches,
      orientation: dimInfo.orientation,
      aspectRatioLabel: dimInfo.aspectRatioLabel,
      isUnusualDimensions: dimInfo.isUnusualDimensions,
      slidesWithNotes,
      hasSpeakerNotes: slidesWithNotes > 0,
      totalTextElements,
      totalWords,
      totalImages,
      totalHyperlinks,
      totalShapes,
      detectedFonts,
      embeddedFontCount,
    },
    mediaIntegrity: {
      packageMediaFiles,
      referencedMediaCount: referencedMediaSet.size,
      presentMediaCount: presentMediaSet.size,
      missingMediaCount: missingMediaList.length,
      missingMediaList,
      unreferencedMedia,
    },
    slides,
    warnings,
    limitations,
  };
}
