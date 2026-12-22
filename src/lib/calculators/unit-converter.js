import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

/**
 * Centralized unit conversion configuration.
 * Linear categories store conversion factor to a common base unit.
 */
export const UNIT_CATEGORIES = {
  length: {
    label: 'Length',
    units: {
      mm: { label: 'Millimetre (mm)', factor: 0.001 },
      cm: { label: 'Centimetre (cm)', factor: 0.01 },
      m: { label: 'Metre (m)', factor: 1 },
      km: { label: 'Kilometre (km)', factor: 1000 },
      in: { label: 'Inch (in)', factor: 0.0254 },
      ft: { label: 'Foot (ft)', factor: 0.3048 },
      yd: { label: 'Yard (yd)', factor: 0.9144 },
      mi: { label: 'Mile (mi)', factor: 1609.344 },
    },
  },
  weight: {
    label: 'Weight / Mass',
    units: {
      mg: { label: 'Milligram (mg)', factor: 0.000001 },
      g: { label: 'Gram (g)', factor: 0.001 },
      kg: { label: 'Kilogram (kg)', factor: 1 },
      t: { label: 'Metric Ton (t)', factor: 1000 },
      oz: { label: 'Ounce (oz)', factor: 0.028349523125 },
      lb: { label: 'Pound (lb)', factor: 0.45359237 },
    },
  },
  temperature: {
    label: 'Temperature',
    units: {
      C: { label: 'Celsius (°C)' },
      F: { label: 'Fahrenheit (°F)' },
      K: { label: 'Kelvin (K)' },
    },
  },
  area: {
    label: 'Area',
    units: {
      sq_m: { label: 'Square Metre (m²)', factor: 1 },
      sq_km: { label: 'Square Kilometre (km²)', factor: 1000000 },
      sq_ft: { label: 'Square Foot (sq ft)', factor: 0.09290304 },
      sq_yd: { label: 'Square Yard (sq yd)', factor: 0.83612736 },
      acre: { label: 'Acre', factor: 4046.8564224 },
      hectare: { label: 'Hectare', factor: 10000 },
    },
  },
  volume: {
    label: 'Volume',
    units: {
      ml: { label: 'Millilitre (mL)', factor: 0.001 },
      l: { label: 'Litre (L)', factor: 1 },
      cu_m: { label: 'Cubic Metre (m³)', factor: 1000 },
      fl_oz: { label: 'US Fluid Ounce (fl oz)', factor: 0.0295735295625 },
      gal: { label: 'US Gallon (gal)', factor: 3.785411784 },
    },
  },
  speed: {
    label: 'Speed',
    units: {
      mps: { label: 'Metres / second (m/s)', factor: 1 },
      kmph: { label: 'Kilometres / hour (km/h)', factor: 1 / 3.6 },
      mph: { label: 'Miles / hour (mph)', factor: 0.44704 },
    },
  },
  data: {
    label: 'Data Storage',
    units: {
      bit: { label: 'Bit (b)', factor: 0.125 },
      byte: { label: 'Byte (B)', factor: 1 },
      KB: { label: 'Kilobyte (KB, 1000 B)', factor: 1e3 },
      MB: { label: 'Megabyte (MB, 1000² B)', factor: 1e6 },
      GB: { label: 'Gigabyte (GB, 1000³ B)', factor: 1e9 },
      TB: { label: 'Terabyte (TB, 1000⁴ B)', factor: 1e12 },
      KiB: { label: 'Kibibyte (KiB, 1024 B)', factor: 1024 },
      MiB: { label: 'Mebibyte (MiB, 1024² B)', factor: 1024 ** 2 },
      GiB: { label: 'Gibibyte (GiB, 1024³ B)', factor: 1024 ** 3 },
      TiB: { label: 'Tebibyte (TiB, 1024⁴ B)', factor: 1024 ** 4 },
    },
  },
  time: {
    label: 'Time',
    units: {
      ms: { label: 'Millisecond (ms)', factor: 0.001 },
      s: { label: 'Second (s)', factor: 1 },
      min: { label: 'Minute (min)', factor: 60 },
      h: { label: 'Hour (h)', factor: 3600 },
      day: { label: 'Day (24 h)', factor: 86400 },
      week: { label: 'Week (7 days)', factor: 604800 },
    },
  },
  land: {
    label: 'Indian Land Units',
    units: {
      sq_m: { label: 'Square Metre (m²)', factor: 1 },
      sq_ft: { label: 'Square Foot (sq ft)', factor: 0.09290304 },
      cent: { label: 'Cent (1/100 Acre)', factor: 40.468564224 },
      guntha: { label: 'Guntha / Gunta (1/40 Acre)', factor: 101.17141056 },
      acre: { label: 'Acre', factor: 4046.8564224 },
      hectare: { label: 'Hectare', factor: 10000 },
      bigha: { label: 'Bigha (Standard 5/8 Acre approx.)', factor: 2529.285264 },
    },
  },
};

function convertTemperature(value, fromUnit, toUnit) {
  if (fromUnit === toUnit) return value;

  let celsius;
  if (fromUnit === 'C') celsius = value;
  else if (fromUnit === 'F') celsius = ((value - 32) * 5) / 9;
  else celsius = value - 273.15;

  if (toUnit === 'C') return celsius;
  if (toUnit === 'F') return (celsius * 9) / 5 + 32;
  return celsius + 273.15;
}

/**
 * Convert a numeric value between two units in the same category.
 * @param {Object} input
 * @param {string} input.category
 * @param {string} input.fromUnit
 * @param {string} input.toUnit
 * @param {number|string} input.value
 */
export function convertUnit({ category, fromUnit, toUnit, value }) {
  const catConfig = UNIT_CATEGORIES[category];
  if (!catConfig) {
    return makeError('INVALID_UNIT', 'category', 'Select a valid unit category.');
  }

  if (!catConfig.units[fromUnit]) {
    return makeError('INVALID_UNIT', 'fromUnit', 'Selected source unit is invalid for this category.');
  }
  if (!catConfig.units[toUnit]) {
    return makeError('INVALID_UNIT', 'toUnit', 'Selected target unit is invalid for this category.');
  }

  const val = parseNumberInput(value);
  if (!val.valid) {
    return makeError(val.code, 'value', 'Enter a valid numeric value to convert.');
  }

  if (category === 'temperature') {
    if (
      (fromUnit === 'C' && val.value < -273.15) ||
      (fromUnit === 'F' && val.value < -459.67) ||
      (fromUnit === 'K' && val.value < 0)
    ) {
      return makeError(
        'OUT_OF_RANGE',
        'value',
        'Temperature cannot be below absolute zero (-273.15 °C, -459.67 °F, or 0 K).'
      );
    }
    const result = convertTemperature(val.value, fromUnit, toUnit);
    if (!Number.isFinite(result)) {
      return makeError('OUT_OF_RANGE', 'value', 'Result exceeds supported numeric limits.');
    }
    return makeSuccess(
      { category, fromUnit, toUnit, inputValue: val.value, result },
      { formula: 'Offset temperature conversion via Celsius', assumptions: 'Standard SI/Fahrenheit scales.' }
    );
  }

  const baseValue = val.value * catConfig.units[fromUnit].factor;
  const result = baseValue / catConfig.units[toUnit].factor;
  if (!Number.isFinite(result)) {
    return makeError('OUT_OF_RANGE', 'value', 'Result exceeds supported numeric limits.');
  }

  return makeSuccess(
    { category, fromUnit, toUnit, inputValue: val.value, result },
    { formula: 'result = value × factor(from) / factor(to)', assumptions: 'Standard SI/US customary factors.' }
  );
}
