import type { FuelType, VehicleType } from "@/types";

export const DEFAULT_FUEL_PRICES_INR: Record<FuelType, { price: number; unit: string; label: string }> = {
  petrol: { price: 103.5, unit: "L", label: "Petrol" },
  diesel: { price: 90.2, unit: "L", label: "Diesel" },
  cng: { price: 86.0, unit: "kg", label: "CNG" },
  electric: { price: 8.5, unit: "kWh", label: "Electric (EV)" },
};

export const VEHICLE_DEFAULTS: Record<
  VehicleType,
  { label: string; mileage: number; tank: number; seats: number; defaultFuel: FuelType }
> = {
  hatchback: { label: "Hatchback (e.g., Swift / i20)", mileage: 18, tank: 37, seats: 5, defaultFuel: "petrol" },
  sedan: { label: "Sedan (e.g., City / Dzire)", mileage: 16.5, tank: 42, seats: 5, defaultFuel: "petrol" },
  suv: { label: "SUV (e.g., Creta / XUV700)", mileage: 13.5, tank: 50, seats: 5, defaultFuel: "diesel" },
  mpv: { label: "MPV (e.g., Innova / Ertiga)", mileage: 12.5, tank: 55, seats: 7, defaultFuel: "diesel" },
  bike: { label: "Motorcycle (e.g., Classic 350 / Pulsar)", mileage: 38, tank: 13, seats: 2, defaultFuel: "petrol" },
  scooter: { label: "Scooter (e.g., Activa / Jupiter)", mileage: 45, tank: 5.5, seats: 2, defaultFuel: "petrol" },
  ev_car: { label: "EV Car (e.g., Nexon EV)", mileage: 7.5, tank: 40, seats: 5, defaultFuel: "electric" },
  ev_bike: { label: "EV Scooter/Bike (e.g., Ather)", mileage: 32, tank: 3.7, seats: 2, defaultFuel: "electric" },
  van: { label: "Tempo Traveller / Van", mileage: 9, tank: 70, seats: 12, defaultFuel: "diesel" },
};

export interface FuelCalculationInput {
  distanceKm: number;
  mileageKmPerUnit: number;
  fuelPricePerUnit: number;
  roundTrip?: boolean;
  tolls?: number;
  parking?: number;
  additionalExpenses?: number;
  travellersCount: number;
  tankCapacity?: number;
}

export interface FuelCalculationResult {
  effectiveDistanceKm: number;
  unitsRequired: number;
  fuelCost: number;
  tolls: number;
  parking: number;
  additionalExpenses: number;
  totalJourneyCost: number;
  costPerPerson: number;
  costPerKm: number;
  estimatedRefuelStops: number;
  isEstimate: true;
}

export function calculateFuelExpense(input: FuelCalculationInput): FuelCalculationResult {
  const safeDistance = Math.max(0, Number(input.distanceKm) || 0);
  const effectiveDistanceKm = input.roundTrip ? safeDistance * 2 : safeDistance;
  const safeMileage = Math.max(1, Number(input.mileageKmPerUnit) || 15);
  const safeFuelPrice = Math.max(0, Number(input.fuelPricePerUnit) || 0);
  const safeTravellers = Math.max(1, Math.round(Number(input.travellersCount) || 1));

  // Formula: Fuel cost = (Total distance / Vehicle mileage) × Fuel price per litre
  const unitsRequired = effectiveDistanceKm / safeMileage;
  const fuelCost = Math.round(unitsRequired * safeFuelPrice);

  const tolls = Math.max(0, Math.round(Number(input.tolls) || 0));
  const parking = Math.max(0, Math.round(Number(input.parking) || 0));
  const additionalExpenses = Math.max(0, Math.round(Number(input.additionalExpenses) || 0));

  // Total car journey cost = Fuel cost + tolls + parking + additional expenses
  const totalJourneyCost = fuelCost + tolls + parking + additionalExpenses;
  // Per-person transportation cost = Total transportation cost / Number of travellers
  const costPerPerson = Math.round(totalJourneyCost / safeTravellers);
  const costPerKm = effectiveDistanceKm > 0 ? totalJourneyCost / effectiveDistanceKm : 0;

  let estimatedRefuelStops = 0;
  if (input.tankCapacity && input.tankCapacity > 0) {
    const fullTankRange = input.tankCapacity * safeMileage * 0.85; // 15% safety reserve
    estimatedRefuelStops =
      effectiveDistanceKm > fullTankRange ? Math.ceil(effectiveDistanceKm / fullTankRange) - 1 : 0;
  }

  return {
    effectiveDistanceKm: Math.round(effectiveDistanceKm * 10) / 10,
    unitsRequired: Math.round(unitsRequired * 100) / 100,
    fuelCost,
    tolls,
    parking,
    additionalExpenses,
    totalJourneyCost,
    costPerPerson,
    costPerKm: Math.round(costPerKm * 100) / 100,
    estimatedRefuelStops,
    isEstimate: true,
  };
}

export function estimateTollsIndia(distanceKm: number, isBikeOrScooter = false): number {
  if (isBikeOrScooter) return 0; // Two-wheelers are toll-exempt on Indian highways
  // Approximate NHAI FASTag toll estimate: ~₹1.45/km average on four-lane highways
  if (distanceKm < 40) return 0;
  return Math.round((distanceKm * 1.45) / 10) * 10;
}
