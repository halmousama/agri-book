import test from "node:test";
import assert from "node:assert/strict";
import {
  CROPS_KC,
  COLD_CHAIN,
  FAO29,
  GDD_APPLE_MOTH,
  SOIL_PH,
  VPD,
  WATER,
} from "../src/common/science/constants.ts";

test("VPD thresholds are ordered", () => {
  assert.ok(VPD.veryLow < VPD.low);
  assert.equal(VPD.low, VPD.optimalMin);
  assert.ok(VPD.optimalMin <= VPD.optimalMax);
  assert.ok(VPD.optimalMax < VPD.high);
  assert.ok(VPD.high < VPD.scaleMax);
});

test("CROPS_KC values are positive and labelled", () => {
  const entries = Object.entries(CROPS_KC);
  assert.ok(entries.length >= 4);
  for (const [key, crop] of entries) {
    assert.ok(crop.kc > 0 && crop.kc < 2, `${key} Kc out of plausible range`);
    assert.ok(crop.label.length > 0, `${key} missing label`);
  }
});

test("WATER constants match the 1 mm/ha = 10 m3 = 10,000 L identity", () => {
  assert.equal(WATER.litersPerMmPerHa, 10_000);
  assert.equal(WATER.cubicMetersPerMmPerHa, 10);
  assert.equal(WATER.litersPerMmPerHa, WATER.cubicMetersPerMmPerHa * 1000);
  assert.equal(WATER.tawMm, 100);
  assert.equal(WATER.madPercent, 50);
  assert.ok(WATER.madPercent > 0 && WATER.madPercent < 100);
});

test("FAO-29 reference thresholds match the review values", () => {
  assert.deepEqual(FAO29.tomato, { threshold: 2.5, slope: 9.9 });
  assert.deepEqual(FAO29.quinoa, { threshold: 8, slope: 5.2 });
  assert.ok(FAO29.salicornia.threshold > FAO29.quinoa.threshold);
  assert.ok(FAO29.salicornia.slope > 0);
});

test("Other scientific constants are in sane ranges", () => {
  assert.ok(GDD_APPLE_MOTH.baseC < GDD_APPLE_MOTH.upperC);
  assert.ok(GDD_APPLE_MOTH.firstSprayDD > GDD_APPLE_MOTH.earlySprayDD);
  assert.ok(COLD_CHAIN.q10 >= 1);
  assert.ok(COLD_CHAIN.appleRangeMinC <= COLD_CHAIN.appleRangeMaxC);
  assert.ok(SOIL_PH.optimalMin < SOIL_PH.neutral);
  assert.ok(SOIL_PH.neutral <= SOIL_PH.optimalMax);
});
