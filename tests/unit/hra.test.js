import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateHraExemption } from '../../src/lib/calculators/hra.js';

test('HRA: each of the three limits can independently determine the exemption', () => {
  // Limit 1 lowest (Actual HRA = 1,00,000)
  const r1 = calculateHraExemption({ basicSalary: 600000, hraReceived: 100000, rentPaid: 300000, isMetro: true, regime: 'old' });
  assert.equal(r1.exemptHra, 100000);
  assert.equal(r1.taxableHra, 0);

  // Limit 2 lowest (Rent 1,20,000 - 10% of 6,00,000 = 60,000)
  const r2 = calculateHraExemption({ basicSalary: 600000, hraReceived: 240000, rentPaid: 120000, isMetro: true, regime: 'old' });
  assert.equal(r2.exemptHra, 60000);
  assert.equal(r2.taxableHra, 180000);

  // Limit 3 lowest (Non-metro 40% of 5,00,000 = 2,00,000)
  const r3 = calculateHraExemption({ basicSalary: 500000, hraReceived: 250000, rentPaid: 300000, isMetro: false, regime: 'old' });
  assert.equal(r3.exemptHra, 200000);
  assert.equal(r3.taxableHra, 50000);
});

test('HRA: New Regime gives ₹0 exemption, monthly/annual consistency, and zero rent', () => {
  const newReg = calculateHraExemption({ basicSalary: 600000, hraReceived: 240000, rentPaid: 300000, regime: 'new' });
  assert.equal(newReg.exemptHra, 0);
  assert.equal(newReg.taxableHra, 240000);

  const monthly = calculateHraExemption({ period: 'monthly', basicSalary: 50000, da: 5000, hraReceived: 20000, rentPaid: 25000, isMetro: true });
  const annual = calculateHraExemption({ period: 'annual', basicSalary: 600000, da: 60000, hraReceived: 240000, rentPaid: 300000, isMetro: true });
  assert.equal(monthly.exemptHra, annual.exemptHra);

  const zeroRent = calculateHraExemption({ basicSalary: 600000, hraReceived: 240000, rentPaid: 0 });
  assert.equal(zeroRent.exemptHra, 0);
});

test('HRA: rejects negative inputs', () => {
  const bad = calculateHraExemption({ basicSalary: -100 });
  assert.equal(bad.ok, false);
});
