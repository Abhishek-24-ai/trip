import type { Trip } from "../../types/index.ts";
import { getTripDays } from "../utils.ts";
import { calculateFuelExpense } from "./fuel-calculator.ts";

export interface TripBudgetBreakdown {
  days: number;
  nights: number;
  distanceKm: number;
  effectiveDistanceKm: number;
  travellers: number;
  transportTotal: number;
  fuelTotal: number;
  tollsTotal: number;
  parkingTotal: number;
  stayTotal: number;
  roomsRequired: number;
  foodTotal: number;
  dailyFoodPerPerson: number;
  activitiesTotal: number;
  bufferTotal: number;
  grandTotal: number;
  perPersonTotal: number;
  budgetTargetGroup: number;
  variancePerPerson: number;
  status: "under" | "on_track" | "over";
  chartData: { name: string; value: number; color: string }[];
  isEstimate: true;
}

export function calculateTripBudget(trip: Trip, overrideDistanceKm?: number): TripBudgetBreakdown {
  const days = getTripDays(trip.startDate, trip.endDate);
  const nights = Math.max(0, days - 1);
  const travellers = Math.max(1, trip.travellersCount || 1);
  const baseDistance = overrideDistanceKm ?? trip.route?.distanceKm ?? 0;
  const roundTrip = trip.roundTrip ?? true;
  const effectiveDistanceKm = roundTrip ? baseDistance * 2 : baseDistance;
  const vehiclesCount = Math.max(
    1,
    trip.vehiclesCount ??
      (trip.transportMode === "bike" ? Math.ceil(travellers / 2) : 1)
  );

  let fuelTotal = 0;
  let tollsTotal = 0;
  let parkingTotal = 0;
  let transportTotal = 0;

  const mileage = trip.vehicle?.mileageKmPerUnit ?? (trip.transportMode === "bike" ? 38 : 15);
  const fuelCalc = calculateFuelExpense({
    distanceKm: baseDistance,
    mileageKmPerUnit: mileage,
    fuelPricePerUnit: trip.fuelPricePerLitre,
    roundTrip,
    tolls: trip.tollEstimate,
    parking: trip.parkingEstimate,
    travellersCount: travellers,
    tankCapacity: trip.vehicle?.tankCapacityLitres,
  });

  switch (trip.transportMode) {
    case "own_car":
      fuelTotal = fuelCalc.fuelCost * vehiclesCount;
      tollsTotal = fuelCalc.tolls * vehiclesCount;
      parkingTotal = fuelCalc.parking * vehiclesCount;
      transportTotal = fuelCalc.totalJourneyCost * vehiclesCount;
      break;
    case "rental_car": {
      const rentalDays = Math.max(1, days);
      const rentalFee = (trip.rentalCostPerDay || 2200) * rentalDays * vehiclesCount;
      fuelTotal = fuelCalc.fuelCost * vehiclesCount;
      tollsTotal = fuelCalc.tolls * vehiclesCount;
      parkingTotal = fuelCalc.parking * vehiclesCount;
      transportTotal = rentalFee + fuelTotal + tollsTotal + parkingTotal;
      break;
    }
    case "bike": {
      const bikeFuel = calculateFuelExpense({
        distanceKm: baseDistance,
        mileageKmPerUnit: trip.vehicle?.mileageKmPerUnit ?? 38,
        fuelPricePerUnit: trip.fuelPricePerLitre,
        roundTrip,
        tolls: 0,
        parking: trip.parkingEstimate,
        travellersCount: travellers,
      });
      fuelTotal = bikeFuel.fuelCost * vehiclesCount;
      parkingTotal = bikeFuel.parking * vehiclesCount;
      tollsTotal = 0;
      transportTotal = fuelTotal + parkingTotal;
      break;
    }
    case "train": {
      const fare = trip.trainFarePerPerson || 0;
      transportTotal = fare * travellers * (roundTrip ? 2 : 1);
      break;
    }
    case "bus": {
      const fare = trip.busFarePerPerson || 0;
      transportTotal = fare * travellers * (roundTrip ? 2 : 1);
      break;
    }
    default: {
      transportTotal = (trip.trainFarePerPerson || trip.busFarePerPerson || 0) * travellers;
    }
  }

  // Accommodation: assume 2 travellers per standard hotel room unless hostel (1 bed each)
  const roomsRequired =
    trip.accommodationPref === "hostel"
      ? travellers
      : Math.max(1, Math.ceil(travellers / 2));
  const stayTotal = nights * roomsRequired * (trip.hotelPerNight || 0);

  // Food: Daily food expense × number of days × number of travellers
  const dailyFoodPerPerson =
    (trip.foodBudgetBreakfast || 0) +
    (trip.foodBudgetLunch || 0) +
    (trip.foodBudgetDinner || 0) +
    (trip.foodBudgetSnacks || 0);
  const foodTotal = dailyFoodPerPerson * days * travellers;

  // Destination entry fees & activities
  const activitiesTotal =
    trip.destinations.reduce((acc, d) => acc + (d.estimatedEntryFee || 0), 0) * travellers;

  // 8% contingency buffer
  const subtotal = transportTotal + stayTotal + foodTotal + activitiesTotal;
  const bufferTotal = Math.round(subtotal * 0.08);
  const grandTotal = Math.round(subtotal + bufferTotal);
  const perPersonTotal = Math.round(grandTotal / travellers);
  const budgetTargetGroup = (trip.budgetPerPerson || 0) * travellers;
  const variancePerPerson = (trip.budgetPerPerson || 0) - perPersonTotal;

  let status: TripBudgetBreakdown["status"] = "on_track";
  if (variancePerPerson >= 250) status = "under";
  else if (variancePerPerson < -100) status = "over";

  const chartData = [
    { name: "Transport", value: Math.round(transportTotal), color: "#0ea5e9" },
    { name: "Stay", value: Math.round(stayTotal), color: "#8b5cf6" },
    { name: "Food", value: Math.round(foodTotal), color: "#f59e0b" },
    { name: "Activities", value: Math.round(activitiesTotal), color: "#ec4899" },
    { name: "Buffer (8%)", value: Math.round(bufferTotal), color: "#14b8a6" },
  ].filter((item) => item.value > 0);

  return {
    days,
    nights,
    distanceKm: Math.round(baseDistance * 10) / 10,
    effectiveDistanceKm: Math.round(effectiveDistanceKm * 10) / 10,
    travellers,
    transportTotal: Math.round(transportTotal),
    fuelTotal: Math.round(fuelTotal),
    tollsTotal: Math.round(tollsTotal),
    parkingTotal: Math.round(parkingTotal),
    stayTotal: Math.round(stayTotal),
    roomsRequired,
    foodTotal: Math.round(foodTotal),
    dailyFoodPerPerson: Math.round(dailyFoodPerPerson),
    activitiesTotal: Math.round(activitiesTotal),
    bufferTotal,
    grandTotal,
    perPersonTotal,
    budgetTargetGroup,
    variancePerPerson,
    status,
    chartData,
    isEstimate: true,
  };
}
