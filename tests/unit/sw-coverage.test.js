import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES } from '../../src/data/categories.js';
import { TOOLS } from '../../src/data/tools.js';

test('Service Worker: cache version is dailyease-v4 and precaches every registered category and tool', () => {
  const sw = fs.readFileSync('public/sw.js', 'utf8');
  assert.match(sw, /const CACHE_NAME = 'dailyease-v4';/);

  const blockMatch = sw.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
  assert.ok(blockMatch, 'PRECACHE_URLS array must exist in public/sw.js');

  const precached = new Set(
    [...blockMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
  );

  for (const core of ['/', '/tools/', '/offline.html', '/manifest.webmanifest', '/favicon.svg']) {
    assert.ok(precached.has(core), `Missing core asset/route in PRECACHE_URLS: ${core}`);
  }
  for (const cat of CATEGORIES) {
    const route = `/category/${cat.id}/`;
    assert.ok(precached.has(route), `Missing category route in PRECACHE_URLS: ${route}`);
  }
  for (const tool of TOOLS) {
    const route = `/tools/${tool.id}/`;
    assert.ok(precached.has(route), `Missing tool route in PRECACHE_URLS: ${route}`);
  }

  // Ensure no obsolete/invented /tools/ or /category/ slugs
  const validCatRoutes = new Set(CATEGORIES.map((c) => `/category/${c.id}/`));
  const validToolRoutes = new Set(TOOLS.map((t) => `/tools/${t.id}/`));
  for (const url of precached) {
    if (url.startsWith('/category/')) {
      assert.ok(validCatRoutes.has(url), `Unknown category route in PRECACHE_URLS: ${url}`);
    } else if (url.startsWith('/tools/') && url !== '/tools/') {
      assert.ok(validToolRoutes.has(url), `Unknown tool route in PRECACHE_URLS: ${url}`);
    }
  }
});
