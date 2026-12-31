import test from "node:test";
import assert from "node:assert/strict";
import {
  clamp,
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

test("clamp: bounds, equality and NaN", () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-1, 0, 10), 0);
  assert.equal(clamp(11, 0, 10), 10);
  assert.equal(clamp(0, 0, 10), 0);
  assert.equal(clamp(10, 0, 10), 10);
  assert.ok(Number.isNaN(clamp(Number.NaN, 0, 10)));
  assert.equal(clamp(Number.POSITIVE_INFINITY, 0, 10), 10);
  assert.equal(clamp(Number.NEGATIVE_INFINITY, 0, 10), 0);
});

test("VPD clamps relative humidity and never goes negative", () => {
  assert.equal(vpdKpa(30, 0), saturationVaporPressure(30));
  assert.equal(vpdKpa(30, 120), vpdKpa(30, 100));
  assert.equal(vpdKpa(30, -20), vpdKpa(30, 0));
  assert.equal(vpdKpa(30, 100), 0);
  assert.ok(vpdKpa(0, 50) > 0);
});

test("classifyVpd covers every threshold band", () => {
  assert.equal(classifyVpd(0), "veryLow");
  assert.equal(classifyVpd(0.4), "low");
  assert.equal(classifyVpd(0.8), "optimal");
  assert.equal(classifyVpd(1.2), "optimal");
  assert.equal(classifyVpd(1.21), "warning");
  assert.equal(classifyVpd(2.0), "warning");
  assert.equal(classifyVpd(2.01), "critical");
});

test("ETc and water conversions handle zero and fractional values", () => {
  assert.equal(etcMm(0, 1.15), 0);
  assert.ok(Math.abs(etcMm(4.2, 0.95) - 3.99) < 1e-9);
  assert.equal(mmToLitersPerHa(1), 10_000);
  assert.equal(mmToCubicMetersPerHa(1), 10);
  assert.equal(mmToLitersPerHa(2.5), 25_000);
});

test("leaching fraction and steady-state ECe edge cases", () => {
  assert.ok(Number.isNaN(leachingFraction(10, 2)));
  assert.ok(Number.isNaN(leachingFraction(5, 1)));
  assert.equal(leachingFraction(0, 2.5), 0);
  assert.equal(steadyStateECe(1, 0), Number.POSITIVE_INFINITY);
  assert.equal(steadyStateECe(1, -0.1), Number.POSITIVE_INFINITY);
  assert.ok(Math.abs(steadyStateECe(2, 0.5) - 1.2) < 1e-9);
});

test("FAO-29 yield covers threshold, clipping and crops", () => {
  assert.equal(relativeYieldFAO29(0, "tomato"), 100);
  assert.equal(relativeYieldFAO29(2.5, "tomato"), 100);
  assert.equal(relativeYieldFAO29(100, "tomato"), 0);
  assert.equal(relativeYieldFAO29(8, "quinoa"), 100);
  assert.ok(Math.abs(relativeYieldFAO29(10, "quinoa") - 89.6) < 1e-9);
  assert.equal(relativeYieldFAO29(25, "salicornia"), 100);
  assert.equal(relativeYieldFAO29(100, "salicornia"), 0);
});

test("GDD clamps both extremes and supports custom base/upper", () => {
  assert.equal(dailyGdd(-5, 35), 10.5);
  assert.equal(dailyGdd(35, -5), 10.5);
  assert.equal(dailyGdd(10, 10), 0);
  assert.equal(dailyGdd(20, 10, 10, 30), 5);
  assert.equal(dailyGdd(40, 0, 10, 30), 10);
});

test("Q10 factor supports negative and custom Q10", () => {
  assert.equal(q10Factor(0), 1);
  assert.ok(Math.abs(q10Factor(-10) - 0.4) < 1e-9);
  assert.ok(Math.abs(q10Factor(5, 3) - Math.sqrt(3)) < 1e-9);
});
