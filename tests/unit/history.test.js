import test from 'node:test';
import assert from 'node:assert/strict';
import { getHistory, addHistoryEntry, deleteHistoryEntry, clearHistory } from '../../src/lib/utils/history.js';

test('History: degrades gracefully when window/localStorage is unavailable', () => {
  assert.deepEqual(getHistory(), []);
  addHistoryEntry({ toolId: 'emi-calculator', toolName: 'EMI', inputSummary: '1L', resultSummary: '₹1,000', urlQuery: 'p=1' });
  assert.deepEqual(getHistory(), []);
  assert.deepEqual(deleteHistoryEntry('nonexistent'), []);
  assert.deepEqual(clearHistory(), []);
});

test('History: stores, caps at 50, deletes individually, and clears all with mocked localStorage', () => {
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    },
    dispatchEvent: () => {},
  };
  globalThis.CustomEvent = class CustomEvent {
    constructor(type) { this.type = type; }
  };

  try {
    for (let i = 1; i <= 55; i++) {
      addHistoryEntry({
        toolId: 'percentage-calculator',
        toolName: 'Percentage Calculator',
        inputSummary: `case ${i}`,
        resultSummary: `${i}`,
        urlQuery: `m=of&x=${i}&y=100`,
      });
    }
    const list = getHistory();
    assert.equal(list.length, 50);
    assert.equal(list[0].resultSummary, '55');

    const firstId = list[0].id;
    deleteHistoryEntry(firstId);
    assert.equal(getHistory().length, 49);

    clearHistory();
    assert.equal(getHistory().length, 0);
  } finally {
    delete globalThis.window;
    delete globalThis.CustomEvent;
  }
});
