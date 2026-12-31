/**
 * PowerPoint (.pptx) Studio helpers
 * Lazy-loaded JSZip for PPTX parsing + zero-dep OOXML PPTX writer via createStoredZip().
 */

import { createStoredZip } from './pdf-utils.js';
import { assertSafeZipArchive } from './document-studio.js';

const EMU_PER_PT = 12700;
export const MAX_PPTX_SLIDES = 100;

export const PPTX_ASPECT_PRESETS = {
  '16:9': { widthPt: 960, heightPt: 540, sldSzType: 'screen16x9', label: '16:9 Widescreen' },
  '4:3': { widthPt: 720, heightPt: 540, sldSzType: 'screen4x3', label: '4:3 Standard' },
  '9:16': { widthPt: 540, heightPt: 960, sldSzType: 'custom', label: 'Portrait 9:16' },
};

export async function loadJsZip() {
  const mod = await import('jszip');
  return mod.default || mod;
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function mimeFromExt(path) {
  const lower = String(path || '').toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

export function normalizePptTarget(target, baseDir = 'ppt/slides/') {
  const raw = String(target || '').trim().replace(/\\/g, '/');
  if (!raw) return '';
  if (raw.startsWith('/')) return raw.slice(1);
  if (raw.startsWith('../')) return `ppt/${raw.replace(/^(\.\.\/)+/, '')}`;
  if (raw.startsWith('ppt/')) return raw;
  return `${baseDir}${raw}`;
}

/**
 * Resolve presentation slide order via ppt/presentation.xml (<p:sldIdLst>) and
 * ppt/_rels/presentation.xml.rels, falling back to numeric slideN.xml filename order.
 * @param {any} zip
 * @returns {Promise<string[]>}
 */
export async function resolveOrderedSlidePaths(zip) {
  const filenameSlides = Object.keys(zip.files)
    .filter((n) => !zip.files[n].dir && /^ppt\/slides\/slide\d+\.xml$/i.test(n))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
      const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
      return na - nb;
    });

  const presFile = zip.file('ppt/presentation.xml');
  const presRelsFile = zip.file('ppt/_rels/presentation.xml.rels');
  if (!presFile || !presRelsFile) {
    return filenameSlides;
  }

  const presXml = await presFile.async('string');
  const relsXml = await presRelsFile.async('string');

  const relMap = new Map();
  const relTags = relsXml.matchAll(/<Relationship\b[^>]*>/gi);
  for (const rm of relTags) {
    const tag = rm[0];
    const id = tag.match(/Id="([^"]+)"/i)?.[1];
    const target = tag.match(/Target="([^"]+)"/i)?.[1];
    if (id && target) {
      relMap.set(id, normalizePptTarget(target, 'ppt/'));
    }
  }

  const ordered = [];
  const seen = new Set();
  const sldIdMatches = presXml.matchAll(/<p:sldId\b[^>]*r:id="([^"]+)"[^>]*\/?>/gi);
  for (const sm of sldIdMatches) {
    const rId = sm[1];
    const slidePath = relMap.get(rId);
    if (slidePath && zip.file(slidePath) && !zip.file(slidePath).dir && !seen.has(slidePath)) {
      seen.add(slidePath);
      ordered.push(slidePath);
    }
  }

  // Append any unreferenced slide files in numeric order as fallback
  for (const f of filenameSlides) {
    if (!seen.has(f)) ordered.push(f);
  }

  return ordered.length > 0 ? ordered : filenameSlides;
}

/**
 * Parse a .pptx Uint8Array/ArrayBuffer into slide dimensions, ordered slides, text, images, and notes.
 * @param {Uint8Array | ArrayBuffer} bytes
 */
