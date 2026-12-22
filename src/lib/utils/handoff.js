const HANDOFF_KEY = 'de_tool_handoff';
const DEFAULT_TTL_MS = 5 * 60 * 1000;

/**
 * Save a short-lived same-tab handoff payload in sessionStorage.
 * @param {{ targetToolId: string, sourceToolName: string, values: Record<string, number>, summary: string }} payload
 * @param {Storage} [storage]
 * @param {number} [now]
 * @returns {boolean}
 */
export function saveHandoff(payload, storage = globalThis.sessionStorage, now = Date.now()) {
  if (!storage || !payload || !payload.targetToolId || !payload.values) return false;
  try {
    const cleanValues = {};
    for (const [k, v] of Object.entries(payload.values)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        cleanValues[k] = v;
      }
    }
    if (Object.keys(cleanValues).length === 0) return false;
    storage.setItem(
      HANDOFF_KEY,
      JSON.stringify({
        targetToolId: payload.targetToolId,
        sourceToolName: String(payload.sourceToolName || ''),
        summary: String(payload.summary || ''),
        values: cleanValues,
        expiresAt: now + DEFAULT_TTL_MS,
      }),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Consume and validate a handoff payload for a specific target tool.
 * Removes the stored entry on read to prevent stale or duplicate transfers.
 * @param {string} targetToolId
 * @param {Storage} [storage]
 * @param {number} [now]
 * @returns {{ sourceToolName: string, summary: string, values: Record<string, number> } | null}
 */
export function consumeHandoff(targetToolId, storage = globalThis.sessionStorage, now = Date.now()) {
  if (!storage || !targetToolId) return null;
  try {
    const raw = storage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.targetToolId !== targetToolId) return null;
    storage.removeItem(HANDOFF_KEY);
    if (typeof parsed.expiresAt !== 'number' || parsed.expiresAt < now) return null;
    if (!parsed.values || typeof parsed.values !== 'object') return null;
    const cleanValues = {};
    for (const [k, v] of Object.entries(parsed.values)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        cleanValues[k] = v;
      }
    }
    if (Object.keys(cleanValues).length === 0) return null;
    return {
      sourceToolName: String(parsed.sourceToolName || ''),
      summary: String(parsed.summary || ''),
      values: cleanValues,
    };
  } catch {
    return null;
  }
}
