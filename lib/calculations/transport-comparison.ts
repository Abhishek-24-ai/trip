import type { TransportMode } from "@/types";
import { calculateFuelExpense, estimateTollsIndia } from "./fuel-calculator.ts";

export interface TransportComparisonOption {
  mode: TransportMode;
  label: string;
  subtitle: string;
  totalCost: number;
  costPerPerson: number;
  distanceKm: number;
  durationMinutes: number;
  comfortScore: number; // 1-5
  flexibilityScore: number; // 1-5
  vehiclesNeeded?: number;
  priceSource: "estimated" | "manual";
  notes: string[];
  breakdown: { label: string; amount: number }[];
}

export interface ComparisonInput {
  distanceKm: number; // one-way
  roundTrip: boolean;
  days: number;
  travellers: number;
  carMileage: number;
  bikeMileage: number;
  fuelPrice: number;
  rentalPerDay: number;
  manualTrainFarePerPerson?: number;
  manualBusFarePerPerson?: number;
  parkingEstimate: number;
  tollEstimate?: number;
}

export function compareTransportModes(input: ComparisonInput): TransportComparisonOption[] {
  const oneWay = Math.max(0, input.distanceKm);
  const effectiveKm = input.roundTrip ? oneWay * 2 : oneWay;
  const travellers = Math.max(1, input.travellers);
  const days = Math.max(1, input.days);

  const autoTolls =
    input.tollEstimate !== undefined && input.tollEstimate > 0
      ? input.tollEstimate
      : estimateTollsIndia(effectiveKm, false);

  // Own Car
  const carsNeeded = Math.ceil(travellers / 5);
  const ownCarFuel = calculateFuelExpense({
    distanceKm: oneWay,
    mileageKmPerUnit: input.carMileage || 15,
    fuelPricePerUnit: input.fuelPrice || 103.5,
    roundTrip: input.roundTrip,
    tolls: autoTolls,
    parking: input.parkingEstimate,
    travellersCount: travellers,
  });
  const ownCarTotal = ownCarFuel.totalJourneyCost * carsNeeded;

  // Rental Car
  const rentalFee = (input.rentalPerDay || 2200) * days * carsNeeded;
  const rentalTotal = rentalFee + ownCarTotal;

  // Bike
  const bikesNeeded = Math.ceil(travellers / 2);
  const bikeCalc = calculateFuelExpense({
    distanceKm: oneWay,
    mileageKmPerUnit: input.bikeMileage || 38,
    fuelPricePerUnit: input.fuelPrice || 103.5,
    roundTrip: input.roundTrip,
    tolls: 0,
    parking: Math.round(input.parkingEstimate * 0.4),
    travellersCount: travellers,
  });
  const bikeTotal = bikeCalc.totalJourneyCost * bikesNeeded;

  // Train (estimated or user-provided manual fare — never fabricated as live IRCTC data)
  const isTrainManual = Boolean(input.manualTrainFarePerPerson && input.manualTrainFarePerPerson > 0);
  const trainFareOneWay = isTrainManual
    ? input.manualTrainFarePerPerson!
    : Math.max(150, Math.round((oneWay * 1.15) / 10) * 10);
  const trainTotal = trainFareOneWay * travellers * (input.roundTrip ? 2 : 1);

  // Bus
  const isBusManual = Boolean(input.manualBusFarePerPerson && input.manualBusFarePerPerson > 0);
  const busFareOneWay = isBusManual
    ? input.manualBusFarePerPerson!
    : Math.max(120, Math.round((oneWay * 1.85) / 10) * 10);
  const busTotal = busFareOneWay * travellers * (input.roundTrip ? 2 : 1);

  // Average highway speeds (India realistic estimates)
  const carDuration = Math.round((effectiveKm / 55) * 60);
  const bikeDuration = Math.round((effectiveKm / 48) * 60);
  const trainDuration = Math.round((effectiveKm / 52) * 60) + 45;
  const busDuration = Math.round((effectiveKm / 42) * 60) + 30;

  return [
    {
      mode: "own_car",
      label: "Own Car",
      subtitle: carsNeeded > 1 ? `${carsNeeded} cars needed` : "Full route flexibility",
      totalCost: Math.round(ownCarTotal),
      costPerPerson: Math.round(ownCarTotal / travellers),
      distanceKm: Math.round(effectiveKm),
      durationMinutes: carDuration,
      comfortScore: 4.5,
      flexibilityScore: 5,
      vehiclesNeeded: carsNeeded,
      priceSource: "estimated",
      notes: [
        "Door-to-door convenience with scenic stopovers",
        `Calculated at ${input.carMileage || 15} km/unit & ₹${input.fuelPrice}/unit`,
      ],
      breakdown: [
        { label: "Fuel", amount: ownCarFuel.fuelCost * carsNeeded },
        { label: "Tolls (est.)", amount: ownCarFuel.tolls * carsNeeded },
        { label: "Parking (est.)", amount: ownCarFuel.parking * carsNeeded },
      ],
    },
    {
      mode: "rental_car",
      label: "Rental Car",
      subtitle: `${days} day rental + fuel`,
      totalCost: Math.round(rentalTotal),
      costPerPerson: Math.round(rentalTotal / travellers),
      distanceKm: Math.round(effectiveKm),
      durationMinutes: carDuration,
      comfortScore: 4.3,
      flexibilityScore: 4.8,
      vehiclesNeeded: carsNeeded,
      priceSource: "estimated",
      notes: [
        "Self-drive convenience without wear on your own vehicle",
        `Estimated rental: ₹${input.rentalPerDay || 2200}/day per car`,
      ],
      breakdown: [
        { label: "Rental fee", amount: rentalFee },
        { label: "Fuel", amount: ownCarFuel.fuelCost * carsNeeded },
        { label: "Tolls & Parking", amount: (ownCarFuel.tolls + ownCarFuel.parking) * carsNeeded },
      ],
    },
    {
      mode: "bike",
      label: "Bike / Motorcycle",
      subtitle: `${bikesNeeded} bike${bikesNeeded > 1 ? "s" : ""} · Toll-exempt`,
      totalCost: Math.round(bikeTotal),
      costPerPerson: Math.round(bikeTotal / travellers),
      distanceKm: Math.round(effectiveKm),
      durationMinutes: bikeDuration,
      comfortScore: 2.8,
      flexibilityScore: 4.9,
      vehiclesNeeded: bikesNeeded,
      priceSource: "estimated",
      notes: [
        "Lowest fuel cost & zero highway tolls in India",
        "Best for ghat roads and groups of 1–4 light packers",
      ],
      breakdown: [
        { label: "Fuel", amount: bikeCalc.fuelCost * bikesNeeded },
        { label: "Parking (est.)", amount: bikeCalc.parking * bikesNeeded },
      ],
    },
    {
      mode: "train",
      label: "Train (Indian Railways)",
      subtitle: isTrainManual ? "Manual fare entered" : "Estimated 3AC/SL baseline",
      totalCost: Math.round(trainTotal),
      costPerPerson: Math.round(trainTotal / travellers),
      distanceKm: Math.round(effectiveKm),
      durationMinutes: trainDuration,
      comfortScore: 4.1,
      flexibilityScore: 2.5,
      priceSource: isTrainManual ? "manual" : "estimated",
      notes: [
        isTrainManual
          ? "Using your manually entered per-person train fare"
          : "No live IRCTC API connected — enter exact fare manually",
        "Stress-free travel; add local cabs at destination separately",
      ],
      breakdown: [
        {
          label: `Tickets (${travellers} × ${input.roundTrip ? "round-trip" : "one-way"})`,
          amount: Math.round(trainTotal),
        },
      ],
    },
    {
      mode: "bus",
      label: "Bus / Volvo Coach",
      subtitle: isBusManual ? "Manual fare entered" : "Estimated AC/Non-AC fare",
      totalCost: Math.round(busTotal),
      costPerPerson: Math.round(busTotal / travellers),
      distanceKm: Math.round(effectiveKm),
      durationMinutes: busDuration,
      comfortScore: 3.3,
      flexibilityScore: 2.3,
      priceSource: isBusManual ? "manual" : "estimated",
      notes: [
        isBusManual
          ? "Using your manually entered per-person bus fare"
          : "Estimated average coach fare — verify on RedBus / KSRTC / MSRTC",
        "Direct overnight options save a hotel night",
      ],
      breakdown: [
        {
          label: `Tickets (${travellers} × ${input.roundTrip ? "round-trip" : "one-way"})`,
          amount: Math.round(busTotal),
        },
      ],
    },
  ];
}
