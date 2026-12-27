import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyVpd,
  dailyGdd,
  etcMm,
  leachingFraction,
  mmToCubicMetersPerHa,
  mmToLitersPerHa,
  q10Factor,
  relativeYieldFAO29,
  saturationVaporPressure,
  steadyStateECe,
  vpdKpa,
} from "../src/common/science/models.ts";

test("VPD: air at 30C / 60% RH is NOT saturated", () => {
  const vpd = vpdKpa(30, 60);
  assert.ok(vpd > 1.5 && vpd < 1.9, `expected ~1.7 kPa, got ${vpd}`);
  assert.equal(vpdKpa(30, 100), 0);
  assert.ok(Math.abs(saturationVaporPressure(30) - 4.243) < 0.02);
  assert.equal(classifyVpd(vpd), "warning");
});

test("Water depth conversion: 7 mm/ha = 70,000 L (regression for x10 bug)", () => {
  assert.equal(mmToLitersPerHa(7), 70_000);
  assert.equal(mmToCubicMetersPerHa(7), 70);
  assert.equal(mmToLitersPerHa(0), 0);
});

test("ETc = Kc x ETo", () => {
  assert.ok(Math.abs(etcMm(5, 1.15) - 5.75) < 1e-9);
});

test("Leaching fraction formula and steady state ECe", () => {
  const lf = leachingFraction(1, 2.5);
  assert.ok(Math.abs(lf - 1 / 11.5) < 1e-9);
  assert.ok(Number.isNaN(leachingFraction(10, 2)));
  const ece = steadyStateECe(1, lf);
  assert.ok(Math.abs(ece - 2.5) < 1e-9);
});

test("FAO-29 tomato salinity response", () => {
  assert.equal(relativeYieldFAO29(2.5, "tomato"), 100);
  assert.ok(Math.abs(relativeYieldFAO29(5, "tomato") - 75.25) < 1e-9);
  assert.equal(relativeYieldFAO29(20, "tomato"), 0);
});

test("GDD clipping and zero floor", () => {
  assert.equal(dailyGdd(28, 14), 11);
  assert.equal(dailyGdd(35, 5), 10.5);
  assert.equal(dailyGdd(5, 2), 0);
});

test("Q10 scaling", () => {
  assert.equal(q10Factor(10), 2.5);
  assert.equal(q10Factor(20), 6.25);
  assert.equal(q10Factor(10, 2), 2);
});
