import { getCategoryById } from './categories.js';

/**
 * Centralized Affiliate Product Registry
 * No products, merchants, prices, or affiliate URLs are fabricated or activated in Phase 4.
 *
 * @typedef {Object} AffiliateItem
 * @property {string} id - Unique identifier
 * @property {string} productName - Display name of the product/service
 * @property {string} description - Concise factual summary
 * @property {string} [imageUrl] - Optional local or verified image URL
 * @property {string} merchantName - Merchant / provider name
 * @property {string} destinationUrl - Genuine canonical merchant/product URL (https://...)
 * @property {string} affiliateUrl - Tracked affiliate URL (https://...)
 * @property {string} categoryId - Foreign key to Category.id
 * @property {string} disclosureText - Explicit sponsorship/affiliate label
 * @property {boolean} active - Must be false until verified and approved
 */

/** @type {AffiliateItem[]} */
export const AFFILIATES = [];

function isSafeHttpUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validate affiliate registry integrity.
 * @param {AffiliateItem[]} [items=AFFILIATES]
 */
export function validateAffiliateRegistry(items = AFFILIATES) {
  const ids = new Set();
  for (const item of items) {
    if (!item.id || ids.has(item.id)) {
      throw new Error(`Invalid or duplicate affiliate ID: "${item.id}"`);
    }
    ids.add(item.id);

    if (!getCategoryById(item.categoryId)) {
      throw new Error(`Affiliate "${item.id}" references unknown category "${item.categoryId}"`);
    }

    if (item.active) {
      if (!isSafeHttpUrl(item.destinationUrl) || !isSafeHttpUrl(item.affiliateUrl)) {
        throw new Error(`Active affiliate "${item.id}" must have valid https:// URLs.`);
      }
      if (!item.productName || !item.merchantName || !item.disclosureText) {
        throw new Error(`Active affiliate "${item.id}" is missing required display/disclosure metadata.`);
      }
    }
  }
}

validateAffiliateRegistry();

/**
 * Return active, valid affiliate items for a category.
 * @param {string} categoryId
 * @returns {AffiliateItem[]}
 */
export function getActiveAffiliatesByCategory(categoryId) {
  return AFFILIATES.filter((item) => item.active === true && item.categoryId === categoryId);
}
