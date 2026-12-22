import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateSip, calculateSimpleInterest, calculateCompoundInterest, calculateSalary } from '../../src/lib/calculators/finance-extra.js';
import { calculateMarksPercentage, calculateGrade, calculateExamCountdown } from '../../src/lib/calculators/student-extra.js';
import { calculateMileage, calculateTripBudget, calculateExpenseSplit } from '../../src/lib/calculators/travel-extra.js';
import { calculateElectricityCost, calculateApplianceConsumption, calculatePaintQuantity, calculateRoomArea, calculateAge } from '../../src/lib/calculators/home-extra.js';
import { calculateDateDifference, analyzeText, transformText } from '../../src/lib/calculators/create-extra.js';

test('Finance extra: SIP, SI, CI, Salary', () => {
  const sip = calculateSip({ monthlyInvestment: 5000, annualRate: 12, years: 10 });
  assert.equal(sip.ok, true);
  assert.equal(sip.data.investedAmount, 600000);
  assert.ok(sip.data.totalValue > 1100000);

  const si = calculateSimpleInterest({ principal: 100000, annualRate: 8, years: 3 });
  assert.equal(si.data.interest, 24000);
  assert.equal(si.data.totalAmount, 124000);

  const ci = calculateCompoundInterest({ principal: 100000, annualRate: 10, years: 2, frequency: 1 });
  assert.ok(Math.abs(ci.data.totalAmount - 121000) < 0.01);

  const sal = calculateSalary({ annualCtc: 1200000, basicPercent: 40, pfPercent: 12, professionalTax: 2400 });
  assert.equal(sal.ok, true);
  assert.equal(sal.data.employeePfAnnual, 57600);
  assert.equal(sal.data.annualInHand, 1140000);
});

test('Student extra: Marks %, Grade, Exam Countdown', () => {
  assert.equal(calculateMarksPercentage({ obtained: 425, total: 500 }).data.percentage, 85);
  assert.equal(calculateMarksPercentage({ obtained: 510, total: 500 }).ok, false);
  assert.equal(calculateGrade({ percentage: 92 }).data.letter, 'O / A+');
  const cd = calculateExamCountdown({ examName: 'Finals', examDate: '2026-12-30', now: new Date('2026-12-22T10:00:00') });
  assert.equal(cd.data.daysRemaining, 8);
});

test('Travel extra: Mileage, Trip Budget, Expense Split', () => {
  assert.equal(calculateMileage({ distanceKm: 450, fuelLitres: 25, fuelPrice: 100 }).data.mileage, 18);
  const tb = calculateTripBudget({ transportCost: 2000, stayPerNight: 1500, nights: 2, foodPerDay: 500, days: 3, miscCost: 500, passengers: 2 });
  assert.equal(tb.data.totalBudget, 7000);
  assert.equal(tb.data.perPerson, 3500);
  assert.equal(calculateExpenseSplit({ totalAmount: 2000, peopleCount: 4, tipPercent: 10 }).data.perPerson, 550);
});

test('Home extra: Electricity, Appliance, Paint, Room Area, Age', () => {
  assert.equal(calculateElectricityCost({ unitsKwh: 200, ratePerUnit: 7, fixedCharge: 100 }).data.totalBill, 1500);
  assert.equal(calculateApplianceConsumption({ watts: 1000, hoursPerDay: 5, days: 30, ratePerKwh: 8 }).data.totalKwh, 150);
  assert.equal(calculatePaintQuantity({ areaSqFt: 500, coats: 2, coverageSqFtPerLitre: 100 }).data.litresRequired, 10);
  assert.equal(calculateRoomArea({ length: 12, width: 10, unit: 'ft', wastePercent: 10 }).data.areaSqFt, 120);
  const age = calculateAge({ birthDate: '2000-01-01', targetDate: '2026-01-01' });
  assert.equal(age.data.years, 26);
});

test('Create extra: Date Difference, Word Counter, Text Utilities', () => {
  assert.equal(calculateDateDifference({ startDate: '2026-01-01', endDate: '2026-01-15' }).data.totalDays, 14);
  assert.equal(analyzeText('Hello world from DailyEase.').data.words, 4);
  assert.equal(transformText('Hello World!', 'slug'), 'hello-world');
});
