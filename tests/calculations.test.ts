import test from "node:test";
import assert from "node:assert/strict";
import { calculateFuelExpense, estimateTollsIndia } from "../lib/calculations/fuel-calculator.ts";
import { calculateTripBudget } from "../lib/calculations/trip-budget.ts";
import { compareTransportModes } from "../lib/calculations/transport-comparison.ts";
import {
  buildEqualParticipants,
  calculateMinimalSettlements,
  computeMemberBalances,
} from "../lib/calculations/expense-split.ts";
import { DEMO_TRIPS } from "../lib/demo-data.ts";

test("calculateFuelExpense computes exact (distance / mileage) * price + extras", () => {
  const res = calculateFuelExpense({
    distanceKm: 160,
    mileageKmPerUnit: 16,
    fuelPricePerUnit: 100,
    roundTrip: true, // 320 km total
    tolls: 300,
    parking: 200,
    additionalExpenses: 100,
    travellersCount: 5,
    tankCapacity: 40,
  });

  assert.equal(res.effectiveDistanceKm, 320);
  assert.equal(res.unitsRequired, 20); // 320 / 16
  assert.equal(res.fuelCost, 2000); // 20 * 100
  assert.equal(res.totalJourneyCost, 2600); // 2000 + 300 + 200 + 100
  assert.equal(res.costPerPerson, 520); // 2600 / 5
  assert.equal(res.isEstimate, true);
});

test("estimateTollsIndia exempts two-wheelers", () => {
  assert.equal(estimateTollsIndia(300, true), 0);
  assert.ok(estimateTollsIndia(300, false) > 0);
});

test("calculateTripBudget scales multi-vehicle costs accurately", () => {
  const baseTrip = { ...DEMO_TRIPS[0], vehiclesCount: 1 };
  const singleCar = calculateTripBudget(baseTrip, 160);
  const twoCars = calculateTripBudget({ ...baseTrip, vehiclesCount: 2 }, 160);

  assert.equal(twoCars.fuelTotal, singleCar.fuelTotal * 2);
  assert.equal(twoCars.tollsTotal, singleCar.tollsTotal * 2);
  assert.equal(twoCars.stayTotal, singleCar.stayTotal); // Stay depends on travellers, not cars
});

test("compareTransportModes marks manual train fare vs estimated", () => {
  const manual = compareTransportModes({
    distanceKm: 200,
    roundTrip: true,
    days: 3,
    travellers: 4,
    carMileage: 16,
    bikeMileage: 38,
    fuelPrice: 103.5,
    rentalPerDay: 2200,
    manualTrainFarePerPerson: 550,
    parkingEstimate: 200,
  });

  const trainManual = manual.find((m) => m.mode === "train");
  assert.ok(trainManual);
  assert.equal(trainManual.priceSource, "manual");
  assert.equal(trainManual.totalCost, 550 * 4 * 2);

  const estimated = compareTransportModes({
    distanceKm: 200,
    roundTrip: true,
    days: 3,
    travellers: 4,
    carMileage: 16,
    bikeMileage: 38,
    fuelPrice: 103.5,
    rentalPerDay: 2200,
    parkingEstimate: 200,
  });
  const trainEst = estimated.find((m) => m.mode === "train");
  assert.ok(trainEst);
  assert.equal(trainEst.priceSource, "estimated");
});

test("expense-split handles 5 friends ₹5,000 accommodation and simplifies settlements", () => {
  const members = DEMO_TRIPS[0].members; // 5 members
  const participants = buildEqualParticipants(
    5000,
    members.map((m) => m.id)
  );
  assert.equal(participants.length, 5);
  assert.equal(participants[0].shareAmount, 1000);

  const balances = computeMemberBalances(members, [
    {
      id: "exp_test",
      tripId: "trip_goa_demo",
      title: "Accommodation",
      category: "stay",
      amount: 5000,
      currency: "INR",
      paidByMemberId: members[0].id,
      splitType: "equal",
      participants,
      expenseDate: "2026-12-28",
      createdAt: "2026-12-28T00:00:00Z",
    },
  ]);

  const payer = balances.find((b) => b.memberId === members[0].id);
  assert.equal(payer?.netBalance, 4000);

  const transfers = calculateMinimalSettlements(balances);
  assert.equal(transfers.length, 4);
  for (const tr of transfers) {
    assert.equal(tr.toMemberId, members[0].id);
    assert.equal(tr.amount, 1000);
  }
});
