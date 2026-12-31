/**
 * Shared Multi-Format Document Studio Foundation
 * Pure vanilla ES module utilities for format detection, validation,
 * queue management, safe filenames, and processing lifecycle.
 */

import { revokeObjectUrls } from './pdf-utils.js';

export const DOCUMENT_FORMATS = {
  pdf: {
    id: 'pdf',
    label: 'PDF',
    extensions: ['.pdf'],
    mimes: ['application/pdf'],
    maxBytes: 50 * 1024 * 1024,
  },
  docx: {
    id: 'docx',
    label: 'Word (DOCX)',
    extensions: ['.docx'],
    mimes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    maxBytes: 25 * 1024 * 1024,
  },
  xlsx: {
    id: 'xlsx',
    label: 'Excel (XLSX)',
    extensions: ['.xlsx'],
    mimes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    maxBytes: 25 * 1024 * 1024,
  },
  pptx: {
    id: 'pptx',
    label: 'PowerPoint (PPTX)',
    extensions: ['.pptx'],
    mimes: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
    maxBytes: 50 * 1024 * 1024,
  },
  txt: {
    id: 'txt',
    label: 'Plain Text',
    extensions: ['.txt'],
    mimes: ['text/plain'],
    maxBytes: 10 * 1024 * 1024,
  },
  md: {
    id: 'md',
    label: 'Markdown',
    extensions: ['.md', '.markdown'],
    mimes: ['text/markdown', 'text/plain'],
    maxBytes: 10 * 1024 * 1024,
  },
  csv: {
    id: 'csv',
    label: 'CSV / TSV',
    extensions: ['.csv', '.tsv'],
    mimes: ['text/csv', 'application/csv', 'text/tab-separated-values', 'text/plain'],
    maxBytes: 15 * 1024 * 1024,
  },
  json: {
    id: 'json',
    label: 'JSON',
    extensions: ['.json'],
    mimes: ['application/json', 'text/json', 'text/plain'],
    maxBytes: 10 * 1024 * 1024,
  },
  xml: {
    id: 'xml',
    label: 'XML',
    extensions: ['.xml'],
    mimes: ['application/xml', 'text/xml', 'text/plain'],
    maxBytes: 10 * 1024 * 1024,
  },
  jpg: {
    id: 'jpg',
    label: 'JPEG Image',
    extensions: ['.jpg', '.jpeg'],
    mimes: ['image/jpeg'],
    maxBytes: 25 * 1024 * 1024,
  },
  png: {
    id: 'png',
    label: 'PNG Image',
    extensions: ['.png'],
    mimes: ['image/png'],
    maxBytes: 25 * 1024 * 1024,
  },
  webp: {
    id: 'webp',
    label: 'WebP Image',
    extensions: ['.webp'],
    mimes: ['image/webp'],
    maxBytes: 25 * 1024 * 1024,
  },
};

export function getFileExtension(filename) {
  const name = String(filename || '').trim();
  const dot = name.lastIndexOf('.');
  if (dot <= 0 || dot === name.length - 1) return '';
  return name.slice(dot).toLowerCase();
}

export function detectDocumentFormat(file) {
  if (!file) return null;
  const ext = getFileExtension(file.name);
  const mime = String(file.type || '').toLowerCase();

  for (const fmt of Object.values(DOCUMENT_FORMATS)) {
    if (ext && fmt.extensions.includes(ext)) return fmt;
  }
  if (mime) {
    for (const fmt of Object.values(DOCUMENT_FORMATS)) {
      if (fmt.mimes.includes(mime)) return fmt;
    }
  }
  return null;
}

