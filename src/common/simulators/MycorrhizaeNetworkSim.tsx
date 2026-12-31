import { useState, useCallback, useRef, useEffect } from "react";
import {
  Trees,
  Tractor,
  FlaskConical,
  Timer,
  Zap,
  DollarSign,
  Sprout,
  Leaf,
  CloudRain,
  RotateCcw,
  BarChart3,
  Wind,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

type NetworkState = "intact" | "severed" | "recovering";

// Deterministic pseudo-random value in [0,1) for stable decorative motion.
const pseudoRandom = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

interface TillageEvent {
  id: number;
  time: number;
}

export const MycorrhizaeNetworkSim = () => {
  const [networkState, setNetworkState] = useState<NetworkState>("intact");
  const [recoveryMonths, setRecoveryMonths] = useState(6);
  const [fertilizerApplied, setFertilizerApplied] = useState(false);
  const [totalFertilizerCost, setTotalFertilizerCost] = useState(0);
  const [fertilizerCount, setFertilizerCount] = useState(0);
  const [isPlowing, setIsPlowing] = useState(false);
  const [hasCoverCrop, setHasCoverCrop] = useState(false);
  const [hasCompost, setHasCompost] = useState(false);
  const [simYears, setSimYears] = useState(0);
  const [tillageEvents, setTillageEvents] = useState<TillageEvent[]>([]);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [showCarbon, setShowCarbon] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const plowTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fertilizerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const simYearsRef = useRef(0);
  const networkStateRef = useRef<NetworkState>("intact");

  useEffect(() => { simYearsRef.current = simYears; }, [simYears]);
  useEffect(() => { networkStateRef.current = networkState; }, [networkState]);

  // Intact targets and severed baselines; recovery interpolates between them.
  const intactAbsorption = Math.min(100, 92 + (hasCoverCrop ? 8 : 0) + (hasCompost ? 5 : 0));
  const severedAbsorption = Math.max(15, 30 - tillageEvents.length * 5);
  const intactSOM = Math.min(100, 55 + simYears * 2 + (hasCoverCrop ? 20 : 0) + (hasCompost ? 15 : 0));
  const severedSOM = Math.max(10, 55 - tillageEvents.length * 10 - Math.floor(simYears * 3));
  const intactCarbon = Math.min(100, 40 + simYears * 3 + (hasCoverCrop ? 25 : 0));
  const severedCarbon = Math.max(0, 40 - tillageEvents.length * 15);
  const severedYield = Math.max(10, 40 - tillageEvents.length * 5);

  // Full recovery needs 18 months by default; cover crop (-6) and compost (-4) speed it up.
  const monthsToRecover = Math.max(6, 18 - (hasCoverCrop ? 6 : 0) - (hasCompost ? 4 : 0));
  const recoveryProgress = Math.min(1, recoveryMonths / monthsToRecover);
  const monthsRemaining = Math.max(1, Math.ceil(monthsToRecover - recoveryMonths));
  // At or beyond the recovery threshold, the network behaves as intact (including the UI and yield).
  const effectiveState: NetworkState =
    networkState === "recovering" && recoveryProgress >= 1 ? "intact" : networkState;

  const absorptionEfficiency = Math.round(
    effectiveState === "intact"
      ? intactAbsorption
      : effectiveState === "severed"
        ? severedAbsorption
        : severedAbsorption + (intactAbsorption - severedAbsorption) * recoveryProgress
  );

  const soilOrganicMatter = Math.round(
    effectiveState === "intact"
      ? intactSOM
      : effectiveState === "severed"
        ? severedSOM
        : severedSOM + (intactSOM - severedSOM) * recoveryProgress
  );

  const carbonSequestration = Math.round(
    effectiveState === "intact"
      ? intactCarbon
      : effectiveState === "severed"
        ? severedCarbon
        : severedCarbon + (intactCarbon - severedCarbon) * recoveryProgress
  );

  const waterRetention = Math.min(100, 40 + soilOrganicMatter * 0.4 + (hasCoverCrop ? 15 : 0));

  const isSoilAlive = absorptionEfficiency >= 75 && soilOrganicMatter >= 50;
  const isSoilDamaged = absorptionEfficiency < 40 || soilOrganicMatter < 25;

  const soilHealthScore = Math.round(
    (absorptionEfficiency * 0.3 + soilOrganicMatter * 0.3 + carbonSequestration * 0.2 + waterRetention * 0.2)
  );

  const handleTillage = useCallback(() => {
    if (isPlowing || networkState === "severed") return;
    setIsPlowing(true);
    if (plowTimeoutRef.current) clearTimeout(plowTimeoutRef.current);
    plowTimeoutRef.current = setTimeout(() => {
      setNetworkState("severed");
      setTillageEvents((prev) => [...prev, { id: Date.now(), time: simYears }]);
      setIsPlowing(false);
      plowTimeoutRef.current = null;
    }, 1500);
  }, [isPlowing, networkState, simYears]);

  const handleFertilizer = useCallback(() => {
    if (fertilizerApplied) return;
    setFertilizerApplied(true);
    setTotalFertilizerCost((prev) => prev + 50 + fertilizerCount * 10);
    setFertilizerCount((prev) => prev + 1);
    if (fertilizerTimeoutRef.current) clearTimeout(fertilizerTimeoutRef.current);
    fertilizerTimeoutRef.current = setTimeout(() => {
      setFertilizerApplied(false);
      fertilizerTimeoutRef.current = null;
    }, 2500);
  }, [fertilizerApplied, fertilizerCount]);

  const handleStartRecovery = useCallback(() => {
    if (networkState !== "severed") return;
    setNetworkState("recovering");
  }, [networkState]);

  const resetSim = useCallback(() => {
    setNetworkState("intact");
    networkStateRef.current = "intact";
    setRecoveryMonths(6);
    setFertilizerApplied(false);
    setTotalFertilizerCost(0);
    setFertilizerCount(0);
    setIsPlowing(false);
    setHasCoverCrop(false);
    setHasCompost(false);
    setSimYears(0);
    simYearsRef.current = 0;
    setTillageEvents([]);
    setIsAutoMode(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (plowTimeoutRef.current) clearTimeout(plowTimeoutRef.current);
    if (fertilizerTimeoutRef.current) clearTimeout(fertilizerTimeoutRef.current);
    plowTimeoutRef.current = null;
    fertilizerTimeoutRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (plowTimeoutRef.current) clearTimeout(plowTimeoutRef.current);
      if (fertilizerTimeoutRef.current) clearTimeout(fertilizerTimeoutRef.current);
    };
  }, []);

  /* Auto mode: time passes (0.5 yr per tick); tillage happens every 2 years. */
  useEffect(() => {
    if (!isAutoMode) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      const next = simYearsRef.current + 0.5;
      simYearsRef.current = next;
      setSimYears(next);
      if (Number.isInteger(next) && next % 2 === 0 && networkStateRef.current !== "severed") {
        networkStateRef.current = "severed";
        setNetworkState("severed");
        setTillageEvents((prev) => [...prev, { id: Date.now(), time: next }]);
      }
    }, 4000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isAutoMode]);

  const myceliumNodes = (() => {
    const base = [
      { x: 55, y: 135 }, { x: 70, y: 118 }, { x: 88, y: 125 },
      { x: 62, y: 150 }, { x: 80, y: 142 }, { x: 98, y: 135 },
      { x: 75, y: 165 }, { x: 92, y: 158 }, { x: 108, y: 150 },
      { x: 60, y: 178 }, { x: 85, y: 175 }, { x: 105, y: 168 },
    ];
    if (hasCoverCrop) {
      base.push({ x: 40, y: 155 }, { x: 115, y: 140 });
    }
    return base;
  })();

  const extraEdges = hasCoverCrop ? [[12, 0], [12, 3], [13, 5], [13, 8]] : [];
  const myceliumEdges = [
    [0, 1], [1, 2], [0, 3], [3, 4], [4, 5],
    [3, 6], [6, 7], [7, 8], [1, 4], [2, 5],
    [6, 9], [9, 10], [10, 11], [7, 10], [4, 7],
    [0, 6], [2, 8], [8, 11],
    ...extraEdges,
  ];

  const soilParticles = Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    x: 15 + pseudoRandom(i + 1) * 200,
    y: 115 + pseudoRandom(i + 21) * 150,
    size: 1.5 + pseudoRandom(i + 41) * 2.5,
    delay: pseudoRandom(i + 61) * 4,
    type: i % 4 === 0 ? "phosphorus" : i % 4 === 1 ? "nitrogen" : "water",
  }));

  const getNetworkOpacity = () => {
    if (effectiveState === "intact") return 0.9;
    if (effectiveState === "severed") return 0.15;
    return 0.25 + recoveryProgress * 0.65;
  };

  const getPlantYield = () => {
    const baseYield = effectiveState === "intact"
      ? 100
      : effectiveState === "severed"
        ? severedYield
        : severedYield + (100 - severedYield) * recoveryProgress;
    // Chemical fertilizer can mask symptoms temporarily.
    return Math.min(100, Math.round(baseYield) + (fertilizerApplied ? 5 : 0));
  };

  // Illustrative gross margin = 2000 €/ha; yield loss translates proportionally.
  const CROP_MARGIN_EUR_PER_HA = 2000;
  const getEconomicImpact = () => {
    const yieldLoss = 100 - getPlantYield();
    return Math.round((yieldLoss / 100) * CROP_MARGIN_EUR_PER_HA);
  };

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-amber-200 dark:border-amber-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-yellow-200/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-600 to-yellow-500 rounded-2xl shadow-lg shadow-amber-200/50">
              <Trees className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                شبكة المايكورايزا — الزراعة التجديدية
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">شبكة الإنترنت الفطرية تحت الأرض (Wood Wide Web)</p>
            </div>
          </div>
          <motion.div
            className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2 flex items-center gap-1.5", 
              isSoilAlive ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700" :
              isSoilDamaged ? "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700" :
              "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700")}
          >
            {isSoilAlive ? "🌿 تربة حية" : isSoilDamaged ? "⚠ تربة متضررة" : "🔄 تتعافى"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد الجوفي المتطور ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative [--svg-bg:#fefce8] dark:[--svg-bg:#1e293b] [--svg-panel:#ffffff] dark:[--svg-panel:#0f172a] [--svg-ink:#334155] dark:[--svg-ink:#e2e8f0] [--svg-muted:#475569] dark:[--svg-muted:#cbd5e1] [--svg-border:#cbd5e1] dark:[--svg-border:#475569] [--svg-good:#15803d] dark:[--svg-good:#86efac] [--svg-warn:#b45309] dark:[--svg-warn:#fbbf24] [--svg-bad:#b91c1c] dark:[--svg-bad:#fca5a5]">
            <svg viewBox="0 0 260 340" className="w-full h-full" role="img" aria-label="مقطع تربة يوضح شبكة المايكورايزا بين جذور الأشجار والجذور العارية">
              <title>شبكة المايكورايزا: شجرة متصلة بالشبكة الفطرية وشجرة بجذور عارية</title>
              <defs>
                <radialGradient id="myceliumGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </radialGradient>
                <filter id="myceliumFilter">
                  <feGaussianBlur stdDeviation="1.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="260" height="340" fill="var(--svg-bg)" rx="12" />

              {/* طبقات التربة */}
              <rect x="0" y="95" width="260" height="50" fill="#92400e" opacity="0.08" />
              <rect x="0" y="95" width="260" height="8" fill="#78350f" opacity="0.15" rx="2" />

              {/* الطبقة العضوية (O horizon) */}
              <rect x="0" y="88" width="260" height="12" fill={soilOrganicMatter > 50 ? "#4d7c0f" : "#a16207"} opacity={soilOrganicMatter > 50 ? 0.3 : 0.15} />

              {/* A horizon — الطبقة السطحية */}
              <rect x="0" y="100" width="260" height="60" fill="#92400e" opacity="0.12" />

              {/* B horizon — طبقة تحت السطح */}
              <rect x="0" y="160" width="260" height="80" fill="#78350f" opacity="0.08" />

              {/* C horizon */}
              <rect x="0" y="240" width="260" height="100" fill="#451a03" opacity="0.06" />

              {/* === الشجرة اليسرى (مع المايكورايزا) === */}
              <g transform="translate(55, 20)">
                <rect x="-5" y="15" width="10" height="82" fill="#78350f" rx="3" />
                <path d="M0,25 Q-18,15 -25,28" stroke="#78350f" strokeWidth="4" fill="none" strokeLinecap="round" />
                <path d="M0,38 Q18,28 25,38" stroke="#78350f" strokeWidth="4" fill="none" strokeLinecap="round" />
                <path d="M0,50 Q-15,42 -20,52" stroke="#78350f" strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d="M0,60 Q15,52 20,60" stroke="#78350f" strokeWidth="3" fill="none" strokeLinecap="round" />

                <motion.g animate={{ scale: absorptionEfficiency > 50 ? 1 : 0.6 }}>
                  <circle cx="-25" cy="25" r="14" fill={absorptionEfficiency > 50 ? "#22c55e" : "#fde047"} />
                  <circle cx="25" cy="35" r="12" fill={absorptionEfficiency > 50 ? "#22c55e" : "#fde047"} />
                  <circle cx="-20" cy="48" r="10" fill={absorptionEfficiency > 50 ? "#22c55e" : "#fde047"} />
                  <circle cx="20" cy="56" r="9" fill={absorptionEfficiency > 50 ? "#22c55e" : "#fde047"} />
                </motion.g>

                <path d="M-5,92 Q-18,108 -25,120" stroke="#78350f" strokeWidth="2.5" fill="none" />
                <path d="M5,92 Q18,108 12,125" stroke="#78350f" strokeWidth="2.5" fill="none" />
                <path d="M-3,95 Q-12,112 -18,130" stroke="#78350f" strokeWidth="2" fill="none" />
                <path d="M3,95 Q12,112 15,128" stroke="#78350f" strokeWidth="2" fill="none" />
                <path d="M0,98 Q-8,115 -10,135" stroke="#78350f" strokeWidth="1.5" fill="none" />
                <path d="M0,98 Q8,115 10,133" stroke="#78350f" strokeWidth="1.5" fill="none" />
              </g>

              {/* === وهج المايكورايزا === */}
              {effectiveState !== "severed" && (
                <circle cx="75" cy="165" r="60" fill="url(#myceliumGlow)" opacity={effectiveState === "recovering" ? 0.4 : 0.8} />
              )}

              {/* === شبكة المايكورايزا — خيوط فطرية مضيئة === */}
              <g
                opacity={getNetworkOpacity()}
                filter={effectiveState === "intact" ? "url(#myceliumFilter)" : undefined}
              >
                {myceliumEdges.map(([i, j], idx) => (
                  <motion.line
                    key={`edge-${idx}`}
                    x1={myceliumNodes[i].x}
                    y1={myceliumNodes[i].y}
                    x2={myceliumNodes[j].x}
                    y2={myceliumNodes[j].y}
                    stroke={effectiveState === "intact" ? "#10b981" : effectiveState === "recovering" ? "#f59e0b" : "#94a3b8"}
                    strokeWidth="2"
                    opacity={effectiveState === "intact" ? 0.7 : 0.3}
                    initial={{ opacity: effectiveState === "intact" ? 0.5 : 0.3 }}
                    animate={
                      effectiveState === "intact"
                        ? { opacity: [0.5, 0.9, 0.5] }
                        : effectiveState === "recovering"
                          ? { opacity: [0.3, 0.6, 0.3] }
                          : { opacity: 0.3 }
                    }
                    transition={{ duration: 2.5 + idx * 0.15, repeat: Infinity }}
                  />
                ))}
                {myceliumNodes.map((node, i) => (
                  <motion.circle
                    key={`node-${i}`}
                    cx={node.x}
                    cy={node.y}
                    r={effectiveState === "intact" ? 3 : 2}
                    fill={effectiveState === "intact" ? "#059669" : effectiveState === "recovering" ? "#f59e0b" : "#94a3b8"}
                    initial={{ opacity: effectiveState === "intact" ? 0.6 : 0.2 }}
                    animate={{
                      opacity: effectiveState === "intact" ? [0.6, 1, 0.6] : [0.2, 0.5, 0.2],
                    }}
                    transition={{ duration: 1.8 + i * 0.12, repeat: Infinity }}
                  />
                ))}
              </g>

              {/* === خيوط فطرية رفيعة إضافية (تفاصيل) === */}
              {effectiveState === "intact" && Array.from({ length: 8 }).map((_, i) => (
                <motion.path
                  key={`hypha-${i}`}
                  d={`M${60 + i * 3},${140 + i * 4} Q${70 + i * 5},${155 + i * 3} ${80 + i * 2},${170 + i * 2}`}
                  stroke="#10b981"
                  strokeWidth="0.8"
                  fill="none"
                  opacity="0.3"
                  animate={{ opacity: [0.1, 0.4, 0.1] }}
                  transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }}
                />
              ))}

              {/* === الشجرة اليمنى (بدون مايكورايزا — جذور عارية) === */}
              <g transform="translate(200, 28)">
                <rect x="-3" y="12" width="6" height="75" fill="#78350f" rx="2" />
                <path d="M0,22 Q-10,15 -14,22" stroke="#78350f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M0,32 Q10,25 14,32" stroke="#78350f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <circle cx="-14" cy="20" r="9" fill="#86efac" opacity="0.7" />
                <circle cx="14" cy="30" r="8" fill="#86efac" opacity="0.7" />
                <path d="M-3,82 Q-10,95 -12,102" stroke="#78350f" strokeWidth="1.5" fill="none" />
                <path d="M3,82 Q8,95 10,100" stroke="#78350f" strokeWidth="1.5" fill="none" />
                <path d="M-2,85 Q-6,98 -7,108" stroke="#78350f" strokeWidth="1" fill="none" />
              </g>

              {/* === جسيمات الماء والفوسفور والنيتروجين === */}
              {soilParticles.map((p) => {
                const types: Record<string, string> = {
                  phosphorus: "#f59e0b",
                  nitrogen: "#a855f7",
                  water: "#3b82f6",
                };
                const particleLabels: Record<string, string> = {
                  phosphorus: "P",
                  nitrogen: "N",
                  water: "H₂O",
                };
                return (
                  <g key={`particle-${p.id}`}>
                    <motion.circle
                      cx={p.x}
                      cy={p.y}
                      r={p.size}
                      fill={types[p.type] || "#3b82f6"}
                      opacity={absorptionEfficiency > 40 ? 0.7 : 0.2}
                      initial={{ opacity: absorptionEfficiency > 40 ? 0.5 : 0.1 }}
                      animate={{
                        opacity: absorptionEfficiency > 40 ? [0.5, 0.9, 0.5] : [0.1, 0.2, 0.1],
                      }}
                      transition={{ duration: 3 + (p.id % 3), repeat: Infinity, delay: p.delay }}
                    />
                    {absorptionEfficiency > 70 && (
                      <motion.text
                        x={p.x + 2}
                        y={p.y + 1}
                        fontSize="4"
                        fill={types[p.type] || "#3b82f6"}
                        opacity="0.6"
                        initial={{ opacity: 0.6 }}
                        animate={{ opacity: [0.6, 0, 0.6] }}
                        transition={{ duration: 3 + (p.id % 3), repeat: Infinity, delay: p.delay }}
                      >
                        {particleLabels[p.type] || "•"}
                      </motion.text>
                    )}
                  </g>
                );
              })}

              {/* === تدفق العناصر نحو الجذور (كفاءة عالية) === */}
              {absorptionEfficiency > 60 && soilParticles.slice(0, 6).map((p) => (
                <motion.path
                  key={`flow-${p.id}`}
                  d={`M${p.x},${p.y} Q${55 + pseudoRandom(p.id + 111) * 15},${p.y - 15} 55,105`}
                  stroke="#10b981"
                  strokeWidth="1"
                  fill="none"
                  opacity="0.25"
                  animate={{ opacity: [0.1, 0.4, 0.1] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: p.delay }}
                />
              ))}

              {/* === غطاء نباتي (Cover Crop) === */}
              {hasCoverCrop && (
                <g>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <g key={`cover-${i}`} transform={`translate(${10 + i * 30}, 82)`}>
                      <line x1="0" y1="0" x2="0" y2="12" stroke="#16a34a" strokeWidth="1.5" />
                      <path d="M0,0 Q-4,-5 -6,0" fill="#22c55e" />
                      <path d="M0,0 Q4,-5 6,0" fill="#22c55e" />
                    </g>
                  ))}
                </g>
              )}

              {/* === تأثير الحراثة — المحراث مع الغبار والحطام === */}
              <AnimatePresence>
                {isPlowing && (
                  <motion.g
                    initial={{ x: -80, y: 0 }}
                    animate={{ x: 340, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                  >
                    <path d="M-5,135 L25,120 L25,145 Z" fill="#475569" />
                    <rect x="25" y="128" width="55" height="5" fill="var(--svg-muted)" rx="1" />
                    <text x="45" y="123" fontSize="8" fill="#dc2626" fontWeight="bold">حراثة!</text>
                    {Array.from({ length: 12 }).map((_, i) => (
                      <circle
                        key={`dust-${i}`}
                        cx={25 + i * 8}
                        cy={132 - i * 3}
                        r={3 + (i % 4)}
                        fill="#a16207"
                        opacity={0.5 - i * 0.04}
                      />
                    ))}
                    {Array.from({ length: 5 }).map((_, i) => (
                      <motion.rect
                        key={`clod-${i}`}
                        x={10 + i * 15}
                        y={140 + i * 2}
                        width={6 + i}
                        height={4 + (i % 3)}
                        rx="1"
                        fill="#78350f"
                        opacity="0.4"
                        animate={{ rotate: [0, 30 + i * 10, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                      />
                    ))}
                  </motion.g>
                )}
              </AnimatePresence>

              {/* === قطع الشبكة — خيوط متساقطة === */}
              <AnimatePresence>
                {effectiveState === "severed" && !isPlowing && (
                  <motion.g>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <motion.line
                        key={`broken-${i}`}
                        x1={myceliumNodes[i % myceliumNodes.length].x}
                        y1={myceliumNodes[i % myceliumNodes.length].y}
                        x2={myceliumNodes[i % myceliumNodes.length].x + 8 + i * 3}
                        y2={myceliumNodes[i % myceliumNodes.length].y + 10 + i * 2}
                        stroke="#94a3b8"
                        strokeWidth="1.5"
                        opacity="0.4"
                        initial={{ opacity: 0.6 }}
                        animate={{ opacity: [0.2, 0.5, 0.2] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                      />
                    ))}
                  </motion.g>
                )}
              </AnimatePresence>

              {/* === تأثير التسميد الكيماوي — رزاز بنفسجي === */}
              <AnimatePresence>
                {fertilizerApplied && (
                  <motion.g initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 2.5 }}>
                    {Array.from({ length: 15 }).map((_, i) => (
                      <motion.circle
                        key={`fert-${i}`}
                        cx={30 + pseudoRandom(i + 121) * 190}
                        cy={50 + pseudoRandom(i + 131) * 40}
                        r={2.5}
                        fill="#a855f7"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 2, delay: i * 0.08, ease: "easeIn" }}
                      />
                    ))}
                  </motion.g>
                )}
              </AnimatePresence>

              {/* === زراعة الغطاء النباتي === */}
              <AnimatePresence>
                {hasCompost && (
                  <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {Array.from({ length: 8 }).map((_, i) => (
                      <circle
                        key={`comp-${i}`}
                        cx={20 + i * 28}
                        cy={98 + (i % 3) * 5}
                        r={3 + (i % 2)}
                        fill="#4d7c0f"
                        opacity="0.3"
                      />
                    ))}
                  </motion.g>
                )}
              </AnimatePresence>

              {/* === بكتيريا وفطريات مجهرية === */}
              <AnimatePresence>
                {effectiveState !== "severed" && Array.from({ length: 5 }).map((_, i) => (
                  <motion.circle
                    key={`micro-${i}`}
                    cx={50 + i * 20}
                    cy={180 + i * 5}
                    r="1.5"
                    fill={effectiveState === "intact" ? "#059669" : "#f59e0b"}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 1 + i * 0.2, repeat: Infinity }}
                  />
                ))}
              </AnimatePresence>

              {/* === مؤشر الكربون العضوي === */}
              {showCarbon && (
                <g transform="translate(5, 260)">
                  <rect x="0" y="0" width="250" height="20" rx="6" fill="var(--svg-panel)" opacity="0.85" stroke="var(--svg-border)" strokeWidth="1" />
                  <text x="8" y="13" fontSize="7" fill="var(--svg-muted)" fontWeight="bold">كربون التربة (مؤشر)</text>
                  <rect x="70" y="6" width="100" height="8" rx="4" fill="var(--svg-border)" />
                  <rect
                    x="70" y="6" width={(carbonSequestration / 100) * 100} height="8" rx="4"
                    fill={carbonSequestration > 60 ? "var(--svg-good)" : carbonSequestration > 30 ? "var(--svg-warn)" : "var(--svg-bad)"}
                  />
                  <text x="178" y="13" fontSize="7" fontFamily="monospace" fill="var(--svg-ink)">{carbonSequestration.toFixed(0)}%</text>
                </g>
              )}

              {/* أيقونات توضيحية */}
              <g transform="translate(5, 285)">
                <text x="0" y="0" fontSize="6" fill="var(--svg-muted)">🌱 فطريات (يسار)</text>
                <text x="100" y="0" fontSize="6" fill="var(--svg-muted)">🌱 جذور عارية (يمين)</text>
                {absorptionEfficiency > 50 && (
                  <text x="170" y="0" fontSize="6" fill="var(--svg-good)" fontWeight="bold">⬅ امتصاص نشط</text>
                )}
              </g>

              {/* إحصائيات حية في المشهد */}
              <g transform="translate(5, 300)">
                <rect x="0" y="0" width="250" height="35" rx="6" fill="var(--svg-panel)" opacity="0.85" stroke="var(--svg-border)" strokeWidth="1" />
                <text x="8" y="12" fontSize="6" fill="var(--svg-muted)">صحة التربة</text>
                <text x="8" y="26" fontSize="12" fontWeight="bold"
                  fill={soilHealthScore > 70 ? "var(--svg-good)" : soilHealthScore > 40 ? "var(--svg-warn)" : "var(--svg-bad)"}
                >
                  {soilHealthScore}%
                </text>
                <text x="80" y="12" fontSize="6" fill="var(--svg-muted)">إنتاجية</text>
                <text x="80" y="26" fontSize="12" fontWeight="bold"
                  fill={getPlantYield() > 70 ? "var(--svg-good)" : getPlantYield() > 40 ? "var(--svg-warn)" : "var(--svg-bad)"}
                >
                  {getPlantYield()}%
                </text>
                <text x="150" y="12" fontSize="6" fill="var(--svg-muted)">احتفاظ بالماء</text>
                <text x="150" y="26" fontSize="12" fontWeight="bold"
                  fill={waterRetention > 60 ? "var(--svg-good)" : waterRetention > 35 ? "var(--svg-warn)" : "var(--svg-bad)"}
                >
                  {waterRetention.toFixed(0)}%
                </text>
              </g>
            </svg>
          </div>

          {/* ===== لوحة التحكم المطورة ===== */}
          <div className="flex-1 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className={cn("rounded-xl p-3 border",
                absorptionEfficiency > 70 ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700/50" :
                absorptionEfficiency > 40 ? "bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700/50" : "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700/50")}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Zap size={12} className="text-teal-700 dark:text-teal-400" /> كفاءة الامتصاص
                </div>
                <div className={cn("text-lg font-black font-mono",
                  absorptionEfficiency > 70 ? "text-emerald-700 dark:text-emerald-300" : absorptionEfficiency > 40 ? "text-amber-700 dark:text-amber-300" : "text-red-700 dark:text-red-300")}>
                  {absorptionEfficiency}%
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full mt-1 overflow-hidden">
                  <motion.div className={cn("h-full rounded-full",
                    absorptionEfficiency > 70 ? "bg-emerald-500" : absorptionEfficiency > 40 ? "bg-amber-500" : "bg-red-500")}
                    animate={{ width: `${absorptionEfficiency}%` }} transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
              <div className={cn("rounded-xl p-3 border",
                soilOrganicMatter > 50 ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700/50" :
                soilOrganicMatter > 25 ? "bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700/50" : "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700/50")}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Leaf size={12} className="text-amber-700 dark:text-amber-400" /> المادة العضوية
                </div>
                <div className={cn("text-lg font-black font-mono",
                  soilOrganicMatter > 50 ? "text-emerald-700 dark:text-emerald-300" : soilOrganicMatter > 25 ? "text-amber-700 dark:text-amber-300" : "text-red-700 dark:text-red-300")}>
                  {soilOrganicMatter.toFixed(0)}%
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full mt-1 overflow-hidden">
                  <motion.div className={cn("h-full rounded-full",
                    soilOrganicMatter > 50 ? "bg-emerald-500" : soilOrganicMatter > 25 ? "bg-amber-500" : "bg-red-500")}
                    animate={{ width: `${soilOrganicMatter}%` }} transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl p-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <DollarSign size={12} className="text-amber-700 dark:text-amber-400" /> تكلفة الأسمدة
                </div>
                <div className="text-lg font-black font-mono text-amber-700 dark:text-amber-300">
                  {totalFertilizerCost}€
                </div>
              </div>
              <div className="rounded-xl p-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <BarChart3 size={12} className="text-red-700 dark:text-red-400" /> خسارة المحصول
                </div>
                <div className="text-lg font-black font-mono text-red-700 dark:text-red-300">
                  {getEconomicImpact()}€/هكتار
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl p-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Wind size={12} className="text-blue-700 dark:text-blue-400" /> احتباس الماء
                </div>
                <div className="text-lg font-black font-mono text-blue-700 dark:text-blue-300">
                  {waterRetention.toFixed(0)}%
                </div>
              </div>
              <div className="rounded-xl p-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Timer size={12} className="text-teal-700 dark:text-teal-400" /> عمليات حراثة
                </div>
                <div className="text-lg font-black font-mono text-teal-700 dark:text-teal-300">
                  {tillageEvents.length}
                </div>
              </div>
            </div>

            <Slider
              label="وقت التعافي (أشهر)"
              aria-label="وقت التعافي بالأشهر"
              value={recoveryMonths}
              min={1}
              max={24}
              unit="شهر"
              color="emerald"
              onChange={(e) => setRecoveryMonths(Number(e.target.value))}
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleTillage}
                disabled={isPlowing || effectiveState === "severed"}
                className={cn(
                  "py-3 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2 text-sm",
                  isPlowing ? "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 cursor-wait" :
                  effectiveState === "severed" ? "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-not-allowed" :
                  "bg-amber-700 hover:bg-amber-800 dark:bg-amber-700 dark:hover:bg-amber-800 text-white shadow-lg shadow-amber-200/50")}
              >
                <Tractor size={18} />
                {isPlowing ? "جارِ الحراثة..." : "حراثة عميقة"}
              </button>
              <button
                onClick={handleFertilizer}
                disabled={fertilizerApplied}
                className={cn(
                  "py-3 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2 text-sm",
                  fertilizerApplied ? "bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200" :
                  "bg-purple-700 hover:bg-purple-800 dark:bg-purple-700 dark:hover:bg-purple-800 text-white shadow-lg shadow-purple-200/50")}
              >
                <FlaskConical size={18} />
                سماد كيماوي ({(50 + fertilizerCount * 10)}€)
              </button>
            </div>

            {/* الزراعة التجديدية — خيارات إضافية */}
            <div className="bg-amber-50 dark:bg-amber-900/30 rounded-2xl p-3 border border-amber-200 dark:border-amber-700/50">
              <h4 className="text-xs font-bold text-amber-800 dark:text-amber-200 mb-2 flex items-center gap-1">
                <Sprout size={14} /> ممارسات التجديد
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setHasCoverCrop(!hasCoverCrop)}
                  disabled={effectiveState === "severed"}
                  aria-pressed={hasCoverCrop}
                  className={cn(
                    "py-2 rounded-lg text-xs font-bold border-2 transition-all active:scale-[0.97] flex items-center justify-center gap-1",
                    hasCoverCrop ? "bg-emerald-100 dark:bg-emerald-900/40 border-emerald-400 text-emerald-800 dark:text-emerald-200" :
                    effectiveState === "severed" ? "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-not-allowed" :
                    "bg-white dark:bg-slate-800 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                  )}
                >
                  <CloudRain size={14} />
                  {hasCoverCrop ? "غطاء نباتي ✓" : "زراعة غطاء نباتي"}
                </button>
                <button
                  onClick={() => setHasCompost(!hasCompost)}
                  disabled={effectiveState === "severed"}
                  aria-pressed={hasCompost}
                  className={cn(
                    "py-2 rounded-lg text-xs font-bold border-2 transition-all active:scale-[0.97] flex items-center justify-center gap-1",
                    hasCompost ? "bg-emerald-100 dark:bg-emerald-900/40 border-emerald-400 text-emerald-800 dark:text-emerald-200" :
                    effectiveState === "severed" ? "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-not-allowed" :
                    "bg-white dark:bg-slate-800 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                  )}
                >
                  <Leaf size={14} />
                  {hasCompost ? "كمبوست ✓" : "إضافة كمبوست"}
                </button>
              </div>
            </div>

            {/* أزرار التحكم الرئيسية */}
            <div className="flex gap-2">
              {effectiveState === "severed" && (
                <button
                  onClick={handleStartRecovery}
                  className="flex-1 py-2.5 bg-teal-700 hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800 text-white rounded-xl font-bold transition-all active:scale-[0.97] text-sm shadow-lg shadow-teal-200/50"
                >
                  <Timer size={16} className="inline ml-1" />
                  ابدأ التعافي ({recoveryMonths} أشهر)
                </button>
              )}
              <button
                onClick={() => { setIsAutoMode(!isAutoMode); }}
                aria-pressed={isAutoMode}
                className={cn(
                  "py-2.5 rounded-xl font-bold transition-all active:scale-[0.97] text-sm flex items-center justify-center gap-1.5",
                  isAutoMode ? "bg-rose-700 hover:bg-rose-800 dark:bg-rose-700 text-white" : "bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-700 text-white",
                )}
                style={{ flex: effectiveState !== "severed" ? 1 : undefined }}
              >
                {isAutoMode ? "إيقاف المحاكاة" : "تشغيل تلقائي"}
              </button>
              <button
                onClick={() => setShowCarbon(!showCarbon)}
                aria-pressed={showCarbon}
                className={cn(
                  "px-3 py-2.5 rounded-xl font-bold text-xs transition-all border-2",
                  showCarbon ? "bg-emerald-100 dark:bg-emerald-900/40 border-emerald-400 text-emerald-800 dark:text-emerald-200" : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                )}
              >
                CO₂
              </button>
              <button
                onClick={resetSim}
                aria-label="إعادة ضبط المحاكاة"
                title="إعادة ضبط"
                className="px-3 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center gap-1"
              >
                <RotateCcw size={14} />
                <span className="sr-only">إعادة ضبط</span>
              </button>
            </div>

            {/* التشخيص المتقدم */}
            <motion.div
              key={`myc-${effectiveState}-${recoveryMonths}-${totalFertilizerCost}-${hasCoverCrop ? "cc" : ""}-${hasCompost ? "cp" : ""}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {effectiveState === "intact" ? (
                <Alert type="success" title="🌿 شبكة فطرية سليمة — تربة حية ومنتجة!">
                  كفاءة الامتصاص {absorptionEfficiency}% — في الظروف المناسبة قد يضاعف المايكورايزا امتصاص الفوسفور والماء (وليست قاعدة ثابتة؛ تعتمد على التربة والمحصول).
                  المادة العضوية {soilOrganicMatter.toFixed(0)}%، الكربون المخزّن {carbonSequestration.toFixed(0)}%. صحة التربة {soilHealthScore}%.
                  {hasCoverCrop ? " الغطاء النباتي يزيد الكفاءة ويمنع التعرية." : ""}
                  {hasCompost ? " الكمبوست يغذي الفطريات ويزيد التنوع الحيوي." : ""}
                </Alert>
              ) : effectiveState === "severed" ? (
                <Alert type="danger" title="🚨 الحراثة قطعت الشبكة الفطرية — كارثة بيئية واقتصادية!">
                  كفاءة الامتصاص انهارت إلى {absorptionEfficiency}%! الخسارة المقدّرة: {getEconomicImpact()}€/هكتار (بهامش توضيحي {CROP_MARGIN_EUR_PER_HA}€/هكتار). المادة العضوية {soilOrganicMatter.toFixed(0)}% (فقدان {hasCoverCrop ? "أقل بفضل الغطاء" : "سريع — زرع غطاء نباتي يبطئ الفقدان"}). كربون التربة {carbonSequestration.toFixed(0)}% (جزء كبير منه يمكن أن ينبعث CO₂). الأسمدة الكيماوية تخفف الأعراض مؤقتاً لكنها لا تعيد الفطريات. التعافي الكامل يستغرق عادة 12–24 شهراً بحسب التربة والممارسات.
                  {tillageEvents.length > 1 && ` هذه الحراثة رقم ${tillageEvents.length} — كل حراثة تزيد الطين بلّة!`}
                  {tillageEvents.length > 0 && ` (آخر حراثة في السنة ${tillageEvents[tillageEvents.length - 1].time.toFixed(1)})`}
                </Alert>
              ) : (
                <Alert
                  type={isSoilAlive ? "success" : "warning"}
                  title={isSoilAlive ? "✅ التربة تتعافى بنجاح!" : "⚠ التربة في طريقها للتعافي"}
                >
                  {isSoilAlive
                    ? `بعد ${recoveryMonths} أشهر، كفاءة الامتصاص وصلت إلى ${absorptionEfficiency}%. المادة العضوية ${soilOrganicMatter.toFixed(0)}%. صحة التربة ${soilHealthScore}%. ${recoveryMonths < monthsToRecover ? `التعافي الكامل للشبكة (المستوى السليم) يحتاج نحو ${monthsRemaining} أشهر إضافية (الإجمالي ${monthsToRecover} شهراً بهذه الممارسات).` : "الشبكة الفطرية أعادت بناء نفسها."}`
                    : `التعافي مستمر — ${recoveryMonths} أشهر، الكفاءة ${absorptionEfficiency}%، تحتاج نحو ${monthsRemaining} أشهر إضافية لتصل إلى حالة حية (الإجمالي ${monthsToRecover} شهراً بهذه الممارسات). ${hasCoverCrop ? "الغطاء النباتي يسرّع التعافي!" : "ازرع غطاء نباتي لتسريع التعافي."}`}
                  الأسمدة المتراكمة: {totalFertilizerCost}€ ({fertilizerCount} رشة).
                </Alert>
              )}
            </motion.div>

            {isAutoMode && (
              <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700/50 rounded-xl p-2 text-center text-xs text-indigo-800 dark:text-indigo-200 font-bold">
                🕐 المحاكاة التلقائية: سنة {simYears.toFixed(1)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
