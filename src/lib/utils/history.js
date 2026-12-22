import { safeGet, safeSet } from './storage.js';

const HISTORY_KEY = 'calc_history';
const MAX_HISTORY = 50;

/**
 * Read local calculation history safely.
 * @returns {Array<{ id: string, toolId: string, toolName: string, timestamp: string, inputSummary: string, resultSummary: string, urlQuery: string }>}
 */
export function getHistory() {
  const list = safeGet(HISTORY_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.toolId === 'string' &&
      typeof item.resultSummary === 'string'
  );
}

/**
 * Add a calculation to local history (capped at 50 entries).
 * @param {{ toolId: string, toolName: string, inputSummary: string, resultSummary: string, urlQuery: string }} entry
 */
export function addHistoryEntry(entry) {
  if (!entry || !entry.toolId || !entry.resultSummary) return getHistory();
  const current = getHistory();
  const top = current[0];
  if (top && top.toolId === entry.toolId && top.urlQuery === entry.urlQuery) {
    return current;
  }
  const nowMs = Date.now();
  const isRapidUpdate =
    top &&
    top.toolId === entry.toolId &&
    nowMs - new Date(top.timestamp).getTime() < 3000;

  const newItem = {
    id: `${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    toolId: entry.toolId,
    toolName: entry.toolName || entry.toolId,
    timestamp: new Date(nowMs).toISOString(),
    inputSummary: entry.inputSummary || '',
    resultSummary: entry.resultSummary,
    urlQuery: entry.urlQuery || '',
  };

  const next = (isRapidUpdate ? [newItem, ...current.slice(1)] : [newItem, ...current]).slice(0, MAX_HISTORY);

  safeSet(HISTORY_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('de:history-updated'));
  }
  return next;
}

/**
 * Delete a single history entry by ID.
 * @param {string} id
 */
export function deleteHistoryEntry(id) {
  const next = getHistory().filter((item) => item.id !== id);
  safeSet(HISTORY_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('de:history-updated'));
  }
  return next;
}

/**
 * Clear all local calculation history.
 */
export function clearHistory() {
  safeSet(HISTORY_KEY, []);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('de:history-updated'));
  }
  return [];
}