export function formatFileSize(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n < 0) return '0 B';
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeFilename(name, fallback = 'document') {
  const cleaned = String(name || '')
    .replace(/[<>:"/\\|?*\x00-\x1f]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

export function buildOutputFilename(inputName, suffix = 'output', ext = 'pdf') {
  const extDot = ext.startsWith('.') ? ext : `.${ext}`;
  const rawBase = String(inputName || 'document').replace(/\.[^.]+$/, '');
  const base = sanitizeFilename(rawBase, 'document');
  const suf = suffix ? `-${sanitizeFilename(suffix, '')}` : '';
  return `${base}${suf}${extDot}`;
}

export function validateDocumentFile(file, allowedFormatIds = []) {
  if (!file || typeof file.size !== 'number') {
    return { ok: false, error: 'No file provided.' };
  }
  if (file.size <= 0) {
    return { ok: false, error: `${file.name || 'File'} is empty (0 bytes).` };
  }
  const fmt = detectDocumentFormat(file);
  if (!fmt) {
    return { ok: false, error: `${file.name || 'File'} is not a supported document format.` };
  }
  if (allowedFormatIds.length > 0 && !allowedFormatIds.includes(fmt.id)) {
    return { ok: false, error: `${file.name || 'File'} (${fmt.label}) is not supported by this tool.` };
  }
  if (file.size > fmt.maxBytes) {
    return { ok: false, error: `${file.name || 'File'} exceeds the ${formatFileSize(fmt.maxBytes)} limit.` };
  }
  return { ok: true, format: fmt };
}

export function validateDocumentBatch(files, options = {}) {
  const {
    allowedFormatIds = [],
    maxFiles = 20,
    maxTotalBytes = 150 * 1024 * 1024,
  } = options;

  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, error: 'Select at least one file.' };
  }
  if (files.length > maxFiles) {
    return { ok: false, error: `Select at most ${maxFiles} files per batch.` };
  }
  let totalBytes = 0;
  for (const f of files) {
    const check = validateDocumentFile(f, allowedFormatIds);
    if (!check.ok) return check;
    totalBytes += f.size || 0;
  }
  if (totalBytes > maxTotalBytes) {
    return { ok: false, error: `Total batch size exceeds ${formatFileSize(maxTotalBytes)}.` };
  }
  return { ok: true, totalBytes };
}

/**
 * Inspect leading magic bytes of a Blob/File or Uint8Array to verify binary signatures.
 * @param {Blob | Uint8Array} source
 * @param {'pdf'|'zip'|'png'|'jpg'} expectedType
 */
export async function verifyFileSignature(source, expectedType) {
  let bytes;
  if (source instanceof Uint8Array) {
    bytes = source.subarray(0, 8);
  } else if (source && typeof source.slice === 'function') {
    const buf = await source.slice(0, 8).arrayBuffer();
    bytes = new Uint8Array(buf);
  } else {
    return false;
  }
  if (bytes.length < 4) return false;

  if (expectedType === 'pdf') {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
  }
  if (expectedType === 'zip') {
    return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04; // PK..
  }
  if (expectedType === 'png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (expectedType === 'jpg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  return false;
}

const OFFICE_ENTRY_MARKERS = {
  docx: 'word/document.xml',
  xlsx: 'xl/workbook.xml',
  pptx: 'ppt/presentation.xml',
};

/**
 * Verify that a ZIP-based Office file (DOCX, XLSX, PPTX) contains its expected
 * internal OOXML package entry rather than relying on the PK.. signature alone.
 * @param {Blob | Uint8Array} source
 * @param {'docx'|'xlsx'|'pptx'} expectedType
 */
export async function verifyOfficePackage(source, expectedType) {
  const marker = OFFICE_ENTRY_MARKERS[expectedType];
  if (!marker) return false;
  const isZip = await verifyFileSignature(source, 'zip');
  if (!isZip) return false;

  let bytes;
  if (source instanceof Uint8Array) {
    bytes = source;
  } else if (source && typeof source.arrayBuffer === 'function') {
    bytes = new Uint8Array(await source.arrayBuffer());
  } else {
    return false;
  }

  const markerBytes = new TextEncoder().encode(marker);
  outer: for (let i = 0; i <= bytes.length - markerBytes.length; i++) {
    for (let j = 0; j < markerBytes.length; j++) {
      if (bytes[i + j] !== markerBytes[j]) continue outer;
    }
    return true;
  }
  return false;
}

/**
 * Create a mutable-safe document queue with duplicate detection and batch limits.
 */
export function createDocumentQueue(options = {}) {
  const {
    allowedFormatIds = [],
    maxFiles = 20,
    maxTotalBytes = 150 * 1024 * 1024,
    allowDuplicates = false,
  } = options;

  let items = [];

  const fileKey = (f) => `${f.name || ''}::${f.size || 0}::${f.lastModified || 0}`;

  return {
    getItems: () => [...items],
    getSummary: () => ({
      count: items.length,
      totalBytes: items.reduce((sum, f) => sum + (f.size || 0), 0),
    }),
    append: (incoming) => {
      const list = Array.isArray(incoming) ? incoming : [incoming];
      const existingKeys = new Set(items.map(fileKey));
      const toAdd = [];
      let skippedDuplicates = 0;

      for (const f of list) {
        if (!f) continue;
        const key = fileKey(f);
        if (!allowDuplicates && existingKeys.has(key)) {
          skippedDuplicates++;
          continue;
        }
        existingKeys.add(key);
        toAdd.push(f);
      }

      const combined = [...items, ...toAdd];
      const check = validateDocumentBatch(combined, { allowedFormatIds, maxFiles, maxTotalBytes });
      if (!check.ok) {
        return { ok: false, error: check.error, skippedDuplicates };
      }
      items = combined;
      return { ok: true, added: toAdd.length, skippedDuplicates, items: [...items] };
    },
    remove: (index) => {
      if (index < 0 || index >= items.length) return [...items];
      items = items.filter((_, i) => i !== index);
      return [...items];
    },
    move: (fromIdx, toIdx) => {
      if (fromIdx < 0 || fromIdx >= items.length || toIdx < 0 || toIdx >= items.length || fromIdx === toIdx) {
        return [...items];
      }
      const copy = [...items];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      items = copy;
      return [...items];
    },
    clear: () => {
      items = [];
      return [];
    },
  };
}

export const PROCESSING_STATES = Object.freeze({
  IDLE: 'Idle',
  VALIDATING: 'Validating',
  READY: 'Ready',
  PROCESSING: 'Processing',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
});

/**
 * Reusable processing lifecycle controller with duplicate-job guard,
 * cancellation support, and automatic object-URL cleanup.
 */
export function createProcessingController(onStateChange) {
  let state = PROCESSING_STATES.IDLE;
  let abortController = null;
  let activeUrls = [];

  const setState = (next, detail = '') => {
    state = next;
    if (typeof onStateChange === 'function') {
      onStateChange({ state, detail });
    }
  };

  return {
    getState: () => state,
    isBusy: () => state === PROCESSING_STATES.VALIDATING || state === PROCESSING_STATES.PROCESSING,
    trackUrl: (url) => {
      if (url) activeUrls.push(url);
      return url;
    },
    cleanupUrls: () => {
      revokeObjectUrls(activeUrls);
      activeUrls = [];
    },
    setValidating: (detail = 'Validating files...') => setState(PROCESSING_STATES.VALIDATING, detail),
    setReady: (detail = 'Ready') => setState(PROCESSING_STATES.READY, detail),
    startProcessing: (detail = 'Processing...') => {
      if (state === PROCESSING_STATES.PROCESSING) {
        return null; // Prevent duplicate job
      }
      abortController = new AbortController();
      setState(PROCESSING_STATES.PROCESSING, detail);
      return abortController.signal;
    },
    cancel: () => {
      if (abortController && !abortController.signal.aborted) {
        abortController.abort();
      }
      setState(PROCESSING_STATES.CANCELLED, 'Cancelled by user.');
    },
    complete: (detail = 'Completed') => {
      abortController = null;
      setState(PROCESSING_STATES.COMPLETED, detail);
    },
    fail: (detail = 'Processing failed.') => {
      abortController = null;
      setState(PROCESSING_STATES.FAILED, detail);
    },
    reset: () => {
      if (abortController && !abortController.signal.aborted) {
        abortController.abort();
      }
      abortController = null;
      revokeObjectUrls(activeUrls);
      activeUrls = [];
      setState(PROCESSING_STATES.IDLE, '');
    },
  };
}

export const ZIP_SAFETY_LIMITS = Object.freeze({
  maxEntries: 1500,
  maxEntryBytes: 50 * 1024 * 1024, // 50 MB uncompressed per entry
  maxTotalBytes: 150 * 1024 * 1024, // 150 MB total uncompressed
});

/**
 * Validate JSZip archive metadata BEFORE extracting XML, images, or media.
 * Guards against ZIP-bomb-style browser memory exhaustion.
 * @param {any} zip
 * @param {{ maxEntries?: number, maxEntryBytes?: number, maxTotalBytes?: number }} [limits]
 */
export function assertSafeZipArchive(zip, limits = {}) {
  const maxEntries = limits.maxEntries ?? ZIP_SAFETY_LIMITS.maxEntries;
  const maxEntryBytes = limits.maxEntryBytes ?? ZIP_SAFETY_LIMITS.maxEntryBytes;
  const maxTotalBytes = limits.maxTotalBytes ?? ZIP_SAFETY_LIMITS.maxTotalBytes;

  if (!zip || typeof zip.files !== 'object' || zip.files === null) {
    throw new Error('Archive could not be read as a valid ZIP package.');
  }

  const entries = Object.values(zip.files);
  if (entries.length > maxEntries) {
    throw new Error(`Archive contains ${entries.length} entries, exceeding the ${maxEntries}-entry browser safety limit.`);
  }

  let totalBytes = 0;
  for (const entry of entries) {
    if (!entry || entry.dir) continue;
    const sizeMeta = entry._data?.uncompressedSize;
    if (sizeMeta === undefined || sizeMeta === null) {
      throw new Error(`Archive entry "${entry.name || 'unknown'}" is missing uncompressed size metadata.`);
    }
    const rawSize = Number(sizeMeta);
    if (!Number.isFinite(rawSize) || rawSize < 0) {
      throw new Error(`Archive entry "${entry.name || 'unknown'}" has invalid uncompressed size metadata.`);
    }
    if (rawSize > maxEntryBytes) {
      throw new Error(
        `Archive entry "${entry.name || 'unknown'}" expands to ${formatFileSize(rawSize)}, exceeding the ${formatFileSize(maxEntryBytes)} per-entry safety limit.`
      );
    }
    totalBytes += rawSize;
    if (totalBytes > maxTotalBytes) {
      throw new Error(
        `Archive uncompressed content exceeds the ${formatFileSize(maxTotalBytes)} browser safety limit.`
      );
    }
  }

  return { entryCount: entries.length, totalUncompressedBytes: totalBytes };
}
