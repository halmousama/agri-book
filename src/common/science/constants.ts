/**
 * Central scientific thresholds and reference tables shared by chapters and simulators.
 * Keep one source of truth here; chapters and simulators import these values.
 */

export const VPD = {
  veryLow: 0.4,
  low: 0.8,
  optimalMin: 0.8,
  optimalMax: 1.2,
  high: 2.0,
  scaleMax: 3.0,
} as const;

export const WATER = {
  /** 1 mm over 1 ha = 10 m3 = 10,000 L */
  litersPerMmPerHa: 10000,
  cubicMetersPerMmPerHa: 10,
  /** Illustrative total available water in the root zone (mm) */
  tawMm: 100,
  /** Management allowed depletion (% of available water) */
  madPercent: 50,
} as const;

export const CROPS_KC = {
  leafy: { label: "خضروات ورقية", kc: 0.95 },
  tomato: { label: "طماطم مثمرة", kc: 1.15 },
  wheat: { label: "قمح", kc: 1.05 },
  olive: { label: "زيتون", kc: 0.65 },
} as const;

export type CropKey = keyof typeof CROPS_KC;

/** FAO-29 style linear salinity response: Yr = 100 - slope x (ECe - threshold) */
export const FAO29 = {
  tomato: { threshold: 2.5, slope: 9.9 },
  quinoa: { threshold: 8, slope: 5.2 },
  salicornia: { threshold: 25, slope: 1.5 },
} as const;

export type SalinityCropKey = keyof typeof FAO29;

/** Apple fruit moth (Cydia pomonella) degree-day model (UC IPM style) */
export const GDD_APPLE_MOTH = {
  baseC: 10,
  upperC: 31,
  firstSprayDD: 250,
  earlySprayDD: 160,
  warnRatio: 0.8,
} as const;

export const COLD_CHAIN = {
  /** Rule-of-thumb Q10 for respiration */
  q10: 2.5,
  /** Illustrative optimum storage temperature (deg C) */
  targetC: 1,
} as const;

/** Approximate preferred water-temperature ranges for Tunisian/Mediterranean species (illustrative) */
export const SEA_SPECIES_TEMPS = [
  { id: "bass", label: "قاروص", min: 18, max: 24 },
  { id: "amberjack", label: "كنعد", min: 24, max: 30 },
  { id: "bream", label: "ورقة/دنيس", min: 18, max: 26 },
  { id: "mullet", label: "بوري", min: 15, max: 28 },
  { id: "tuna", label: "تونة", min: 18, max: 28 },
] as const;

export const SEA_WEATHER = {
  stormWindKmh: 30,
  stablePressureMinHpa: 1010,
  stablePressureMaxHpa: 1020,
  highPressureHpa: 1022,
} as const;
