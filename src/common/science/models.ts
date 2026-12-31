import {
  COLD_CHAIN,
  FAO29,
  GDD_APPLE_MOTH,
  VPD,
  WATER,
} from "./constants.ts";

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Saturation vapour pressure (kPa) — Tetens equation. */
export const saturationVaporPressure = (tempC: number): number =>
  0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));

/** Vapour pressure deficit (kPa) from air temperature and relative humidity (%). */
export const vpdKpa = (tempC: number, relativeHumidityPct: number): number => {
  const es = saturationVaporPressure(tempC);
  const ea = es * (clamp(relativeHumidityPct, 0, 100) / 100);
  return Math.max(0, es - ea);
};

export const classifyVpd = (vpd: number): "veryLow" | "low" | "optimal" | "warning" | "critical" => {
  if (vpd < VPD.low) return vpd < VPD.veryLow ? "veryLow" : "low";
  if (vpd <= VPD.optimalMax) return "optimal";
  if (vpd <= VPD.high) return "warning";
  return "critical";
};

/** Crop evapotranspiration ETc = Kc x ETo (mm/day). */
export const etcMm = (etoMm: number, kc: number): number => etoMm * kc;

/** Convert water depth (mm) over one hectare to litres. */
export const mmToLitersPerHa = (mm: number): number => mm * WATER.litersPerMmPerHa;

/** Conversion check: 7 mm over 1 ha = 70,000 L. */
export const mmToCubicMetersPerHa = (mm: number): number => mm * WATER.cubicMetersPerMmPerHa;

/**
 * Leaching fraction required to hold root-zone salinity at ECe for water salinity ECw.
 * Note: ECe = ECw(1 + 1/LF)/5 can fall below ECw when LF > 25% (e.g. tomato at
 * ECe 2.5 with ECw 5 needs LF ~67%), but it never reaches zero.
 */
export const leachingFraction = (ecw: number, ece: number): number => {
  const denom = 5 * ece - ecw;
  if (denom <= 0) return Number.NaN;
  return Math.max(0, ecw / denom);
};

/** Steady-state root-zone ECe from water ECw and applied leaching fraction (0..1). */
export const steadyStateECe = (ecw: number, appliedLfFraction: number): number => {
  if (appliedLfFraction <= 0) return Number.POSITIVE_INFINITY;
  return (ecw * (1 / appliedLfFraction + 1)) / 5;
};

/** FAO-29 style relative yield (%). */
export const relativeYieldFAO29 = (
  ece: number,
  crop: keyof typeof FAO29 = "tomato",
): number => {
  const { threshold, slope } = FAO29[crop];
  return clamp(100 - slope * Math.max(0, ece - threshold), 0, 100);
};

/** Daily GDD with base and upper clipping (UC IPM style). */
export const dailyGdd = (
  tmax: number,
  tmin: number,
  base: number = GDD_APPLE_MOTH.baseC,
  upper: number = GDD_APPLE_MOTH.upperC,
): number => {
  const maxClipped = clamp(tmax, base, upper);
  const minClipped = clamp(tmin, base, upper);
  return Math.max(0, (maxClipped + minClipped) / 2 - base);
};

/** Q10 temperature scaling of a biological rate relative to a reference temperature. */
export const q10Factor = (deltaTempC: number, q10: number = COLD_CHAIN.q10): number =>
  Math.pow(q10, deltaTempC / 10);
