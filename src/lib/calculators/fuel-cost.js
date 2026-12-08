import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

/**
 * Calculate trip fuel required, total fuel cost, cost per person, and cost per km.
 * @param {Object} input
 * @param {number|string} input.distanceKm
 * @param {number|string} input.mileageKmPerLitre
 * @param {number|string} input.fuelPricePerLitre
 * @param {number|string} [input.passengers=1]
 * @param {boolean} [input.isReturnTrip=false]
 */
export function calculateFuelCost({
  distanceKm,
  mileageKmPerLitre,
  fuelPricePerLitre,
  passengers = 1,
  isReturnTrip = false,
}) {
  const dist = parseNumberInput(distanceKm);
  if (!dist.valid) {
    return makeError(dist.code, 'distanceKm', 'Enter a valid travel distance in km.');
  }
  if (dist.value <= 0 || dist.value > 1e7) {
    return makeError('OUT_OF_RANGE', 'distanceKm', 'Distance must be greater than 0 km.');
  }

  const mileage = parseNumberInput(mileageKmPerLitre);
  if (!mileage.valid) {
    return makeError(mileage.code, 'mileageKmPerLitre', 'Enter a valid vehicle mileage (km/L).');
  }
  if (mileage.value <= 0 || mileage.value > 10000) {
    return makeError('OUT_OF_RANGE', 'mileageKmPerLitre', 'Mileage must be greater than 0 km/L.');
  }

  const price = parseNumberInput(fuelPricePerLitre);
  if (!price.valid) {
    return makeError(price.code, 'fuelPricePerLitre', 'Enter a valid fuel price per litre.');
  }
  if (price.value <= 0 || price.value > 10000) {
    return makeError('OUT_OF_RANGE', 'fuelPricePerLitre', 'Fuel price must be greater than 0.');
  }

  const pax = parseNumberInput(passengers);
  if (!pax.valid) {
    return makeError(pax.code, 'passengers', 'Enter a valid number of passengers.');
  }
  if (!Number.isInteger(pax.value) || pax.value < 1 || pax.value > 1000) {
    return makeError('INVALID_INPUT', 'passengers', 'Passengers must be a whole number of at least 1.');
  }

  const effectiveDistanceKm = isReturnTrip ? dist.value * 2 : dist.value;
  const fuelRequiredLitres = effectiveDistanceKm / mileage.value;
  const totalCost = fuelRequiredLitres * price.value;
  const costPerPerson = totalCost / pax.value;
  const costPerKm = totalCost / effectiveDistanceKm;

  return makeSuccess(
    {
      effectiveDistanceKm,
      fuelRequiredLitres,
      totalCost,
      costPerPerson,
      costPerKm,
      passengers: pax.value,
      isReturnTrip: Boolean(isReturnTrip),
    },
    {
      formula: 'Fuel Required = Distance / Mileage; Fuel Cost = Fuel Required × Fuel Price',
      assumptions: 'Assumes constant average mileage and excludes tolls or parking charges.',
    }
  );
}
