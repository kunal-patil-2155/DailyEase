import test from 'node:test';
import assert from 'node:assert/strict';

import {
  AD_PLACEMENTS,
  AFFILIATE_SECTIONS,
  getMonetizationConfig,
  isAdPlacementEnabled,
  isAffiliateSectionEnabled,
} from '../../src/lib/config/monetization.js';
import { AFFILIATES, validateAffiliateRegistry } from '../../src/data/affiliates.js';

test('Monetization config defaults to disabled when env is empty or invalid', () => {
  const empty = getMonetizationConfig({});
  assert.equal(empty.adsEnabled, false);
  assert.equal(empty.affiliatesEnabled, false);

  const invalid = getMonetizationConfig({
    PUBLIC_ENABLE_ADS: 'yes',
    PUBLIC_ENABLE_AFFILIATES: '1',
  });
  assert.equal(invalid.adsEnabled, false);
  assert.equal(invalid.affiliatesEnabled, false);

  assert.equal(isAdPlacementEnabled(AD_PLACEMENTS.TOOL_BELOW, '/tools/emi-calculator/', {}), false);
  assert.equal(isAffiliateSectionEnabled(AFFILIATE_SECTIONS.TOOL_RESOURCES, '/tools/emi-calculator/', {}), false);
});

test('Monetization exclusions block legal, contact, and 404 pages even when enabled', () => {
  const enabledEnv = { PUBLIC_ENABLE_ADS: 'true', PUBLIC_ENABLE_AFFILIATES: 'true' };

  assert.equal(isAdPlacementEnabled(AD_PLACEMENTS.TOOL_BELOW, '/tools/emi-calculator/', enabledEnv), true);
  assert.equal(isAdPlacementEnabled(AD_PLACEMENTS.TOOL_BELOW, '/privacy-policy/', enabledEnv), false);
  assert.equal(isAdPlacementEnabled(AD_PLACEMENTS.TOOL_BELOW, '/terms/', enabledEnv), false);
  assert.equal(isAdPlacementEnabled(AD_PLACEMENTS.TOOL_BELOW, '/affiliate-disclosure/', enabledEnv), false);
  assert.equal(isAdPlacementEnabled(AD_PLACEMENTS.TOOL_BELOW, '/contact/', enabledEnv), false);
  assert.equal(isAdPlacementEnabled(AD_PLACEMENTS.TOOL_BELOW, '/404', enabledEnv), false);

  const placementDisabled = {
    ...enabledEnv,
    PUBLIC_DISABLED_AD_PLACEMENTS: 'home-between',
  };
  assert.equal(isAdPlacementEnabled(AD_PLACEMENTS.HOME_BETWEEN, '/', placementDisabled), false);
});

test('Affiliate registry starts empty and rejects invalid active entries', () => {
  assert.equal(AFFILIATES.length, 0);
  assert.doesNotThrow(() => validateAffiliateRegistry(AFFILIATES));

  assert.throws(() =>
    validateAffiliateRegistry([
      {
        id: 'bad-1',
        productName: 'Test',
        merchantName: 'Merchant',
        categoryId: 'money-finance',
        destinationUrl: 'http://insecure.example.com',
        affiliateUrl: 'https://example.com',
        disclosureText: 'Affiliate',
        active: true,
      },
    ])
  );
});
