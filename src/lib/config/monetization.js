/**
 * Centralized Monetization Configuration
 * All monetization features default to disabled (false) and fail safely
 * when environment variables are missing or invalid.
 */

export const AD_PLACEMENTS = Object.freeze({
  HOME_BETWEEN: 'home-between',
  CATEGORY_BETWEEN: 'category-between',
  TOOL_BELOW: 'tool-below',
  GUIDE_INLINE: 'guide-inline',
});

export const AFFILIATE_SECTIONS = Object.freeze({
  CATEGORY_RESOURCES: 'category-resources',
  TOOL_RESOURCES: 'tool-resources',
  GUIDE_RESOURCES: 'guide-resources',
});

const EXCLUDED_PATH_PREFIXES = [
  '/privacy-policy',
  '/terms',
  '/affiliate-disclosure',
  '/contact',
  '/404',
];

function parseBoolEnv(val) {
  return typeof val === 'string' && val.trim().toLowerCase() === 'true';
}

function parseDisabledSet(val) {
  if (typeof val !== 'string' || !val.trim()) return new Set();
  return new Set(
    val
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

/**
 * Read current monetization configuration safely.
 * @param {Record<string, unknown>} [env]
 */
export function getMonetizationConfig(env = import.meta.env) {
  const safeEnv = env && typeof env === 'object' ? env : {};
  const adsEnabled = parseBoolEnv(safeEnv.PUBLIC_ENABLE_ADS);
  const affiliatesEnabled = parseBoolEnv(safeEnv.PUBLIC_ENABLE_AFFILIATES);
  const disabledPlacements = parseDisabledSet(safeEnv.PUBLIC_DISABLED_AD_PLACEMENTS);
  const disabledAffiliateSections = parseDisabledSet(safeEnv.PUBLIC_DISABLED_AFFILIATE_SECTIONS);

  return {
    adsEnabled,
    affiliatesEnabled,
    disabledPlacements,
    disabledAffiliateSections,
    isDev: Boolean(safeEnv.DEV),
  };
}

/**
 * Check if a specific ad placement is permitted to render on the given pathname.
 * @param {string} placement
 * @param {string} [pathname='/']
 * @param {Record<string, unknown>} [env]
 * @returns {boolean}
 */
export function isAdPlacementEnabled(placement, pathname = '/', env = import.meta.env) {
  const cfg = getMonetizationConfig(env);
  if (!cfg.adsEnabled) return false;
  if (!Object.values(AD_PLACEMENTS).includes(placement)) return false;
  if (cfg.disabledPlacements.has(placement)) return false;

  const cleanPath = String(pathname || '/').toLowerCase();
  if (EXCLUDED_PATH_PREFIXES.some((prefix) => cleanPath.startsWith(prefix))) {
    return false;
  }
  return true;
}

/**
 * Check if an affiliate section is permitted to render.
 * @param {string} section
 * @param {string} [pathname='/']
 * @param {Record<string, unknown>} [env]
 * @returns {boolean}
 */
export function isAffiliateSectionEnabled(section, pathname = '/', env = import.meta.env) {
  const cfg = getMonetizationConfig(env);
  if (!cfg.affiliatesEnabled) return false;
  if (!Object.values(AFFILIATE_SECTIONS).includes(section)) return false;
  if (cfg.disabledAffiliateSections.has(section)) return false;

  const cleanPath = String(pathname || '/').toLowerCase();
  if (EXCLUDED_PATH_PREFIXES.some((prefix) => cleanPath.startsWith(prefix))) {
    return false;
  }
  return true;
}
