import { useState, useCallback, useEffect, useRef } from "react";
import {
  Fish,
  Sprout,
  Droplets,
  Thermometer,
  FlaskConical,
  Ban,
  Play,
  Pause,
  Wind,
  Heart,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

const PARAM_RANGES = {
  ammonia: { good: [0, 15], warn: [15, 40], danger: [40, 100] },
  nitrite: { good: [0, 10], warn: [10, 25], danger: [25, 100] },
  nitrate: { good: [20, 70], warn: [10, 20], danger: [0, 10] },
  pH: { good: [6.5, 7.8], warn: [6.0, 6.5], danger: [5.5, 8.5] },
  oxygen: { good: [70, 100], warn: [40, 70], danger: [25, 40] },
} as const;

type StatusLevel = "good" | "warn" | "danger";

const metricLevels = {
  ammonia: (v: number): StatusLevel =>
    v >= PARAM_RANGES.ammonia.danger[0] ? "danger" : v >= PARAM_RANGES.ammonia.warn[0] ? "warn" : "good",
  nitrite: (v: number): StatusLevel =>
    v >= PARAM_RANGES.nitrite.danger[0] ? "danger" : v >= PARAM_RANGES.nitrite.warn[0] ? "warn" : "good",
  nitrate: (v: number): StatusLevel =>
    v < PARAM_RANGES.nitrate.danger[1] ? "danger" : v < PARAM_RANGES.nitrate.good[0] || v > PARAM_RANGES.nitrate.good[1] ? "warn" : "good",
  oxygen: (v: number): StatusLevel =>
    v < PARAM_RANGES.oxygen.danger[0] ? "danger" : v < PARAM_RANGES.oxygen.good[0] ? "warn" : "good",
  pH: (v: number): StatusLevel =>
    v < PARAM_RANGES.pH.danger[0] || v > PARAM_RANGES.pH.danger[1] ? "danger" : v < PARAM_RANGES.pH.good[0] || v > PARAM_RANGES.pH.good[1] ? "warn" : "good",
  fishHealth: (v: number): StatusLevel => (v < 20 ? "danger" : v < 50 ? "warn" : "good"),
};

const FISH_TYPES = [
  { name: "بلطي (Tilapia)", color: "#f97316", darkColor: "#ea580c", tempMin: 22, tempMax: 32 },
  { name: "مشط (Perch)", color: "#8b5cf6", darkColor: "#7c3aed", tempMin: 18, tempMax: 28 },
];

const PLANT_TYPES = [
  { name: "خس", color: "#22c55e" },
  { name: "نعناع", color: "#16a34a" },
  { name: "ريحان", color: "#059669" },
];

export const AquaponicsCycleSim = () => {
  const [fishFeed, setFishFeed] = useState(5);
  const [plantCount, setPlantCount] = useState(7);
  const [waterTemp, setWaterTemp] = useState(26);
  const [selectedFish, setSelectedFish] = useState(0);
  const [selectedPlant, setSelectedPlant] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [waterChanged, setWaterChanged] = useState(false);
  const [bacteriaBoost, setBacteriaBoost] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const waterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bacteriaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fish = FISH_TYPES[selectedFish];
  const biofilterSize = fishFeed * 1.5 + (bacteriaBoost ? 8 : 0);
  const ratio = plantCount / Math.max(1, fishFeed);
  const estimatedFish = Math.round(fishFeed * 30);

  const tempComfort = Math.min(1, Math.max(0.3,
    1 - Math.max(0, fish.tempMin - waterTemp, waterTemp - fish.tempMax) / 10
  ));

  // Simplified steady-state nitrogen cascade:
  // feed -> TAN -> ammonia -> nitrite -> nitrate -> plant uptake (plants take nitrate, not ammonia)
  const biofilterEfficiency = Math.min(0.92, Math.max(0.35,
    0.74 + (bacteriaBoost ? 0.08 : 0)
    - Math.max(0, fishFeed - 5) * 0.048
    - Math.max(0, waterTemp - 30) * 0.01
  ));
  const tanProduction = fishFeed * 10;
  const rawAmmonia = Math.min(100, Math.max(0, tanProduction * (1 - biofilterEfficiency)));
  const oxidizedNitrogen = Math.max(0, tanProduction - rawAmmonia);
  const nitriteConversion = Math.min(0.92, Math.max(0.35,
    0.78 + (bacteriaBoost ? 0.12 : 0)
    - Math.max(0, fishFeed - 5) * 0.06
    - Math.max(0, waterTemp - 30) * 0.02
  ));
  const rawNitrite = oxidizedNitrogen * (1 - nitriteConversion);
  const rawNitrate = Math.max(0, oxidizedNitrogen * nitriteConversion * 2 - plantCount * 2.5);

  // Water exchange dilutes dissolved nutrients proportionally (it does not add nitrate).
  const dilution = waterChanged ? 0.6 : 1;
  const ammoniaLevel = Math.min(100, rawAmmonia * dilution);
  const nitriteLevel = Math.min(100, rawNitrite * dilution);
  const nitrateLevel = Math.min(100, rawNitrate * dilution);

  // pH: nitrification/acidification from accumulated N lowers pH; dense plant photosynthesis
  // (CO2 uptake) raises it. Extreme settings reach <5.5 or >8.5.
  const pH = Math.min(9, Math.max(5,
    7.2
    - (ammoniaLevel / 100) * 2.35
    - (nitriteLevel / 100) * 1.2
    - (nitrateLevel / 100) * 0.9
    + (plantCount / 10) * 1.6
  ));
  // DO (relative index): warm water holds less O2; respiration from feed load, ammonia and nitrite
  // consumes it; plants add O2. Extreme heat + max feed + 1 plant reaches hazardous <25%.
  const oxygenLevel = Math.min(100, Math.max(8,
    108 - (waterTemp - 15) * 2.8 + plantCount * 1.0 - ammoniaLevel * 0.28 - nitriteLevel * 0.15 - fishFeed * 1.0
  ));

  const fishHealth = Math.min(100, Math.max(5,
    (ammoniaLevel >= 40 ? 30 : 100) *
    (pH < 6 || pH > 8 ? 0.6 : 1) *
    (oxygenLevel < 40 ? 0.4 : 1) *
    (nitriteLevel > 25 ? 0.5 : 1) *
    tempComfort
  ));

  const plantHealth = Math.min(100, Math.max(5,
    nitrateLevel < 10 ? Math.max(20, nitrateLevel * 5) : nitrateLevel > 80 ? 70 : 95
  ));

  const levels: Record<"ammonia" | "nitrite" | "nitrate" | "pH" | "oxygen" | "fishHealth", StatusLevel> = {
    ammonia: metricLevels.ammonia(ammoniaLevel),
    nitrite: metricLevels.nitrite(nitriteLevel),
    nitrate: metricLevels.nitrate(nitrateLevel),
    pH: metricLevels.pH(pH),
    oxygen: metricLevels.oxygen(oxygenLevel),
    fishHealth: metricLevels.fishHealth(fishHealth),
  };
  const levelList = Object.values(levels);
  const isCritical = levelList.includes("danger");
  const isWarning = levelList.includes("warn");
  const criticalReasons = [
    ...(levels.ammonia === "danger" ? [`⚠ الأمونيا ${ammoniaLevel.toFixed(0)}% — سامة للأسماك!`] : []),
    ...(levels.nitrite === "danger" ? [`⚠ النتريت ${nitriteLevel.toFixed(0)}% — يمنع وصول الأكسجين!`] : []),
    ...(levels.nitrate === "danger" ? [`⚠ النترات ${nitrateLevel.toFixed(0)}% — منخفضة جداً وتجوّع النباتات!`] : []),
    ...(levels.pH === "danger" ? [`⚠ pH ${pH.toFixed(1)} — خارج النطاق الآمن (5.5–8.5)!`] : []),
    ...(levels.oxygen === "danger" ? [`⚠ الأكسجين ${oxygenLevel.toFixed(0)}% — نقص أكسجين حاد (الأسماك تختنق)!`] : []),
    ...(levels.fishHealth === "danger" ? [`⚠ صحة الأسماك ${fishHealth.toFixed(0)}% — إجهاد مركّب (حرارة ${waterTemp}°م، O₂ ${oxygenLevel.toFixed(0)}%، NO₂ ${nitriteLevel.toFixed(0)}%).`] : []),
  ];
  const isEquilibrium = !isCritical && !isWarning &&
    nitrateLevel >= 20 && nitrateLevel <= PARAM_RANGES.nitrate.good[1] &&
    fishHealth > 70 && plantHealth > 70 &&
    ratio >= 1.2 && ratio <= 1.8;

  const toneCard = (level: StatusLevel) =>
    level === "danger"
      ? "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700/50"
      : level === "warn"
        ? "bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700/50"
        : "bg-teal-50 dark:bg-teal-900/30 border-teal-200 dark:border-teal-700/50";
  const toneValue = (level: StatusLevel) =>
    level === "danger"
      ? "text-red-700 dark:text-red-300"
      : level === "warn"
        ? "text-amber-700 dark:text-amber-300"
        : "text-teal-700 dark:text-teal-300";
  const toneFill = (level: StatusLevel) => (level === "danger" ? "#ef4444" : level === "warn" ? "#f59e0b" : "#22c55e");

  const waterColor = isCritical ? "#ef4444" : isWarning ? "#f59e0b" : pH > 7.5 ? "#0ea5e9" : "#06b6d4";
  const waterOpacity = isCritical ? 0.5 : isWarning ? 0.35 : 0.25;

  const getStatus = () => {
    if (isCritical) return { label: "🔴 حالة حرجة!", color: "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700", pulse: true };
    if (isWarning && !isEquilibrium) return { label: "🟡 تحذير", color: "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700", pulse: false };
    if (isEquilibrium) return { label: "🟢 متوازن تماماً", color: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700", pulse: false };
    return { label: "🔵 غير مستقر", color: "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700", pulse: false };
  };
  const status = getStatus();

  const toggleAutoPlay = useCallback(() => {
    setIsAutoPlay((prev) => !prev);
  }, []);

  useEffect(() => {
    if (isAutoPlay) {
      intervalRef.current = setInterval(() => {
        setFishFeed((f) => {
          const delta = Math.random() * 0.6 - 0.2;
          return Math.min(10, Math.max(1, Math.round((f + delta) * 10) / 10));
        });
        setPlantCount((p) => {
          const delta = Math.random() * 0.8 - 0.1;
          return Math.min(10, Math.max(1, Math.round((p + delta) * 10) / 10));
        });
      }, 3000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isAutoPlay]);

  useEffect(() => {
    return () => {
      if (waterTimerRef.current) clearTimeout(waterTimerRef.current);
      if (bacteriaTimerRef.current) clearTimeout(bacteriaTimerRef.current);
    };
  }, []);

  const handleEmergency = useCallback((action: string) => {
    if (action === "waterChange") {
      setWaterChanged(true);
      if (waterTimerRef.current) clearTimeout(waterTimerRef.current);
      waterTimerRef.current = setTimeout(() => {
        setWaterChanged(false);
        waterTimerRef.current = null;
      }, 8000);
    } else if (action === "boostBacteria") {
      setBacteriaBoost(true);
      if (bacteriaTimerRef.current) clearTimeout(bacteriaTimerRef.current);
      bacteriaTimerRef.current = setTimeout(() => {
        setBacteriaBoost(false);
        bacteriaTimerRef.current = null;
      }, 12000);
    } else if (action === "reduceFeed") {
      setFishFeed((f) => Math.max(1, Math.round(f / 2)));
    }
  }, []);

  const resetSim = useCallback(() => {
    setFishFeed(5);
    setPlantCount(7);
    setWaterTemp(26);
    setSelectedFish(0);
    setSelectedPlant(0);
    setIsAutoPlay(false);
    setWaterChanged(false);
    setBacteriaBoost(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (waterTimerRef.current) clearTimeout(waterTimerRef.current);
    if (bacteriaTimerRef.current) clearTimeout(bacteriaTimerRef.current);
    waterTimerRef.current = null;
    bacteriaTimerRef.current = null;
  }, []);

  const flowParticles = Array.from({ length: 12 }).map((_, i) => ({
    id: i,
    delay: i * 0.35,
    duration: 2.5 + (i % 4) * 0.8,
  }));

  const fishCount = Math.min(6, Math.max(1, Math.round(fishFeed * 0.8)));
  const plantSvgCount = Math.min(6, plantCount);

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-teal-200 dark:border-teal-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-2xl shadow-lg shadow-teal-200/50">
              <Fish className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                أكوابونيك — نظام شبه مغلق
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">تدوير شبه مغلق: سمك + علف ↔ بكتيريا ↔ نبات (مع مكمّلات)</p>
            </div>
          </div>
          <motion.div
            className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2 flex items-center gap-1.5", status.color)}
            animate={status.pulse ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {status.pulse && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />}
            {status.label}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري المطور ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative [--svg-sky:#f0fdfa] dark:[--svg-sky:#112a2a] [--svg-panel:#ffffff] dark:[--svg-panel:#0f172a] [--svg-panel-green:#f0fdf4] dark:[--svg-panel-green:#12301f] [--svg-tank:#e0f2fe] dark:[--svg-tank:#0c4a6e] [--svg-filter:#ecfdf5] dark:[--svg-filter:#0f2e26] [--svg-ink:#334155] dark:[--svg-ink:#e2e8f0] [--svg-muted:#475569] dark:[--svg-muted:#cbd5e1] [--svg-accent:#0369a1] dark:[--svg-accent:#7dd3fc] [--svg-strong:#0f766e] dark:[--svg-strong:#5eead4] [--svg-track:#e2e8f0] dark:[--svg-track:#334155] [--svg-good:#15803d] dark:[--svg-good:#86efac] [--svg-bad:#b91c1c] dark:[--svg-bad:#fca5a5]">
            <svg viewBox="0 0 260 320" className="w-full h-full" role="img" aria-label="مخطط دورة الأكوابونيك: حوض الأسماك والفلتر الحيوي وأحواض النباتات ومؤشرات الماء">
              <title>دورة الأكوابونيك: السمك، الفلتر الحيوي، النباتات ومؤشرات جودة الماء</title>
              <defs>
                <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={waterColor} stopOpacity={waterOpacity} />
                  <stop offset="100%" stopColor={waterColor} stopOpacity={waterOpacity + 0.15} />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="softGlow">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="260" height="320" fill="var(--svg-sky)" rx="12" />

              {/* === حوض الأسماك === */}
              <g transform="translate(15, 15)">
                <rect x="0" y="20" width="95" height="75" rx="8" fill="var(--svg-tank)" stroke="#0ea5e9" strokeWidth="1.5" />
                <rect x="3" y="23" width="89" height="69" rx="6" fill="url(#waterGrad)" />
                <rect x="0" y="20" width="95" height="75" rx="8" fill="none" stroke={waterColor} strokeWidth="2" opacity="0.3" />

                <text x="47" y="14" textAnchor="middle" fontSize="8" fill="var(--svg-accent)" fontWeight="bold">حوض الأسماك</text>
                <text x="47" y="107" textAnchor="middle" fontSize="6.5" fill={waterColor === "#ef4444" ? "var(--svg-bad)" : "var(--svg-accent)"}>{waterTemp}°C</text>
                <text x="47" y="117" textAnchor="middle" fontSize="5" fill="var(--svg-muted)">≈{estimatedFish} سمكة تقديرية</text>

                <AnimatePresence>
                  {waterChanged && (
                    <motion.rect
                      x="3" y="23" width="89" height="69" rx="6"
                      fill="#0ea5e9" opacity="0.3"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.4, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 3, repeat: 2 }}
                    />
                  )}
                </AnimatePresence>

                {Array.from({ length: fishCount }).map((_, fi) => {
                  const baseY = 45 + (fi % 3) * 12;
                  const baseX = 15 + fi * 13;
                  return (
                    <motion.g
                      key={`fish-${fi}`}
                      animate={{
                        x: [0, 35, 0],
                        y: [0, fi % 2 === 0 ? 5 : -5, 0],
                      }}
                      transition={{ duration: 3 + fi * 0.5, repeat: Infinity, ease: "easeInOut", delay: fi * 0.3 }}
                    >
                      <ellipse cx={baseX} cy={baseY} rx="9" ry="4.5" fill={fishHealth > 50 ? FISH_TYPES[selectedFish].color : "#6b7280"} />
                      <polygon points={`${baseX + 9},${baseY} ${baseX + 14},${baseY - 4} ${baseX + 14},${baseY + 4}`} fill={fishHealth > 50 ? FISH_TYPES[selectedFish].darkColor : "#4b5563"} />
                      <circle cx={baseX - 4} cy={baseY - 1.5} r="1.5" fill={fishHealth > 30 ? "#1e293b" : "#94a3b8"} />
                      {fishHealth < 30 && (
                        <line x1={baseX - 2} y1={baseY - 3} x2={baseX - 6} y2={baseY + 1} stroke="#ef4444" strokeWidth="1" />
                      )}
                    </motion.g>
                  );
                })}

                {bacteriaBoost && (
                  <motion.g opacity="0.6">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <motion.circle
                        key={`extra-bac-${i}`}
                        cx={20 + i * 15}
                        cy={70 + (i % 2) * 8}
                        r="2"
                        fill="#10b981"
                        initial={{ opacity: 0.4 }}
                        animate={{ opacity: [0.4, 0.8, 0.4] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </motion.g>
                )}

                {Array.from({ length: 4 }).map((_, i) => (
                  <motion.circle
                    key={`bub-${i}`}
                    cx={20 + i * 22}
                    cy={88}
                    r="2"
                    fill="var(--svg-panel)" opacity="0.5"
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: [0.5, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.5 }}
                  />
                ))}
              </g>

              {/* === أنبوب التدفق (سمكة ← فلتر) === */}
              <motion.path d="M110,50 Q122,50 125,65 Q128,80 140,85" stroke="#94a3b8" strokeWidth="5" fill="none" strokeLinecap="round" />
              {flowParticles.slice(0, 3).map((p) => (
                <motion.circle
                  key={`fp1-${p.id}`}
                  r="2.5" fill={waterColor}
                  opacity="0.8"
                  initial={{ x: 110, y: 50 }}
                  animate={{ x: [110, 122, 125, 140], y: [50, 50, 80, 85] }}
                  transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "linear" }}
                />
              ))}

              {/* === الفلتر البكتيري (ثلاثي المراحل) === */}
              <g transform="translate(140, 60)">
                <rect x="0" y="0" width="70" height="55" rx="8" fill="var(--svg-filter)" stroke="#10b981" strokeWidth="1.5" />
                <rect x="3" y="3" width="64" height="49" rx="6" fill="var(--svg-panel)" opacity="0.35" />

                <text x="35" y="10" textAnchor="middle" fontSize="6.5" fill="var(--svg-strong)" fontWeight="bold">الفلتر الحيوي</text>

                {Array.from({ length: 10 + (bacteriaBoost ? 6 : 0) }).map((_, i) => (
                  <motion.circle
                    key={`bac-${i}`}
                    cx={8 + (i % 5) * 12}
                    cy={17 + Math.floor(i / 5) * 14}
                    r={biofilterSize > 6 ? 2.5 : 1.5}
                    fill={biofilterSize > 6 ? "#059669" : "#d97706"}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}

                <rect x="5" y="47" width={Math.max(2, Math.min(60, (biofilterSize / 20) * 60))} height="4" rx="2" fill={biofilterSize > 6 ? "#10b981" : "#f59e0b"} />
                <text x="35" y="68" textAnchor="middle" fontSize="6.5" fill="var(--svg-muted)">{biofilterSize.toFixed(0)} L</text>
              </g>

              {/* === أنبوب فلتر ← نباتات (مع تفاعل البكتيريا) === */}
              <motion.path d="M210,90 Q215,105 215,130 Q215,155 200,170" stroke="#94a3b8" strokeWidth="5" fill="none" strokeLinecap="round" />

              {/* تأثير تحول الأمونيا → نترات */}
              {ammoniaLevel > 0 && (
                <g>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <motion.text
                      key={`nh3-${i}`}
                      x={205}
                      y={100 + i * 20}
                      fontSize="5"
                      fill={ammoniaLevel >= PARAM_RANGES.ammonia.danger[0] ? "var(--svg-bad)" : "var(--svg-good)"}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.8, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
                    >
                      {ammoniaLevel > 40 ? "NH₃→NO₂→NO₃" : "نترتة✓"}
                    </motion.text>
                  ))}
                </g>
              )}

              {flowParticles.slice(3, 7).map((p) => (
                <motion.circle
                  key={`fp2-${p.id}`}
                  r="2.5"
                  fill="#10b981"
                  opacity="0.7"
                  initial={{ x: 210, y: 90 }}
                  animate={{ x: [210, 215, 215, 200], y: [90, 105, 130, 170] }}
                  transition={{ duration: p.duration + 0.5, repeat: Infinity, delay: p.delay, ease: "linear" }}
                />
              ))}

              {/* === أحواض النباتات === */}
              <g transform="translate(80, 175)">
                <rect x="0" y="0" width="175" height="70" rx="10" fill="var(--svg-panel-green)" stroke="#22c55e" strokeWidth="1.5" />
                <rect x="3" y="22" width="169" height="45" rx="6" fill="var(--svg-track)" opacity="0.4" />

                <text x="87" y="16" textAnchor="middle" fontSize="8" fill="var(--svg-strong)" fontWeight="bold">أحواض النباتات ({PLANT_TYPES[selectedPlant].name})</text>

                {Array.from({ length: plantSvgCount }).map((_, i) => (
                  <g key={`plant-${i}`} transform={`translate(${15 + i * 26}, 14)`}>
                    <rect x="-1" y="-10" width="2" height="14" fill="#16a34a" rx="0.5" />
                    <motion.path
                      d={plantHealth > 40
                        ? "M0,-10 Q-7,-18 -9,-10"
                        : "M0,-10 Q-4,-12 -5,-10"}
                      fill={plantHealth > 40 ? PLANT_TYPES[selectedPlant].color : "#fde047"}
                      animate={{ scale: plantHealth > 40 ? 1 : 0.6 }}
                    />
                    <motion.path
                      d={plantHealth > 40
                        ? "M0,-8 Q7,-17 9,-8"
                        : "M0,-8 Q4,-11 5,-8"}
                      fill={plantHealth > 40 ? PLANT_TYPES[selectedPlant].color : "#fde047"}
                      animate={{ scale: plantHealth > 40 ? 1 : 0.6 }}
                    />
                    {plantHealth > 70 && (
                      <motion.circle
                        cx="0" cy="-6" r="1.5" fill="#fbbf24"
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                      />
                    )}
                  </g>
                ))}

                {Array.from({ length: 2 }).map((_, i) => (
                  <motion.circle
                    key={`root-${i}`}
                    cx={20 + i * 130}
                    cy={80}
                    r="1.5"
                    fill="#0ea5e9"
                    opacity="0.5"
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: [0.5, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 1.5 }}
                  />
                ))}
              </g>

              {/* === أنبوب العودة (نباتات ← سمكة) — بالماء النظيف === */}
              <motion.path
                d="M85,245 Q60,245 55,220 Q50,195 55,165 Q60,135 80,110"
                stroke="#0ea5e9"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="4 3"
                opacity="0.6"
              />
              {flowParticles.slice(7).map((p) => (
                <motion.circle
                  key={`fp3-${p.id}`}
                  r="2"
                  fill="#0ea5e9"
                  opacity="0.5"
                  initial={{ x: 85, y: 245 }}
                  animate={{ x: [85, 60, 55, 55, 80], y: [245, 245, 220, 165, 110] }}
                  transition={{ duration: p.duration + 1.5, repeat: Infinity, delay: p.delay, ease: "linear" }}
                />
              ))}

              {/* === مؤشرات حية صغيرة === */}
              <g transform="translate(5, 260)">
                <rect x="0" y="0" width="250" height="50" rx="8" fill="var(--svg-panel)" opacity="0.95" stroke="var(--svg-track)" strokeWidth="1" />

                <text x="10" y="14" fontSize="6" fill="var(--svg-muted)">pH</text>
                <rect x="10" y="18" width="40" height="6" rx="3" fill="var(--svg-track)" />
                <rect x="10" y="18" width={Math.max(2, Math.min(40, ((pH - 5) / 5) * 40))} height="6" rx="3" fill={toneFill(levels.pH)} />
                <text x="54" y="22" fontSize="6" fontFamily="monospace" fill="var(--svg-ink)">{pH.toFixed(1)}</text>

                <text x="90" y="14" fontSize="6" fill="var(--svg-muted)">O₂</text>
                <rect x="90" y="18" width="40" height="6" rx="3" fill="var(--svg-track)" />
                <rect x="90" y="18" width={Math.max(2, Math.min(40, (oxygenLevel / 100) * 40))} height="6" rx="3" fill={toneFill(levels.oxygen)} />
                <text x="134" y="22" fontSize="6" fontFamily="monospace" fill="var(--svg-ink)">{oxygenLevel.toFixed(0)}%</text>

                <text x="160" y="14" fontSize="6" fill="var(--svg-muted)">NH₃</text>
                <rect x="160" y="18" width="40" height="6" rx="3" fill="var(--svg-track)" />
                <rect x="160" y="18" width={Math.max(2, Math.min(40, (ammoniaLevel / 100) * 40))} height="6" rx="3" fill={toneFill(levels.ammonia)} />
                <text x="204" y="22" fontSize="6" fontFamily="monospace" fill="var(--svg-ink)">{ammoniaLevel.toFixed(0)}%</text>

                <text x="10" y="40" fontSize="6" fill="var(--svg-muted)">NO₂</text>
                <rect x="10" y="44" width="40" height="6" rx="3" fill="var(--svg-track)" />
                <rect x="10" y="44" width={Math.max(2, Math.min(40, (nitriteLevel / 100) * 40))} height="6" rx="3" fill={toneFill(levels.nitrite)} />
                <text x="54" y="48" fontSize="6" fontFamily="monospace" fill="var(--svg-ink)">{nitriteLevel.toFixed(0)}%</text>

                <text x="90" y="40" fontSize="6" fill="var(--svg-muted)">NO₃</text>
                <rect x="90" y="44" width="40" height="6" rx="3" fill="var(--svg-track)" />
                <rect x="90" y="44" width={Math.max(2, Math.min(40, (nitrateLevel / 100) * 40))} height="6" rx="3" fill={toneFill(levels.nitrate)} />
                <text x="134" y="48" fontSize="6" fontFamily="monospace" fill="var(--svg-ink)">{nitrateLevel.toFixed(0)}%</text>

                <text x="160" y="40" fontSize="6" fill="var(--svg-muted)">صحة السمك</text>
                <rect x="160" y="44" width="40" height="6" rx="3" fill="var(--svg-track)" />
                <rect x="160" y="44" width={Math.max(2, Math.min(40, (fishHealth / 100) * 40))} height="6" rx="3" fill={toneFill(levels.fishHealth)} />
                <text x="204" y="48" fontSize="6" fontFamily="monospace" fill="var(--svg-ink)">{fishHealth.toFixed(0)}%</text>
              </g>

              {/* تأثير التحذير على كامل المشهد */}
              <AnimatePresence>
                {isCritical && (
                  <motion.rect
                    x="0" y="0" width="260" height="320" rx="12"
                    fill="none" stroke="#ef4444" strokeWidth="3" opacity="0.4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.2, 0.5, 0.2] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                )}
              </AnimatePresence>
            </svg>
          </div>

          {/* ===== لوحة التحكم المطورة ===== */}
          <div className="flex-1 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Slider
                label="كمية علف الأسماك"
                aria-label="كمية علف الأسماك"
                value={fishFeed}
                min={1}
                max={10}
                unit="كجم/يوم"
                color={ammoniaLevel > 50 ? "rose" : "amber"}
                onChange={(e) => setFishFeed(Number(e.target.value))}
              />
              <Slider
                label="عدد النباتات"
                aria-label="عدد النباتات"
                value={plantCount}
                min={1}
                max={10}
                unit="نبتة"
                color={nitrateLevel < 10 ? "rose" : "emerald"}
                onChange={(e) => setPlantCount(Number(e.target.value))}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Slider
                label="درجة حرارة الماء"
                aria-label="درجة حرارة الماء"
                value={waterTemp}
                min={15}
                max={35}
                unit="°C"
                color={tempComfort < 0.7 ? "rose" : "blue"}
                onChange={(e) => setWaterTemp(Number(e.target.value))}
              />
              <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-3">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-2">نوع السمك</span>
                <div className="flex gap-1">
                  {FISH_TYPES.map((f, i) => (
                    <button
                      key={f.name}
                      onClick={() => setSelectedFish(i)}
                      aria-pressed={selectedFish === i}
                      className={cn(
                        "flex-1 py-2 rounded-lg text-xs font-bold border-2 transition-all",
                        selectedFish === i
                          ? "bg-teal-50 dark:bg-teal-900/40 border-teal-400 text-teal-800 dark:text-teal-200"
                          : "bg-slate-50 dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-400"
                      )}
                    >
                      {f.name.split("(")[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1 px-1">نوع النبات</span>
              <div className="flex gap-1">
                {PLANT_TYPES.map((p, i) => (
                  <button
                    key={p.name}
                    onClick={() => setSelectedPlant(i)}
                    aria-pressed={selectedPlant === i}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-xs font-bold border-2 transition-all",
                      selectedPlant === i
                        ? "bg-teal-50 dark:bg-teal-900/40 border-teal-400 text-teal-800 dark:text-teal-200"
                        : "bg-slate-50 dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-400"
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              <div className={cn("rounded-lg p-2 border", toneCard(levels.ammonia))}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                  <Droplets size={10} className="text-red-700 dark:text-red-400" /> NH₃
                </div>
                <div className={cn("text-base font-black font-mono", toneValue(levels.ammonia))}>
                  {ammoniaLevel.toFixed(0)}
                </div>
              </div>
              <div className={cn("rounded-lg p-2 border", toneCard(levels.nitrite))}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                  <FlaskConical size={10} className="text-orange-700 dark:text-orange-400" /> NO₂
                </div>
                <div className={cn("text-base font-black font-mono", toneValue(levels.nitrite))}>
                  {nitriteLevel.toFixed(0)}
                </div>
              </div>
              <div className={cn("rounded-lg p-2 border", toneCard(levels.nitrate))}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                  <Sprout size={10} className="text-emerald-700 dark:text-emerald-400" /> NO₃
                </div>
                <div className={cn("text-base font-black font-mono", toneValue(levels.nitrate))}>
                  {nitrateLevel.toFixed(0)}
                </div>
              </div>
              <div className={cn("rounded-lg p-2 border", toneCard(levels.pH))}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                  <Thermometer size={10} className="text-purple-700 dark:text-purple-400" /> pH
                </div>
                <div className={cn("text-base font-black font-mono", toneValue(levels.pH))}>
                  {pH.toFixed(1)}
                </div>
              </div>
              <div className={cn("rounded-lg p-2 border", toneCard(levels.oxygen))}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                  <Wind size={10} className="text-blue-700 dark:text-blue-400" /> O₂
                </div>
                <div className={cn("text-base font-black font-mono", toneValue(levels.oxygen))}>
                  {oxygenLevel.toFixed(0)}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className={cn("rounded-xl p-3 border", toneCard(levels.fishHealth))}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Heart size={12} className={toneValue(levels.fishHealth)} /> صحة الأسماك
                </div>
                <div className={cn("text-lg font-black font-mono", toneValue(levels.fishHealth))}>
                  {fishHealth.toFixed(0)}%
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full mt-1 overflow-hidden">
                  <motion.div className={cn("h-full rounded-full", fishHealth > 70 ? "bg-emerald-500" : fishHealth > 40 ? "bg-amber-500" : "bg-red-500")}
                    initial={{ width: `${fishHealth}%` }} animate={{ width: `${fishHealth}%` }} transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
              <div className={cn("rounded-xl p-3 border", plantHealth > 70 ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700/50" : plantHealth > 40 ? "bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700/50" : "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700/50")}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Sprout size={12} className={plantHealth > 70 ? "text-emerald-700 dark:text-emerald-400" : "text-yellow-700 dark:text-yellow-400"} /> صحة النباتات
                </div>
                <div className={cn("text-lg font-black font-mono", plantHealth > 70 ? "text-emerald-700 dark:text-emerald-300" : plantHealth > 40 ? "text-amber-700 dark:text-amber-300" : "text-red-700 dark:text-red-300")}>
                  {plantHealth.toFixed(0)}%
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full mt-1 overflow-hidden">
                  <motion.div className={cn("h-full rounded-full", plantHealth > 70 ? "bg-emerald-500" : plantHealth > 40 ? "bg-amber-500" : "bg-red-500")}
                    initial={{ width: `${plantHealth}%` }} animate={{ width: `${plantHealth}%` }} transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
            </div>

            {/* أزرار الطوارئ */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleEmergency("waterChange")}
                disabled={waterChanged}
                className={cn(
                  "py-2 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-xs",
                  waterChanged
                    ? "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 cursor-not-allowed"
                    : "bg-blue-700 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-800 text-white shadow-md shadow-blue-200"
                )}
              >
                <Droplets size={14} />
                تغيير الماء (طارئ)
              </button>
              <button
                onClick={() => handleEmergency("boostBacteria")}
                disabled={bacteriaBoost}
                className={cn(
                  "py-2 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-xs",
                  bacteriaBoost
                    ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 cursor-not-allowed"
                    : "bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-800 text-white shadow-md shadow-emerald-200"
                )}
              >
                <FlaskConical size={14} />
                تعزيز البكتيريا
              </button>
            </div>
            <button
              onClick={() => handleEmergency("reduceFeed")}
              disabled={fishFeed <= 1}
              className={cn("w-full py-1.5 rounded-xl font-bold text-xs transition-all active:scale-[0.97] shadow-md flex items-center justify-center gap-1.5 text-white", fishFeed <= 1 ? "bg-slate-300 dark:bg-slate-600 text-slate-600 dark:text-slate-300 cursor-not-allowed" : "bg-amber-700 hover:bg-amber-800 dark:bg-amber-700 dark:hover:bg-amber-800")}
            >
              <Ban size={14} />
              تقليص العلف للنصف (حتى الاستقرار)
            </button>

            <div className="flex gap-2">
              <button
                onClick={toggleAutoPlay}
                aria-pressed={isAutoPlay}
                className={cn(
                  "flex-1 py-2 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-xs",
                  isAutoPlay
                    ? "bg-rose-700 hover:bg-rose-800 dark:bg-rose-700 text-white shadow-md"
                    : "bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-700 text-white shadow-md"
                )}
              >
                {isAutoPlay ? <Pause size={14} /> : <Play size={14} />}
                {isAutoPlay ? "إيقاف المحاكاة" : "تشغيل تلقائي (Auto)"}
              </button>
              <button
                onClick={resetSim}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center gap-1.5"
              >
                <RotateCcw size={14} />
                إعادة
              </button>
            </div>

            {/* التشخيص الذكي */}
            <motion.div
              key={`aq-${fishFeed}-${plantCount}-${waterTemp}-${pH.toFixed(1)}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isCritical ? (
                <Alert type="danger" title="🚨 حالة حرجة — تدخل فوري مطلوب!">
                  {criticalReasons.join(" ")}
                  {" "}الحل: استخدم أزرار الطوارئ (تغيير الماء فوراً + تعزيز البكتيريا) ثم اضبط العلف والنباتات.
                </Alert>
              ) : isWarning ? (
                <Alert type="warning" title="⚠ تحذير — مؤشرات خارج النطاق الأمثل">
                  {ammoniaLevel >= PARAM_RANGES.ammonia.warn[0] ? `الأمونيا ${ammoniaLevel.toFixed(0)}% — قلّل العلف أو حسّن الفلتر الحيوي. ` : ""}
                  {nitriteLevel >= PARAM_RANGES.nitrite.warn[0] ? `النتريت ${nitriteLevel.toFixed(0)}% — البكتيريا لا تستطيع مواكبة التحويل. ` : ""}
                  {(pH < PARAM_RANGES.pH.good[0] || pH > PARAM_RANGES.pH.good[1]) ? `pH ${pH.toFixed(1)} — يؤثر على صحة الأسماك. ` : ""}
                  {oxygenLevel < PARAM_RANGES.oxygen.good[0] ? `الأكسجين ${oxygenLevel.toFixed(0)}% — انخفاض. ` : ""}
                  {levels.nitrate === "warn" ? (nitrateLevel < PARAM_RANGES.nitrate.good[0] ? `النترات ${nitrateLevel.toFixed(0)}% — منخفضة (تجويع النباتات). ` : `النترات ${nitrateLevel.toFixed(0)}% — مرتفعة (قد تحتاج نباتات أكثر أو تبديل ماء). `) : ""}
                  {levels.fishHealth === "warn" ? `صحة الأسماك ${fishHealth.toFixed(0)}% — إجهاد حراري/بيئي (حرارة الماء ${waterTemp}°م). ` : ""}
                  النسبة الحالية: علف {fishFeed} : نباتات {plantCount} = 1:{ratio.toFixed(1)}. الهدف التقريبي 1:1.5 (نباتات أكثر تمتص نترات أكثر).
                </Alert>
              ) : isEquilibrium ? (
                <Alert type="success" title="✅ توازن مثالي — النظام مستقر">
                  جميع المؤشرات في النطاق الأخضر! الأمونيا عند {ammoniaLevel.toFixed(0)}% (آمن)، pH {pH.toFixed(1)}، الأكسجين {oxygenLevel.toFixed(0)}%. الأسماك سعيدة ({fishHealth.toFixed(0)}%) والنباتات خضراء ({plantHealth.toFixed(0)}%). نظام متوازن تقريبياً — ما زال يحتاج علفاً ومكمّلات (حديد/بوتاسيوم/كالسيوم) وتعويض التبخر.
                </Alert>
              ) : (
                <Alert type="info" title="ℹ نظام غير مستقر">
                  النسبة: علف {fishFeed} : نباتات {plantCount} = 1:{ratio.toFixed(1)}. الهدف ~1:1.5: زيادة النباتات تخفض النترات، وزيادة العلف ترفعها (ورفع الأمونيا). اضبط ببطء حتى تدخل النطاق الأخضر.
                </Alert>
              )}
            </motion.div>

            {/* تلميحات قصيرة */}
            {isEquilibrium && (
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 border border-emerald-200 dark:border-emerald-700/50 rounded-xl p-2 text-center text-xs text-emerald-800 dark:text-emerald-200 font-bold">
                💡 نصيحة: النظام المتوازن يقلّل تبديل الماء ويقلّل الحاجة للأسمدة، لكنه ليس مغلقاً تماماً: يحتاج علفاً ومكمّلات ومراقبة.
              </div>
            )}
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              نموذج توضيحي: المؤشرات نسبية 0–100 لتبسيط المسار (علف → أمونيا → نتريت → نترات → نبات)، وليست تراكيز mg/L فعلية.
              كل كجم علف/يوم يقابل تقريباً 25–40 سمكة بلطي (~300 غ)؛ رموز السمك في الرسم تمثيلية.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
