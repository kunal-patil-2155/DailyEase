import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateEmi } from '../../src/lib/calculators/emi.js';
import { calculateGst } from '../../src/lib/calculators/gst.js';
import { calculatePercentage } from '../../src/lib/calculators/percentage.js';
import { calculateDiscount } from '../../src/lib/calculators/discount.js';
import { calculateAttendance } from '../../src/lib/calculators/attendance.js';
import { calculateCgpa } from '../../src/lib/calculators/cgpa.js';
import { calculateFuelCost } from '../../src/lib/calculators/fuel-cost.js';
import { convertUnit } from '../../src/lib/calculators/unit-converter.js';

function assertClose(actual, expected, tolerance = 0.01) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`
  );
}

// 1. EMI Calculator
test('EMI: standard reducing-balance loan', () => {
  const res = calculateEmi({ principal: 1000000, annualRate: 8.5, tenureValue: 20, tenureUnit: 'years' });
  assert.equal(res.ok, true);
  assert.equal(res.data.tenureMonths, 240);
  assertClose(res.data.monthlyEmi, 8678.23, 0.02);
  assertClose(res.data.totalPayment, res.data.monthlyEmi * 240, 0.01);
  assertClose(res.data.totalInterest, res.data.totalPayment - 1000000, 0.01);
});

test('EMI: zero interest rate', () => {
  const res = calculateEmi({ principal: 120000, annualRate: 0, tenureValue: 12, tenureUnit: 'months' });
  assert.equal(res.ok, true);
  assert.equal(res.data.monthlyEmi, 10000);
  assert.equal(res.data.totalInterest, 0);
  assert.equal(res.data.totalPayment, 120000);
});

test('EMI: invalid inputs rejected', () => {
  assert.equal(calculateEmi({ principal: 0, annualRate: 8, tenureValue: 12 }).ok, false);
  assert.equal(calculateEmi({ principal: 10000, annualRate: -1, tenureValue: 12 }).ok, false);
  assert.equal(calculateEmi({ principal: 10000, annualRate: 8, tenureValue: 0 }).ok, false);
  assert.equal(calculateEmi({ principal: 'abc', annualRate: 8, tenureValue: 12 }).ok, false);
});

// 2. GST Calculator
test('GST: exclusive intra-state (CGST + SGST)', () => {
  const res = calculateGst({ amount: 1000, gstRate: 18, mode: 'exclusive', supplyType: 'intra' });
  assert.equal(res.ok, true);
  assert.equal(res.data.netAmount, 1000);
  assert.equal(res.data.gstAmount, 180);
  assert.equal(res.data.cgst, 90);
  assert.equal(res.data.sgst, 90);
  assert.equal(res.data.igst, 0);
  assert.equal(res.data.totalAmount, 1180);
});

test('GST: inclusive inter-state (IGST)', () => {
  const res = calculateGst({ amount: 1180, gstRate: 18, mode: 'inclusive', supplyType: 'inter' });
  assert.equal(res.ok, true);
  assertClose(res.data.netAmount, 1000);
  assertClose(res.data.gstAmount, 180);
  assertClose(res.data.igst, 180);
  assert.equal(res.data.cgst, 0);
  assert.equal(res.data.sgst, 0);
});

test('GST: 0% rate and invalid input', () => {
  const zeroRes = calculateGst({ amount: 500, gstRate: 0, mode: 'exclusive', supplyType: 'intra' });
  assert.equal(zeroRes.ok, true);
  assert.equal(zeroRes.data.gstAmount, 0);
  assert.equal(calculateGst({ amount: -10, gstRate: 18 }).ok, false);
});

// 3. Percentage Calculator
test('Percentage: all 3 modes and division by zero', () => {
  assert.equal(calculatePercentage({ mode: 'of', x: 15, y: 200 }).data.result, 30);
  assert.equal(calculatePercentage({ mode: 'isWhatPercent', x: 50, y: 200 }).data.result, 25);
  const change = calculatePercentage({ mode: 'change', x: 200, y: 250 });
  assert.equal(change.data.result, 25);
  assert.equal(change.data.direction, 'increase');

  const divZero1 = calculatePercentage({ mode: 'isWhatPercent', x: 50, y: 0 });
  assert.equal(divZero1.ok, false);
  assert.equal(divZero1.error.code, 'DIVISION_BY_ZERO');

  const divZero2 = calculatePercentage({ mode: 'change', x: 0, y: 100 });
  assert.equal(divZero2.ok, false);
  assert.equal(divZero2.error.code, 'DIVISION_BY_ZERO');
});

// 4. Discount Calculator
test('Discount: byPercent and byFinalPrice modes', () => {
  const m1 = calculateDiscount({ mode: 'byPercent', originalPrice: 2000, discountPercent: 25 });
  assert.equal(m1.ok, true);
  assert.equal(m1.data.discountAmount, 500);
  assert.equal(m1.data.finalPrice, 1500);

  const m2 = calculateDiscount({ mode: 'byFinalPrice', originalPrice: 2000, finalPrice: 1500 });
  assert.equal(m2.ok, true);
  assert.equal(m2.data.discountAmount, 500);
  assert.equal(m2.data.discountPercent, 25);

  // Zero and 100% discount
  assert.equal(calculateDiscount({ mode: 'byPercent', originalPrice: 1000, discountPercent: 0 }).data.finalPrice, 1000);
  assert.equal(calculateDiscount({ mode: 'byPercent', originalPrice: 1000, discountPercent: 100 }).data.finalPrice, 0);

  // Final > Original rejected
  assert.equal(calculateDiscount({ mode: 'byFinalPrice', originalPrice: 1000, finalPrice: 1200 }).ok, false);
});

// 5. Attendance Calculator
test('Attendance: shortage and safe cases', () => {
  const shortage = calculateAttendance({ attended: 30, total: 45, targetPercent: 75 });
  assert.equal(shortage.ok, true);
  assertClose(shortage.data.currentPercent, 66.67, 0.01);
  assert.equal(shortage.data.status, 'shortage');
  assert.equal(shortage.data.classesNeeded, 15);

  const safe = calculateAttendance({ attended: 40, total: 45, targetPercent: 75 });
  assert.equal(safe.ok, true);
  assert.equal(safe.data.status, 'safe');
  assert.equal(safe.data.classesCanMiss, 8);

  // Attended > total rejected
  assert.equal(calculateAttendance({ attended: 50, total: 45, targetPercent: 75 }).ok, false);
});

// 6. CGPA Calculator
test('CGPA: credit-weighted calculation and validation', () => {
  const res = calculateCgpa({
    subjects: [
      { gradePoint: 9, credit: 4 },
      { gradePoint: 8, credit: 3 },
    ],
    maxScale: 10,
  });
  assert.equal(res.ok, true);
  assertClose(res.data.cgpa, 8.57, 0.01);
  assert.equal(res.data.totalCredits, 7);

  // Zero credit rejected
  assert.equal(calculateCgpa({ subjects: [{ gradePoint: 9, credit: 0 }] }).ok, false);
  // Grade exceeding scale rejected
  assert.equal(calculateCgpa({ subjects: [{ gradePoint: 11, credit: 4 }], maxScale: 10 }).ok, false);
});

// 7. Fuel Cost Calculator
test('Fuel Cost: one-way and return trip', () => {
  const oneWay = calculateFuelCost({
    distanceKm: 300,
    mileageKmPerLitre: 15,
    fuelPricePerLitre: 100,
    passengers: 4,
    isReturnTrip: false,
  });
  assert.equal(oneWay.ok, true);
  assert.equal(oneWay.data.fuelRequiredLitres, 20);
  assert.equal(oneWay.data.totalCost, 2000);
  assert.equal(oneWay.data.costPerPerson, 500);
  assertClose(oneWay.data.costPerKm, 6.67, 0.01);

  const roundTrip = calculateFuelCost({
    distanceKm: 300,
    mileageKmPerLitre: 15,
    fuelPricePerLitre: 100,
    passengers: 2,
    isReturnTrip: true,
  });
  assert.equal(roundTrip.data.effectiveDistanceKm, 600);
  assert.equal(roundTrip.data.totalCost, 4000);
  assert.equal(roundTrip.data.costPerPerson, 2000);

  // Fractional passengers or zero mileage rejected
  assert.equal(calculateFuelCost({ distanceKm: 100, mileageKmPerLitre: 0, fuelPricePerLitre: 100 }).ok, false);
  assert.equal(calculateFuelCost({ distanceKm: 100, mileageKmPerLitre: 15, fuelPricePerLitre: 100, passengers: 1.5 }).ok, false);
});

// 8. Unit Converter
test('Unit Converter: length, temperature, and invalid cross-category', () => {
  const len = convertUnit({ category: 'length', fromUnit: 'km', toUnit: 'm', value: 2.5 });
  assert.equal(len.ok, true);
  assert.equal(len.data.result, 2500);

  const cToF = convertUnit({ category: 'temperature', fromUnit: 'C', toUnit: 'F', value: 100 });
  assert.equal(cToF.ok, true);
  assert.equal(cToF.data.result, 212);

  const fToC = convertUnit({ category: 'temperature', fromUnit: 'F', toUnit: 'C', value: -40 });
  assert.equal(fToC.ok, true);
  assertClose(fToC.data.result, -40, 1e-6);

  const cToK = convertUnit({ category: 'temperature', fromUnit: 'C', toUnit: 'K', value: 0 });
  assert.equal(cToK.ok, true);
  assert.equal(cToK.data.result, 273.15);

  // Below 0 K rejected
  assert.equal(convertUnit({ category: 'temperature', fromUnit: 'K', toUnit: 'C', value: -1 }).ok, false);
  // Mismatched unit rejected
  assert.equal(convertUnit({ category: 'length', fromUnit: 'km', toUnit: 'kg', value: 1 }).ok, false);
});

test('Unit Converter: weight, area, volume, and speed', () => {
  const weight = convertUnit({ category: 'weight', fromUnit: 'lb', toUnit: 'kg', value: 10 });
  assert.equal(weight.ok, true);
  assertClose(weight.data.result, 4.535924, 1e-5);

  const area = convertUnit({ category: 'area', fromUnit: 'acre', toUnit: 'sq_m', value: 1 });
  assert.equal(area.ok, true);
  assertClose(area.data.result, 4046.8564, 1e-3);

  const volume = convertUnit({ category: 'volume', fromUnit: 'gal', toUnit: 'l', value: 1 });
  assert.equal(volume.ok, true);
  assertClose(volume.data.result, 3.785412, 1e-5);

  const speed = convertUnit({ category: 'speed', fromUnit: 'kmph', toUnit: 'mps', value: 36 });
  assert.equal(speed.ok, true);
  assertClose(speed.data.result, 10, 1e-6);
});
