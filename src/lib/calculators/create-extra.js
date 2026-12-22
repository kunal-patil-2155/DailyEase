import { makeError, makeSuccess } from '../utils/validate.js';

export function calculateDateDifference({ startDate, endDate }) {
  if (!startDate || !endDate) return makeError('REQUIRED_FIELD', 'startDate', 'Select both start and end dates.');
  const s = new Date(`${startDate}T00:00:00`);
  const e = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return makeError('INVALID_INPUT', 'startDate', 'Enter valid dates.');

  const totalDays = Math.round(Math.abs(e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  return makeSuccess({ totalDays, weeks, remainingDays });
}

export function analyzeText(text = '') {
  const str = String(text);
  const trimmed = str.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = str.length;
  const charactersNoSpaces = str.replace(/\s/g, '').length;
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
