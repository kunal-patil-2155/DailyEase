/**
 * Local-only personalization helpers for DailyEase 2.2A:
 * - Recent Tools (`de_recent_tools`, max 5 distinct tools)
 * - Favorites (`de_favorites`)
 * Stores only tool metadata (slug, name, url, category, timestamp) — never calculator inputs.
 */

export const RECENT_KEY = 'de_recent_tools';
export const FAVORITES_KEY = 'de_favorites';
export const MAX_RECENT = 5;

function readList(key, storage) {
  const s = storage || (typeof window !== 'undefined' ? window.localStorage : null);
  if (!s) return [];
  try {
    const raw = s.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.slug === 'string' && typeof item.url === 'string') : [];
  } catch {
    return [];
  }
}

function writeList(key, list, storage) {
  const s = storage || (typeof window !== 'undefined' ? window.localStorage : null);
  if (!s) return false;
  try {
    s.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function getRecentTools(storage) {
  return readList(RECENT_KEY, storage);
}

export function recordRecentTool(tool, storage) {
  if (!tool || !tool.slug || !tool.url || !tool.url.startsWith('/tools/')) return getRecentTools(storage);
  const current = readList(RECENT_KEY, storage).filter((t) => t.slug !== tool.slug);
  const next = [
    {
      slug: tool.slug,
      name: String(tool.name || tool.slug),
      url: tool.url,
      category: String(tool.category || ''),
      timestamp: Date.now(),
    },
    ...current,
  ].slice(0, MAX_RECENT);
  writeList(RECENT_KEY, next, storage);
  return next;
}

export function clearRecentTools(storage) {
  const s = storage || (typeof window !== 'undefined' ? window.localStorage : null);
  if (!s) return;
  try {
    s.removeItem(RECENT_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getFavoriteTools(storage) {
  return readList(FAVORITES_KEY, storage);
}

export function isFavoriteTool(slug, storage) {
  return readList(FAVORITES_KEY, storage).some((t) => t.slug === slug);
}

export function toggleFavoriteTool(tool, storage) {
  if (!tool || !tool.slug || !tool.url || !tool.url.startsWith('/tools/')) {
    return { favorites: getFavoriteTools(storage), added: false };
  }
  const current = readList(FAVORITES_KEY, storage);
  const exists = current.some((t) => t.slug === tool.slug);
  const next = exists
    ? current.filter((t) => t.slug !== tool.slug)
    : [{ slug: tool.slug, name: String(tool.name || tool.slug), url: tool.url, category: String(tool.category || '') }, ...current];
  writeList(FAVORITES_KEY, next, storage);
  return { favorites: next, added: !exists };
}
