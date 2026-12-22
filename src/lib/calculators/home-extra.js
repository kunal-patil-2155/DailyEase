import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

export function calculateElectricityCost({ unitsKwh, ratePerUnit, fixedCharge = 0 }) {
  const u = parseNumberInput(unitsKwh);
  if (!u.valid || u.value < 0) return makeError(u.valid ? 'OUT_OF_RANGE' : u.code, 'unitsKwh', 'Units (kWh) must be 0 or greater.');
  const r = parseNumberInput(ratePerUnit);
  if (!r.valid || r.value < 0) return makeError(r.valid ? 'OUT_OF_RANGE' : r.code, 'ratePerUnit', 'Rate per unit must be 0 or greater.');
  const f = fixedCharge === '' || fixedCharge === undefined ? { valid: true, value: 0 } : parseNumberInput(fixedCharge);
  if (!f.valid || f.value < 0) return makeError('OUT_OF_RANGE', 'fixedCharge', 'Fixed charge must be 0 or greater.');

  const energyCharge = u.value * r.value;
  const totalBill = energyCharge + f.value;
  return makeSuccess({ unitsKwh: u.value, energyCharge, fixedCharge: f.value, totalBill });
}

export function calculateApplianceConsumption({ watts, hoursPerDay, days = 30, ratePerKwh = 7 }) {
  const w = parseNumberInput(watts);
  if (!w.valid || w.value <= 0) return makeError(w.valid ? 'OUT_OF_RANGE' : w.code, 'watts', 'Power (Watts) must be greater than 0.');
  const h = parseNumberInput(hoursPerDay);
  if (!h.valid || h.value <= 0 || h.value > 24) return makeError(h.valid ? 'OUT_OF_RANGE' : h.code, 'hoursPerDay', 'Hours per day must be between 0 and 24.');
  const d = parseNumberInput(days);
  if (!d.valid || !Number.isInteger(d.value) || d.value < 1 || d.value > 366) return makeError('OUT_OF_RANGE', 'days', 'Days must be between 1 and 366.');
  const r = parseNumberInput(ratePerKwh);
  if (!r.valid || r.value < 0) return makeError('OUT_OF_RANGE', 'ratePerKwh', 'Rate per kWh must be 0 or greater.');

  const dailyKwh = (w.value * h.value) / 1000;
  const totalKwh = dailyKwh * d.value;
  const totalCost = totalKwh * r.value;
  return makeSuccess({ dailyKwh, totalKwh, totalCost, days: d.value });
}

export function calculatePaintQuantity({ areaSqFt, coats = 2, coverageSqFtPerLitre = 100 }) {
  const a = parseNumberInput(areaSqFt);
  if (!a.valid || a.value <= 0) return makeError(a.valid ? 'OUT_OF_RANGE' : a.code, 'areaSqFt', 'Wall area must be greater than 0 sq ft.');
  const c = parseNumberInput(coats);
  if (!c.valid || !Number.isInteger(c.value) || c.value < 1 || c.value > 10) return makeError('OUT_OF_RANGE', 'coats', 'Coats must be a whole number between 1 and 10.');
  const cov = parseNumberInput(coverageSqFtPerLitre);
  if (!cov.valid || cov.value <= 0) return makeError(cov.valid ? 'OUT_OF_RANGE' : cov.code, 'coverageSqFtPerLitre', 'Coverage must be greater than 0 sq ft/L.');

  const totalArea = a.value * c.value;
  const litresRequired = totalArea / cov.value;
  return makeSuccess({ totalArea, litresRequired, coats: c.value });
}

export function calculateRoomArea({ length, width, unit = 'ft', wastePercent = 0 }) {
  const l = parseNumberInput(length);
  if (!l.valid || l.value <= 0) return makeError(l.valid ? 'OUT_OF_RANGE' : l.code, 'length', 'Length must be greater than 0.');
  const w = parseNumberInput(width);
  if (!w.valid || w.value <= 0) return makeError(w.valid ? 'OUT_OF_RANGE' : w.code, 'width', 'Width must be greater than 0.');
  const wp = wastePercent === '' || wastePercent === undefined ? { valid: true, value: 0 } : parseNumberInput(wastePercent);
  if (!wp.valid || wp.value < 0 || wp.value > 100) return makeError('OUT_OF_RANGE', 'wastePercent', 'Waste % must be between 0% and 100%.');

  const areaRaw = l.value * w.value;
  const areaSqM = unit === 'm' ? areaRaw : areaRaw * 0.09290304;
  const areaSqFt = unit === 'ft' ? areaRaw : areaRaw / 0.09290304;
  const withWasteSqFt = areaSqFt * (1 + wp.value / 100);
  return makeSuccess({ areaSqFt, areaSqM, withWasteSqFt, unit });
}

export function calculateAge({ birthDate, targetDate }) {
  if (!birthDate) return makeError('REQUIRED_FIELD', 'birthDate', 'Select your date of birth.');
  const b = new Date(`${birthDate}T00:00:00`);
  const t = targetDate ? new Date(`${targetDate}T00:00:00`) : new Date();
  if (Number.isNaN(b.getTime()) || Number.isNaN(t.getTime())) return makeError('INVALID_INPUT', 'birthDate', 'Enter valid dates.');
  if (b > t) return makeError('OUT_OF_RANGE', 'birthDate', 'Birth date cannot be in the future.');

  let years = t.getFullYear() - b.getFullYear();
  let months = t.getMonth() - b.getMonth();
  let days = t.getDate() - b.getDate();

  if (days < 0) {
    const prevMonth = new Date(t.getFullYear(), t.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }
  const totalDays = Math.floor((t.getTime() - b.getTime()) / (1000 * 60 * 60 * 24));
  return makeSuccess({ years, months, days, totalDays });
}