export async function parsePptx(bytes) {
  const JSZip = await loadJsZip();
  const zip = await JSZip.loadAsync(bytes);
  assertSafeZipArchive(zip);

  let widthPt = 960;
  let heightPt = 540;
  const presFile = zip.file('ppt/presentation.xml');
  if (presFile) {
    const presXml = await presFile.async('string');
    const szMatch = presXml.match(/<p:sldSz[^>]*cx="(\d+)"[^>]*cy="(\d+)"/i);
    if (szMatch) {
      widthPt = Math.max(100, Math.round(Number(szMatch[1]) / EMU_PER_PT));
      heightPt = Math.max(100, Math.round(Number(szMatch[2]) / EMU_PER_PT));
    }
  }

  const slideNames = await resolveOrderedSlidePaths(zip);
  if (slideNames.length === 0) {
    throw new Error('No slides found in this PowerPoint (.pptx) file.');
  }
  if (slideNames.length > MAX_PPTX_SLIDES) {
    throw new Error(`Presentation has ${slideNames.length} slides, exceeding the ${MAX_PPTX_SLIDES}-slide browser limit.`);
  }

  const slides = [];
  let hiddenCount = 0;

  for (let i = 0; i < slideNames.length; i++) {
    const sName = slideNames[i];
    const xml = await zip.file(sName).async('string');
    const isHidden = /<p:sld\b[^>]*\bshow="(?:0|false)"/i.test(xml);
    if (isHidden) hiddenCount++;

    const paragraphs = [];
    const pMatches = xml.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g) || [];
    for (const pXml of pMatches) {
      const tMatches = pXml.match(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g) || [];
      const line = tMatches
        .map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, '')))
        .join('')
        .trim();
      if (line) paragraphs.push(line);
    }

    const images = [];
    const missingMedia = [];
    const notes = [];
    const slideFileOnly = sName.split('/').pop();
    const relsPath = `ppt/slides/_rels/${slideFileOnly}.rels`;
    const relsFile = zip.file(relsPath);
    if (relsFile) {
      const relsXml = await relsFile.async('string');
      const targetMatches = relsXml.matchAll(/Target="([^"]*media\/[^"]+)"/gi);
      for (const m of targetMatches) {
        const mediaPath = normalizePptTarget(m[1], 'ppt/slides/');
        const mediaFile = zip.file(mediaPath);
        if (mediaFile && !mediaFile.dir) {
          const data = await mediaFile.async('uint8array');
          images.push({ data, mime: mimeFromExt(mediaPath), name: mediaPath.split('/').pop() });
        } else {
          missingMedia.push(mediaPath);
        }
      }

      const notesMatch = relsXml.match(/Target="([^"]*notesSlides\/[^"]+\.xml)"/i);
      if (notesMatch) {
        const notesPath = normalizePptTarget(notesMatch[1], 'ppt/slides/');
        const notesFile = zip.file(notesPath);
        if (notesFile && !notesFile.dir) {
          const notesXml = await notesFile.async('string');
          const npMatches = notesXml.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g) || [];
          for (const np of npMatches) {
            const ntMatches = np.match(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g) || [];
            const line = ntMatches.map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, ''))).join('').trim();
            if (line) notes.push(line);
          }
        }
      }
    }

    slides.push({
      index: i + 1,
      sourceName: slideFileOnly,
      isHidden,
      paragraphs,
      images,
      notes,
      missingMedia,
      isEmpty: paragraphs.length === 0 && images.length === 0,
    });
  }

  return { widthPt, heightPt, slides, hiddenCount };
}

/**
 * Create a valid OOXML .pptx package from an array of images (one slide per image).
 * Preserves aspect ratio centered on the chosen slide preset (16:9, 4:3, or 9:16).
 * @param {{ bytes: Uint8Array, mime: string, width: number, height: number }[]} images
 * @param {{ aspect?: '16:9' | '4:3' | '9:16' }} [options]
 */
export function createPptxFromImages(images, options = {}) {
  if (!Array.isArray(images) || images.length === 0) {
    throw new Error('Add at least one image to create a PowerPoint.');
  }

  const preset = PPTX_ASPECT_PRESETS[options.aspect] || PPTX_ASPECT_PRESETS['16:9'];
  const slideW = preset.widthPt * EMU_PER_PT;
  const slideH = preset.heightPt * EMU_PER_PT;
  const enc = new TextEncoder();
  const entries = [];

  const slideOverrides = [];
  const presSlideIds = [];
  const presRels = [];
  const hasPng = images.some((im) => im.mime === 'image/png');
  const hasJpg = images.some((im) => im.mime !== 'image/png');

  images.forEach((im, idx) => {
    const n = idx + 1;
    const ext = im.mime === 'image/png' ? 'png' : 'jpg';
    const mediaName = `ppt/media/image${n}.${ext}`;
    entries.push({ name: mediaName, data: im.bytes });

    const iw = Math.max(1, Number(im.width) || preset.widthPt);
    const ih = Math.max(1, Number(im.height) || preset.heightPt);
    const scale = Math.min(slideW / iw, slideH / ih);
    const drawW = Math.round(iw * scale);
    const drawH = Math.round(ih * scale);
    const offX = Math.round((slideW - drawW) / 2);
    const offY = Math.round((slideH - drawH) / 2);

    const slideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:pic>
        <p:nvPicPr><p:cNvPr id="2" name="Image ${n}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>
        <p:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
        <p:spPr><a:xfrm><a:off x="${offX}" y="${offY}"/><a:ext cx="${drawW}" cy="${drawH}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      </p:pic>
    </p:spTree>
  </p:cSld>
</p:sld>`;

    const slideRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${n}.${ext}"/>
</Relationships>`;

    entries.push({ name: `ppt/slides/slide${n}.xml`, data: enc.encode(slideXml) });
    entries.push({ name: `ppt/slides/_rels/slide${n}.xml.rels`, data: enc.encode(slideRels) });

    slideOverrides.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`);
    presSlideIds.push(`<p:sldId id="${255 + n}" r:id="rId${n}"/>`);
    presRels.push(`<Relationship Id="rId${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${n}.xml"/>`);
  });

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.presentationml.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${hasPng ? '<Default Extension="png" ContentType="image/png"/>' : ''}
  ${hasJpg ? '<Default Extension="jpg" ContentType="image/jpeg"/>' : ''}
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  ${slideOverrides.join('\n  ')}
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`;

  const presXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldIdLst>${presSlideIds.join('')}</p:sldIdLst>
  <p:sldSz cx="${slideW}" cy="${slideH}" type="${preset.sldSzType}"/>
</p:presentation>`;

  const presRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${presRels.join('\n  ')}
</Relationships>`;

  entries.push(
    { name: '[Content_Types].xml', data: enc.encode(contentTypes) },
    { name: '_rels/.rels', data: enc.encode(rootRels) },
    { name: 'ppt/presentation.xml', data: enc.encode(presXml) },
    { name: 'ppt/_rels/presentation.xml.rels', data: enc.encode(presRelsXml) },
  );

  return createStoredZip(entries);
}
