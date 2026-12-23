import assert from 'node:assert/strict';
import test from 'node:test';
import {
  recordRecentTool,
  getRecentTools,
  clearRecentTools,
  toggleFavoriteTool,
  getFavoriteTools,
  isFavoriteTool,
} from '../../src/lib/utils/personalization.js';

function createMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('Recent Tools tracks up to 5 distinct tools, deduplicates, and clears', () => {
  const storage = createMockStorage();
  for (let i = 1; i <= 6; i++) {
    recordRecentTool({ slug: `t${i}`, name: `Tool ${i}`, url: `/tools/t${i}/`, category: 'Cat' }, storage);
  }
  const list = getRecentTools(storage);
  assert.equal(list.length, 5);
  assert.equal(list[0].slug, 't6');
  assert.equal(list[4].slug, 't2');

  // Duplicate visit moves t3 to front
  recordRecentTool({ slug: 't3', name: 'Tool 3', url: '/tools/t3/', category: 'Cat' }, storage);
  assert.equal(getRecentTools(storage)[0].slug, 't3');
  assert.equal(getRecentTools(storage).length, 5);

  // Ignores non-tool routes
  recordRecentTool({ slug: 'privacy', name: 'Privacy', url: '/privacy-policy/' }, storage);
  assert.equal(getRecentTools(storage).length, 5);

  clearRecentTools(storage);
  assert.equal(getRecentTools(storage).length, 0);
});

test('Favorites toggles, prevents duplicates, and handles corrupted storage', () => {
  const storage = createMockStorage();
  const tool = { slug: 'emi', name: 'EMI', url: '/tools/emi-calculator/', category: 'Finance' };
  const addRes = toggleFavoriteTool(tool, storage);
  assert.equal(addRes.added, true);
  assert.equal(isFavoriteTool('emi', storage), true);

  const remRes = toggleFavoriteTool(tool, storage);
  assert.equal(remRes.added, false);
  assert.equal(getFavoriteTools(storage).length, 0);

  storage.setItem('de_favorites', '{corrupted-json');
  assert.deepEqual(getFavoriteTools(storage), []);
});
