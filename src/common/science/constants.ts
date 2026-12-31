/**
 * Central scientific thresholds and reference tables shared by chapters and simulators.
 * Keep one source of truth here; chapters and simulators import these values.
 *
 * Values are derived from the corrected chapter texts and the models used by the
 * simulators. Where a threshold is illustrative or simplified, that is noted below.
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
  /** Rule-of-thumb Q10 for respiration (chapter: ~2-3 per +10 C; simulator uses 2.5) */
  q10: 2.5,
  /** Illustrative optimum storage temperature (deg C) */
  targetC: 1,
  /** Illustrative storage range for apples (deg C) */
  appleRangeMinC: 0,
  appleRangeMaxC: 2,
} as const;

/** Simple chilling-hours model (chapter 03-01): count hours between 0 and 7.2 C. */
export const CHILLING = {
  simpleMinC: 0,
  /** Simple model counts hours strictly below this threshold. */
  simpleMaxC: 7.2,
  /** Illustrative high-chill threshold used by the simulator (example cultivar). */
  highChillHours: 800,
  maxHours: 1200,
} as const;

/** Soil pH reference (chapter 01-09): optimal band for most crops is ~6.0-7.0. */
export const SOIL_PH = {
  neutral: 7.0,
  optimalMin: 6.0,
  optimalMax: 7.0,
} as const;

/**
 * Nutrient-level bands used by the N/P/K simulators (relative 0-100 indices,
 * not soil-test concentrations; chapters describe them as indicative).
 */
export const NUTRIENT_BANDS = {
  nitrogen: {
    deficiencyBelow: 40,
    optimalMin: 40,
    optimalMax: 70,
    excessAbove: 70,
    /** Ammonium toxicity indicator in the simulator: high NH4 share at acidic pH. */
    nh4Toxicity: { levelAbove: 50, phBelow: 6.0 },
  },
  phosphorus: {
    deficiencyBelow: 40,
    optimalMin: 40,
    optimalMax: 80,
    excessAbove: 80,
  },
  potassium: {
    deficiencyBelow: 35,
    optimalMin: 35,
    optimalMax: 80,
    excessAtOrAbove: 80,
  },
} as const;

/**
 * Tensiometer thresholds in kPa/cBar (chapter 03-07):
 * 0-10 wet, 10-30 readily available, 30-60 onset of stress, 60-80 clear stress,
 * >80 very severe and beyond the normal practical range (~80-85 kPa).
 * Permanent wilting point (~1500 kPa) is far beyond a tensiometer's range.
 */
export const TENSIOMETER = {
  wetBelowKpa: 10,
  comfortMinKpa: 10,
  stressMinKpa: 30,
  clearStressMinKpa: 60,
  severeMinKpa: 80,
  practicalMaxKpa: 85,
  permanentWiltingKpa: 1500,
} as const;

/** Compost target (chapter 02-15): 2-3 parts browns per green (by volume) ~ C:N 25-30. */
export const COMPOST = {
  brownsToGreensMin: 2,
  brownsToGreensMax: 3,
  cToNMin: 25,
  cToNMax: 30,
} as const;

/** Hydroponic NFT reference values (chapter 03-05). */
export const HYDROPONIC = {
  leafyEc: { min: 1.5, max: 2.5 },
  tomatoEc: { min: 2.5, max: 4.0 },
  waterTempOptimal: { min: 20, max: 24 },
  heatStressAboveC: 26,
  phMin: 5.5,
  phMax: 6.5,
  doMinimumMgL: 4,
  doOptimalMgL: { min: 6, max: 8 },
  /** Freshwater O2 saturation values used in chapter 03-05. */
  doSaturationMgL: { at20C: 9.1, at25C: 8.3, at35C: 7.0 },
} as const;

/**
 * Foliar feeding suitability (chapter 03-06): generally suitable below 30-32 C
 * with RH > 60%; clearly unsuitable above 35 C or below 40% RH.
 */
export const FOLIAR = {
  suitableMaxTempC: 32,
  unsuitableAboveC: 35,
  minHumidityPct: 60,
  dryHumidityBelowPct: 40,
} as const;

