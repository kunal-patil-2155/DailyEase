/**
 * Safe localStorage wrapper with namespaced keys and graceful error handling.
 */
const PREFIX = 'de_';

/**
 * Read a JSON value from localStorage safely.
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @returns {T}
 */
export function safeGet(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Write a JSON value to localStorage safely.
 * @param {string} key
 * @param {unknown} value
 * @returns {boolean}
 */
export function safeSet(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
