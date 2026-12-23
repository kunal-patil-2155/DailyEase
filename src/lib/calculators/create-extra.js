import { makeError, makeSuccess } from '../utils/validate.js';

function parseStrictDate(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || '').trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return dt;
}

export function calculateDateDifference({ startDate, endDate }) {
  if (!startDate || !endDate) return makeError('REQUIRED_FIELD', 'startDate', 'Select both start and end dates.');
  const s = parseStrictDate(startDate);
  const e = parseStrictDate(endDate);
  if (!s || !e) return makeError('INVALID_INPUT', 'startDate', 'Enter valid calendar dates (YYYY-MM-DD).');

  const totalDays = Math.round(Math.abs(e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  return makeSuccess({ totalDays, weeks, remainingDays });
}

const countGraphemes = (str) => {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return [...seg.segment(str)].length;
  }
  const clusters = String(str).match(/(?:\p{RI}\p{RI}|\p{Emoji}(?:\p{Emoji_Modifier}|\uFE0F\u20E3?|\u200D\p{Emoji})*|\P{M}(?:\u094D\P{M}|\p{M})*)/gu);
  return clusters ? clusters.length : 0;
};

export function analyzeText(text = '') {
  const str = String(text);
  const trimmed = str.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = countGraphemes(str);
  const charactersNoSpaces = countGraphemes(str.replace(/\s/g, ''));
  const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n+/).filter((p) => p.trim().length > 0).length : 0;
  const readingMinutes = Math.max(1, Math.ceil(words / 200));
  return makeSuccess({ words, characters, charactersNoSpaces, sentences, paragraphs, readingMinutes: words === 0 ? 0 : readingMinutes });
}

export function transformText(text = '', action = 'upper') {
  const str = String(text);
  if (action === 'upper') return str.toUpperCase();
  if (action === 'lower') return str.toLowerCase();
  if (action === 'title') {
    return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }
  if (action === 'trim') return str.replace(/\s+/g, ' ').trim();
  if (action === 'reverse') return Array.from(str).reverse().join('');
  if (action === 'slug') {
    return str.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
  }
  return str;
}
