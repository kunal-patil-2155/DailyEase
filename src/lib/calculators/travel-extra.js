import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

export function calculateMileage({ distanceKm, fuelLitres, fuelPrice = 0 }) {
  const d = parseNumberInput(distanceKm);
  if (!d.valid || d.value <= 0) return makeError(d.valid ? 'OUT_OF_RANGE' : d.code, 'distanceKm', 'Distance must be greater than 0 km.');
  const f = parseNumberInput(fuelLitres);
  if (!f.valid || f.value <= 0) return makeError(f.valid ? 'OUT_OF_RANGE' : f.code, 'fuelLitres', 'Fuel consumed must be greater than 0 L.');
  const p = fuelPrice === '' || fuelPrice === undefined ? { valid: true, value: 0 } : parseNumberInput(fuelPrice);
  if (!p.valid || p.value < 0) return makeError('OUT_OF_RANGE', 'fuelPrice', 'Fuel price must be 0 or greater.');

  const mileage = d.value / f.value;
  const totalCost = f.value * p.value;
  const costPerKm = totalCost / d.value;
  return makeSuccess({ distanceKm: d.value, fuelLitres: f.value, mileage, totalCost, costPerKm });
}

export function calculateTripBudget({ transportCost = 0, stayPerNight = 0, nights = 0, foodPerDay = 0, days = 1, miscCost = 0, passengers = 1 }) {
  const tr = parseNumberInput(transportCost);
  const sp = parseNumberInput(stayPerNight);
  const ni = parseNumberInput(nights);
  const fd = parseNumberInput(foodPerDay);
  const dy = parseNumberInput(days);
  const ms = parseNumberInput(miscCost);
  const px = parseNumberInput(passengers);

  if (!tr.valid || tr.value < 0) return makeError('OUT_OF_RANGE', 'transportCost', 'Transport cost must be >= 0.');
  if (!sp.valid || sp.value < 0) return makeError('OUT_OF_RANGE', 'stayPerNight', 'Stay cost must be >= 0.');
  if (!ni.valid || !Number.isInteger(ni.value) || ni.value < 0) return makeError('INVALID_INPUT', 'nights', 'Nights must be a whole number >= 0.');
  if (!fd.valid || fd.value < 0) return makeError('OUT_OF_RANGE', 'foodPerDay', 'Food cost must be >= 0.');
  if (!dy.valid || !Number.isInteger(dy.value) || dy.value < 1) return makeError('INVALID_INPUT', 'days', 'Days must be at least 1.');
  if (!ms.valid || ms.value < 0) return makeError('OUT_OF_RANGE', 'miscCost', 'Misc cost must be >= 0.');
  if (!px.valid || !Number.isInteger(px.value) || px.value < 1) return makeError('INVALID_INPUT', 'passengers', 'Passengers must be at least 1.');

  const stayTotal = sp.value * ni.value;
  const foodTotal = fd.value * dy.value;
  const totalBudget = tr.value + stayTotal + foodTotal + ms.value;
  const perPerson = totalBudget / px.value;
  return makeSuccess({ transportCost: tr.value, stayTotal, foodTotal, miscCost: ms.value, totalBudget, perPerson, passengers: px.value });
}

export function calculateExpenseSplit({ totalAmount, peopleCount, tipPercent = 0 }) {
  const amt = parseNumberInput(totalAmount);
  if (!amt.valid || amt.value <= 0) return makeError(amt.valid ? 'OUT_OF_RANGE' : amt.code, 'totalAmount', 'Total bill must be greater than 0.');
  const ppl = parseNumberInput(peopleCount);
  if (!ppl.valid || !Number.isInteger(ppl.value) || ppl.value < 1) return makeError('INVALID_INPUT', 'peopleCount', 'Number of people must be at least 1.');
  const tip = tipPercent === '' || tipPercent === undefined ? { valid: true, value: 0 } : parseNumberInput(tipPercent);
  if (!tip.valid || tip.value < 0 || tip.value > 100) return makeError('OUT_OF_RANGE', 'tipPercent', 'Tip % must be between 0% and 100%.');

  const tipAmount = (amt.value * tip.value) / 100;
  const grandTotal = amt.value + tipAmount;
  const perPerson = grandTotal / ppl.value;
  return makeSuccess({ totalAmount: amt.value, tipAmount, grandTotal, perPerson, peopleCount: ppl.value });
}
