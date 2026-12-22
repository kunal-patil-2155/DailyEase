import test from 'node:test';
import assert from 'node:assert/strict';
import { saveHandoff, consumeHandoff } from '../../src/lib/utils/handoff.js';

function createMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('Handoff: saves and consumes valid transfer once', () => {
  const storage = createMockStorage();
  const ok = saveHandoff(
    {
      targetToolId: 'electricity-cost-estimator',
      sourceToolName: 'Appliance Consumption Calculator',
      values: { unitsKwh: 60 },
      summary: 'Transferred 60 kWh from Appliance Consumption Calculator',
    },
    storage,
    1000,
  );
  assert.equal(ok, true);

  const first = consumeHandoff('electricity-cost-estimator', storage, 2000);
  assert.equal(first?.values.unitsKwh, 60);

  const second = consumeHandoff('electricity-cost-estimator', storage, 2000);
  assert.equal(second, null);
});

test('Handoff: ignores wrong targetToolId and expired transfers', () => {
  const storage = createMockStorage();
  saveHandoff(
    {
      targetToolId: 'grade-calculator',
      sourceToolName: 'Marks Percentage Calculator',
      values: { percentage: 90 },
      summary: '90%',
    },
    storage,
    1000,
  );
  assert.equal(consumeHandoff('paint-quantity-calculator', storage, 2000), null);
  assert.equal(consumeHandoff('grade-calculator', storage, 1000 + 6 * 60 * 1000), null);
});

test('Handoff: handles corrupted or unavailable storage gracefully', () => {
  const storage = createMockStorage();
  storage.setItem('de_tool_handoff', '{bad-json');
  assert.equal(consumeHandoff('grade-calculator', storage, 1000), null);
  assert.equal(saveHandoff({ targetToolId: 'x', sourceToolName: 'y', values: { a: 1 }, summary: '' }, null), false);
});