/** Photosynthesis CO2 references (chapter 01-04 and greenhouse enrichment). */
export const PHOTOSYNTHESIS = {
  /** Ambient air reference (~420 ppm). */
  ambientCo2Ppm: 420,
  /** Typical greenhouse enrichment range (ppm). */
  enrichmentMinPpm: 700,
  enrichmentMaxPpm: 1000,
  /** Reference upper end used by the teaching simulator for CO2 availability. */
  simulatorReferencePpm: 1000,
} as const;

/** Soil-carbon credit reference (chapters 05-06 and farm balance). */
export const CARBON = {
  /** Realistic indicative range in semi-arid areas (t CO2e / ha / year). */
  minTonnesPerHaPerYear: 0.2,
  maxTonnesPerHaPerYear: 1,
  referenceFarmHa: 100,
  /** 100 ha x 0.2-1 t/ha/yr = 20-100 t CO2e/yr (not hundreds/thousands). */
  referenceFarmMinTonnesPerYear: 20,
  referenceFarmMaxTonnesPerYear: 100,
  /** 1 tonne of elemental carbon = 44/12 t CO2e. */
  carbonToCo2e: 44 / 12,
} as const;

/**
 * Canonical illustrative balance for the 100 ha living farm (chapter farm-01,
 * aligned with FarmBalanceTable and corrected review figures).
 */
export const FARM_BALANCE = {
  areaHa: 100,
  datesTonnesPerYear: 110,
  oliveOilTonnesPerYear: 5,
  vegetablesTonnesPerYear: 300,
  fishTonnesPerYear: 80,
  poultryTonnesPerYear: 10,
  compostTonnesPerYear: 200,
  carbonMinTonnesPerYear: CARBON.referenceFarmMinTonnesPerYear,
  carbonMaxTonnesPerYear: CARBON.referenceFarmMaxTonnesPerYear,
} as const;

/**
 * Approximate preferred water-temperature ranges for species commonly caught
 * in the Mediterranean and Arab seas (illustrative, not for prediction).
 * Names are disambiguated by region: e.g. Mediterranean "كنعد/دراك" is
 * Seriola dumerili (greater amberjack), whereas in the Gulf/Red Sea the same
 * local name normally refers to Scomberomorus commerson (kingfish).
 */
export const SEA_SPECIES_TEMPS = [
  {
    id: "bass",
    label: "قاروص (المتوسط)",
    min: 18,
    max: 24,
    scientificName: "Dicentrarchus labrax",
    region: "mediterranean",
    note: "European seabass; native to the Mediterranean/Atlantic, not the Red Sea or Gulf.",
  },
  {
    id: "amberjack",
    label: "كنعد/دراك (المتوسط والمغرب العربي)",
    min: 24,
    max: 30,
    scientificName: "Seriola dumerili",
    region: "mediterranean",
    note: "Greater amberjack. In the Gulf/Red Sea, 'كنعد/دراك' usually means Scomberomorus commerson (kingfish), a different species.",
  },
  {
    id: "bream",
    label: "ورقة/دنيس (المتوسط)",
    min: 18,
    max: 26,
    scientificName: "Sparus aurata / Pagrus pagrus",
    region: "mediterranean",
    note: "Gilthead seabream / red porgy; local names vary by coast.",
  },
  {
    id: "mullet",
    label: "بوري (المتوسط والمياه العربية)",
    min: 15,
    max: 28,
    scientificName: "Mugilidae (e.g. Mugil cephalus)",
    region: "mediterranean-and-arab",
    note: "Family-level name covering several species; confirm species locally.",
  },
  {
    id: "tuna",
    label: "تونة (المتوسط)",
    min: 18,
    max: 28,
    scientificName: "Thunnus spp.",
    region: "mediterranean",
    note: "Wide-ranging tuna; local season and species vary.",
  },
] as const;

export const SEA_WEATHER = {
  stormWindKmh: 30,
  stablePressureMinHpa: 1010,
  stablePressureMaxHpa: 1020,
  highPressureHpa: 1022,
} as const;
