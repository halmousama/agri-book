import { useState, useCallback, useMemo } from "react";
import {
  SprayCan as Spray,
  Euro,
  Timer,
  ShieldBan,
  TrendingUp,
  CloudRain,
  RotateCcw,
  Ban,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
} from "recharts";

interface Pesticide {
  name: string;
  phi: number;
  halfLife: number;
  initialResidue: number;
  mrl: number;
  color: string;
  approvedInEu: boolean;
}

interface Crop {
  name: string;
  icon: string;
  baseProfit: number;
  exportProfit: number;
}

const PESTICIDES: Pesticide[] = [
  // Chlorpyrifos is not approved in the EU since 2020; default limit = 0.01 mg/kg.
  // Use itself is illegal for EU export, regardless of the residue test.
  { name: "كلوربيريفوس", phi: 14, halfLife: 3, initialResidue: 8, mrl: 0.01, color: "#ef4444", approvedInEu: false },
  { name: "سايبرمثرين", phi: 7, halfLife: 2, initialResidue: 5, mrl: 0.5, color: "#f59e0b", approvedInEu: true },
  { name: "إيميداكلوبريد", phi: 21, halfLife: 5, initialResidue: 10, mrl: 0.3, color: "#8b5cf6", approvedInEu: true },
  { name: "مانكوزيب", phi: 10, halfLife: 4, initialResidue: 6, mrl: 0.8, color: "#06b6d4", approvedInEu: true },
];

const CROPS: Crop[] = [
  { name: "تفاح", icon: "🍎", baseProfit: 12000, exportProfit: 15000 },
  { name: "عنب", icon: "🍇", baseProfit: 14000, exportProfit: 18000 },
  { name: "فلفل", icon: "🌶️", baseProfit: 8000, exportProfit: 12000 },
  { name: "طماطم", icon: "🍅", baseProfit: 9000, exportProfit: 13500 },
];

const BASE_HORIZON_DAYS = 30;
const MAX_HORIZON_DAYS = 180;

export const ExportCustomsSim = () => {
  const [sprays, setSprays] = useState<number[]>([]);
  const [harvestDay, setHarvestDay] = useState(1);
  const [selectedPesticide, setSelectedPesticide] = useState(0);
  const [selectedCrop, setSelectedCrop] = useState(0);
  const [hasRain, setHasRain] = useState(false);
  const [isRushOrder, setIsRushOrder] = useState(false);
  const [showDecayGraph, setShowDecayGraph] = useState(true);

  const pesticide = PESTICIDES[selectedPesticide];
  const crop = CROPS[selectedCrop];

  const sprayed = sprays.length > 0;
  const lastSprayDay = sprayed ? sprays[sprays.length - 1] : 0;
  const reapplyCount = Math.max(0, sprays.length - 1);

  // Rain accelerates wash-off/decay; it does not slow it down.
  const rainFactor = hasRain ? 1.25 : 1;

  // Each application is a separate dose; residues add, each decays with its own age.
  const residueAt = useCallback(
    (day: number) => sprays.reduce((sum, s) => {
      const age = Math.max(0, day - s);
      return sum + pesticide.initialResidue * Math.pow(0.5, (age * rainFactor) / pesticide.halfLife);
    }, 0),
    [sprays, pesticide, rainFactor]
  );

  // Days needed after the last spray to satisfy both MRL (<=) and PHI.
  const daysToSafe = useMemo(() => {
    if (!sprayed) return 0;
    for (let d = 0; d <= 365; d++) {
      if (d < pesticide.phi) continue;
      if (residueAt(lastSprayDay + d) <= pesticide.mrl) return d;
    }
    return 365;
  }, [sprayed, pesticide, lastSprayDay, residueAt]);

  // Waiting horizon grows when the late spray + PHI/decay requires more than 30 days.
  const maxHarvestDay = sprayed
    ? Math.max(BASE_HORIZON_DAYS, Math.min(MAX_HORIZON_DAYS, lastSprayDay + daysToSafe + 2))
    : BASE_HORIZON_DAYS;
  const clampedHarvestDay = Math.min(harvestDay, maxHarvestDay);

  const rawDaysSinceSpray = sprayed ? Math.max(0, clampedHarvestDay - lastSprayDay) : 0;
  // A rush order forces harvest within 7 days of the last spray (early harvest).
  const daysSinceSpray = isRushOrder ? Math.min(rawDaysSinceSpray, 7) : rawDaysSinceSpray;
  const effectiveHarvestDay = sprayed ? lastSprayDay + daysSinceSpray : clampedHarvestDay;

  const residueLevel = sprayed ? residueAt(effectiveHarvestDay) : 0;

  const phiMet = !sprayed || daysSinceSpray >= pesticide.phi;
  const exceedsMrl = sprayed && residueLevel > pesticide.mrl;
  const phiFailed = sprayed && !phiMet;
  const notApproved = sprayed && !pesticide.approvedInEu;
  const isApproved = !sprayed || (pesticide.approvedInEu && residueLevel <= pesticide.mrl && phiMet);
  const isRejected = !isApproved;

  const profit = isApproved ? crop.exportProfit : 0;

  const appleColor = !sprayed ? "#22c55e" : isRejected ? "#ef4444" : "#86efac";

  const handleSpray = useCallback(() => {
    setSprays((prev) => {
      if (prev.length >= 4) return prev;
      const day = Math.max(clampedHarvestDay, prev[prev.length - 1] ?? 0);
      return [...prev, day];
    });
  }, [clampedHarvestDay]);

  const resetTrial = useCallback(() => {
    setSprays([]);
    setHarvestDay(1);
    setHasRain(false);
    setIsRushOrder(false);
  }, []);

  const resetSim = useCallback(() => {
    resetTrial();
    setSelectedPesticide(0);
    setSelectedCrop(0);
  }, [resetTrial]);

  const decayMaxDay = sprayed ? Math.max(BASE_HORIZON_DAYS, Math.min(365, daysToSafe + 5)) : BASE_HORIZON_DAYS;
  const decayData = useMemo(() => {
    const data: { day: number; residue: number; mrl: number }[] = [];
    const doses = sprayed ? sprays.map((s) => s - lastSprayDay) : [];
    for (let d = 0; d <= decayMaxDay; d++) {
      const r = doses.reduce((sum, offset) => {
        if (offset > d) return sum;
        return sum + pesticide.initialResidue * Math.pow(0.5, ((d - offset) * rainFactor) / pesticide.halfLife);
      }, 0);
      data.push({ day: d, residue: r, mrl: pesticide.mrl });
    }
    return data;
  }, [sprays, sprayed, lastSprayDay, pesticide, rainFactor, decayMaxDay]);

  const timelineMax = Math.max(BASE_HORIZON_DAYS, maxHarvestDay);
  const tlX = (day: number) => (Math.min(timelineMax, Math.max(0, day)) / timelineMax) * 230;
  const phiStart = sprayed ? lastSprayDay : 0;
  const phiEnd = Math.min(timelineMax, phiStart + pesticide.phi);
  const timelineTicks = [0.25, 0.5, 0.75, 1].map((f) => Math.round(timelineMax * f));

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-rose-200 dark:border-rose-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-rose-500 to-orange-500 rounded-2xl shadow-lg shadow-rose-200/50">
              <ShieldBan className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                MRL & PHI — هندسة التصدير إلى الاتحاد الأوروبي
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">جواز السفر العالمي للشحنات الزراعية — قيم توضيحية</p>
            </div>
          </div>
          <motion.div
            className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2 flex items-center gap-1.5",
              !sprayed ? "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700" :
              isApproved ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700" :
              "bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700")}
          >
            {!sprayed ? "قبل الرش" : isApproved ? "✅ معتمد للتصدير" : "❌ مرفوض"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري المطور ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative [--svg-bg:#fefce8] dark:[--svg-bg:#1e293b] [--svg-panel:#ffffff] dark:[--svg-panel:#0f172a] [--svg-panel-alt:#f1f5f9] dark:[--svg-panel-alt:#334155] [--svg-ink:#334155] dark:[--svg-ink:#e2e8f0] [--svg-muted:#475569] dark:[--svg-muted:#cbd5e1] [--svg-good:#15803d] dark:[--svg-good:#86efac] [--svg-bad:#b91c1c] dark:[--svg-bad:#fca5a5] [--svg-info:#0369a1] dark:[--svg-info:#7dd3fc]">
            <svg viewBox="0 0 260 340" className="w-full h-full" role="img" aria-label="رسم توضيحي للتفاحة وخط زمن الحصاد وبوابة الجمارك الأوروبية والمتبقيات">
              <title>الجمارك ومحطة التصدير: تفاحة وخط زمن الحصاد وبوابة الجمارك</title>
              <defs>
                <radialGradient id="appleGlowBad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="appleGlowGood" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="fruitGrad" cx="40%" cy="30%">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.3" />
                  <stop offset="100%" stopColor={appleColor} stopOpacity="1" />
                </radialGradient>
              </defs>

              <rect width="260" height="340" fill="var(--svg-bg)" rx="12" />

              {/* === التفاحة === */}
              <g transform="translate(130, 60)">
                {/* هالة سامة حمراء */}
                <AnimatePresence>
                  {sprayed && isRejected && (
                    <motion.circle
                      cx="0" cy="0" r="45"
                      fill="url(#appleGlowBad)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.3, 0.7, 0.3] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {sprayed && isApproved && (
                    <motion.circle
                      cx="0" cy="0" r="45"
                      fill="url(#appleGlowGood)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.2, 0.5, 0.2] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </AnimatePresence>

                <motion.g initial={{ rotate: 0 }} animate={isRejected ? { rotate: [-4, 4, -4] } : { rotate: 0 }} transition={{ duration: 0.5, repeat: Infinity }}>
                  <ellipse cx="0" cy="5" rx="26" ry="28" fill="url(#fruitGrad)" stroke={appleColor} strokeWidth="1.5" />
                  <path d="M-5,-24 Q-2,-32 0,-35 Q2,-32 5,-24" fill="#78350f" />
                  <path d="M2,-32 Q14,-40 18,-28 Q12,-24 2,-32" fill="#22c55e" />

                  {/* تعبير الوجه */}
                  {isRejected && (
                    <g>
                      <circle cx="-8" cy="3" r="2.5" fill="#7f1d1d" />
                      <circle cx="8" cy="3" r="2.5" fill="#7f1d1d" />
                      <path d="M-6,13 Q0,18 6,13" stroke="#7f1d1d" strokeWidth="2" fill="none" />
                      <path d="M-12,-2 Q-8,-5 -4,-2" stroke="#7f1d1d" strokeWidth="1" fill="none" opacity="0.5" />
                    </g>
                  )}
                  {isApproved && (
                    <g>
                      <circle cx="-8" cy="2" r="2.5" fill="#14532d" />
                      <circle cx="8" cy="2" r="2.5" fill="#14532d" />
                      <path d="M-6,10 Q0,6 6,10" stroke="#14532d" strokeWidth="2" fill="none" />
                    </g>
                  )}
                  {!sprayed && (
                    <g>
                      <circle cx="-7" cy="3" r="2" fill="#14532d" />
                      <circle cx="7" cy="3" r="2" fill="#14532d" />
                      <path d="M-4,8 Q0,5 4,8" stroke="#14532d" strokeWidth="1.5" fill="none" />
                    </g>
                  )}
                </motion.g>
              </g>

              {/* === أيقونة المحصول === */}
              <text x="20" y="30" fontSize="20">{crop.icon}</text>

              {/* === رذاذ المبيد (عند الرش) === */}
              <AnimatePresence>
                {sprayed && daysSinceSpray < 1 && (
                  <motion.g initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 1.5 }}>
                    {Array.from({ length: 15 }).map((_, i) => {
                      const cx = 110 + ((i * 17) % 40);
                      const cy = 15 + ((i * 11) % 25);
                      return (
                        <motion.circle
                          key={`spray-${i}`}
                          cx={cx}
                          cy={cy}
                          r={2.5}
                          fill={pesticide.color}
                          opacity="0.7"
                          initial={{ opacity: 0.7 }}
                          animate={{ opacity: [0.7, 0] }}
                          transition={{ duration: 1.2, delay: i * 0.06 }}
                        />
                      );
                    })}
                  </motion.g>
                )}
              </AnimatePresence>

              {/* المطر */}
              <AnimatePresence>
                {hasRain && (
                  <motion.g initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {Array.from({ length: 8 }).map((_, i) => (
                      <line
                        key={`rain-${i}`}
                        x1={20 + i * 28}
                        y1={70}
                        x2={18 + i * 28}
                        y2={95}
                        stroke="#3b82f6"
                        strokeWidth="1.5"
                        opacity="0.4"
                      />
                    ))}
                  </motion.g>
                )}
              </AnimatePresence>

              {/* === خط الزمن المطور === */}
              <g transform="translate(15, 150)">
                <text x="115" y="-6" textAnchor="middle" fontSize="8" fill="var(--svg-ink)" fontWeight="bold">خط زمن الحصاد (أيام)</text>

                <rect x="0" y="0" width="230" height="8" rx="4" fill="var(--svg-panel-alt)" />

                {/* مناطق الخطر (من آخر رش حتى انتهاء PHI) والأمان بعدها */}
                <rect x={tlX(phiStart)} y="0" width={Math.max(0, tlX(phiEnd) - tlX(phiStart))} height="8" rx="4" fill="#fecaca" opacity="0.7" />
                <rect x={tlX(phiEnd)} y="0" width={Math.max(0, 230 - tlX(phiEnd))} height="8" rx="4" fill="#86efac" opacity="0.6" />

                {/* خط PHI */}
                <line x1={tlX(phiEnd)} y1="-4" x2={tlX(phiEnd)} y2="12" stroke="#dc2626" strokeWidth="2" />
                <text x={tlX(phiEnd)} y="20" textAnchor="middle" fontSize="7" fill="var(--svg-bad)" fontWeight="bold">PHI={pesticide.phi}</text>

                {/* خط MRL */}
                <text x="5" y="31" fontSize="6" fill="var(--svg-muted)">MRL: {pesticide.mrl} ppm</text>

                {/* يوم الرش */}
                {sprayed && (
                  <g transform={`translate(${tlX(lastSprayDay)}, 4)`}>
                    <motion.circle cx="0" cy="0" r="5" fill={pesticide.color} initial={{ opacity: 1 }} animate={{ opacity: [1, 0.65, 1] }} transition={{ duration: 0.5 }} />
                  </g>
                )}

                {/* مؤشر الحصاد المتحرك — يوضح الحصاد الفعلي (بما فيه الطلب العاجل) */}
                <g transform={`translate(${tlX(effectiveHarvestDay)}, 0)`}>
                  <polygon points="-5,-12 5,-12 0,-5" fill="#0284c7" />
                  <line x1="0" y1="-5" x2="0" y2="14" stroke="#0284c7" strokeWidth="2.5" />
                </g>

                {/* علامات الأيام */}
                {timelineTicks.map((d) => (
                  <g key={`tick-${d}`}>
                    <line x1={tlX(d)} y1="8" x2={tlX(d)} y2="12" stroke="var(--svg-muted)" strokeWidth="1" />
                    <text x={tlX(d)} y="25" textAnchor="middle" fontSize="5.5" fill="var(--svg-muted)">{d}</text>
                  </g>
                ))}
              </g>

              {/* === بوابة الجمارك المطورة === */}
              <g transform="translate(200, 185)">
                <rect x="-8" y="0" width="58" height="70" rx="6" fill="var(--svg-panel-alt)" stroke="var(--svg-muted)" strokeWidth="1.5" />
                <text x="21" y="14" textAnchor="middle" fontSize="7" fill="var(--svg-ink)" fontWeight="bold">الجمارك الأوروبية</text>
                <circle cx="21" cy="30" r="10" fill="#1e40af" />
                {Array.from({ length: 12 }).map((_, i) => (
                  <circle
                    key={`star-${i}`}
                    cx={21 + 7 * Math.cos((i * 30 * Math.PI) / 180)}
                    cy={30 + 7 * Math.sin((i * 30 * Math.PI) / 180)}
                    r="1" fill="#fbbf24"
                  />
                ))}

                {/* باب البوابة */}
                <rect
                  x="21" y="42"
                  width={isApproved ? 0 : 29}
                  height="28"
                  fill="#dc2626"
                  opacity="0.7"
                />

                {/* إشارة */}
                <circle cx="21" cy="58" r="5" fill={isApproved ? "#22c55e" : isRejected ? "#ef4444" : "#94a3b8"} />
                {isApproved && <text x="34" y="28" fontSize="6" fill="var(--svg-good)" fontWeight="bold">✓ معتمد</text>}
                {isRejected && <text x="34" y="28" fontSize="6" fill="var(--svg-bad)" fontWeight="bold">✗ مرفوض</text>}

                {/* ختم الفحص */}
                {isRejected && (
                  <g transform="translate(21, 75)">
                    <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
                      <rect x="-12" y="-6" width="24" height="12" rx="2" fill="#dc2626" opacity="0.15" />
                      <text x="0" y="3" textAnchor="middle" fontSize="8" fill="var(--svg-bad)" fontWeight="bold" transform="rotate(-15)">مرفوض</text>
                    </motion.g>
                  </g>
                )}
              </g>

              {/* === رسوم بيانية حية === */}
              <g transform="translate(5, 270)">
                <rect x="0" y="0" width="250" height="28" rx="6" fill="var(--svg-panel)" opacity="0.9" stroke="var(--svg-muted)" strokeWidth="0.5" />

                <text x="8" y="10" fontSize="6" fill="var(--svg-muted)">المتبقيات</text>
                <text x="8" y="22" fontSize="10" fontFamily="monospace" fontWeight="bold"
                  fill={isRejected ? "var(--svg-bad)" : isApproved ? "var(--svg-good)" : "var(--svg-ink)"}
                >
                  {sprayed ? `${residueLevel.toFixed(3)} ppm` : "0 ppm"}
                </text>

                <text x="100" y="10" fontSize="6" fill="var(--svg-muted)">MRL</text>
                <text x="100" y="22" fontSize="10" fontFamily="monospace" fontWeight="bold" fill="var(--svg-bad)">
                  {pesticide.mrl} ppm
                </text>

                <text x="160" y="10" fontSize="6" fill="var(--svg-muted)">الأيام</text>
                <text x="160" y="22" fontSize="10" fontFamily="monospace" fontWeight="bold" fill="var(--svg-info)">
                  {sprayed ? daysSinceSpray : "—"}
                </text>

                <text x="210" y="10" fontSize="6" fill="var(--svg-muted)">الربح</text>
                <text x="210" y="22" fontSize="10" fontFamily="monospace" fontWeight="bold"
                  fill={isApproved ? "var(--svg-good)" : isRejected ? "var(--svg-bad)" : "var(--svg-ink)"}
                >
                  {profit > 0 ? `${profit.toLocaleString()}€` : "0€"}
                </text>
              </g>
            </svg>
          </div>

          {/* ===== لوحة التحكم المطورة ===== */}
          <div className="flex-1 space-y-3">
            {/* اختيار المحصول والمبيد */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5 px-1">المحصول</span>
                <div className="flex gap-1">
                  {CROPS.map((c, i) => (
                    <button
                      key={c.name}
                      onClick={() => { setSelectedCrop(i); resetTrial(); }}
                      aria-pressed={selectedCrop === i}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg text-[10px] font-bold border-2 transition-all",
                        selectedCrop === i ? "bg-emerald-50 dark:bg-emerald-900/40 border-emerald-400 text-emerald-800 dark:text-emerald-200" : "bg-slate-50 dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-400"
                      )}
                    >
                      {c.icon} {c.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5 px-1">المبيد</span>
                <div className="flex gap-1">
                  {PESTICIDES.map((p, i) => (
                    <button
                      key={p.name}
                      onClick={() => { setSelectedPesticide(i); resetTrial(); }}
                      aria-pressed={selectedPesticide === i}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg text-[9px] font-bold border-2 transition-all leading-tight",
                        selectedPesticide === i ? "bg-rose-50 dark:bg-rose-900/40 border-rose-400 text-rose-800 dark:text-rose-200" : "bg-slate-50 dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-400"
                      )}
                    >
                      {p.name.substring(0, 4)}..
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* شريط الحصاد */}
            <Slider
              label="اختيار يوم الحصاد"
              aria-label="اختيار يوم الحصاد"
              value={clampedHarvestDay}
              min={1}
              max={maxHarvestDay}
              unit={isRushOrder && sprayed && effectiveHarvestDay !== clampedHarvestDay
                ? `يوم ${clampedHarvestDay}/${maxHarvestDay} (فعلي ${effectiveHarvestDay})`
                : `يوم ${clampedHarvestDay}/${maxHarvestDay}`}
              color={sprayed ? (daysSinceSpray >= pesticide.phi ? "emerald" : daysSinceSpray >= pesticide.phi - 5 ? "amber" : "rose") : "emerald"}
              onChange={(e) => setHarvestDay(Number(e.target.value))}
            />

            {/* أزرار الإجراءات */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleSpray}
                disabled={sprays.length >= 4}
                className={cn(
                  "py-2.5 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-sm",
                  sprays.length >= 4 ? "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-not-allowed" :
                  sprayed ? "bg-amber-200 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200" :
                  "bg-amber-700 hover:bg-amber-800 dark:bg-amber-700 dark:hover:bg-amber-800 text-white shadow-lg shadow-amber-900/30"
                )}
              >
                <Spray size={16} />
                {sprayed ? `تم الرش (${reapplyCount > 0 ? `+${reapplyCount}` : `يوم ${lastSprayDay}`})` : "رش المبيد"}
              </button>
              <button
                onClick={() => setHasRain(!hasRain)}
                aria-pressed={hasRain}
                className={cn(
                  "py-2.5 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-sm border-2",
                  hasRain ? "bg-blue-100 dark:bg-blue-900/40 border-blue-400 text-blue-800 dark:text-blue-200" : "bg-white dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                )}
              >
                <CloudRain size={16} />
                {hasRain ? "مطر ✓" : "إضافة مطر"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setIsRushOrder(!isRushOrder)}
                aria-pressed={isRushOrder}
                className={cn(
                  "py-2.5 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-sm border-2",
                  isRushOrder ? "bg-red-100 dark:bg-red-900/40 border-red-400 text-red-800 dark:text-red-200" : "bg-white dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                )}
              >
                <Ban size={16} />
                {isRushOrder ? "طلب عاجل ✓" : "طلب عاجل!"}
              </button>
              <button
                onClick={() => setShowDecayGraph(!showDecayGraph)}
                aria-pressed={showDecayGraph}
                className={cn(
                  "py-2.5 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-sm border-2",
                  showDecayGraph ? "bg-indigo-100 dark:bg-indigo-900/40 border-indigo-400 text-indigo-800 dark:text-indigo-200" : "bg-white dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                )}
              >
                <TrendingUp size={16} />
                {showDecayGraph ? "منحنى الاضمحلال ✓" : "منحنى الاضمحلال"}
              </button>
            </div>

            {/* عدادات المتبقيات */}
            <div className="grid grid-cols-3 gap-2">
              <div className={cn("rounded-xl p-2.5 border", isRejected ? "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700/50" : "bg-teal-50 dark:bg-teal-900/30 border-teal-200 dark:border-teal-700/50")}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                  <Timer size={10} className="text-purple-700 dark:text-purple-400" /> المتبقيات
                </div>
                <div className={cn("text-base font-black font-mono", isRejected ? "text-red-700 dark:text-red-300" : isApproved ? "text-emerald-700 dark:text-emerald-300" : "text-teal-700 dark:text-teal-300")}>
                  {sprayed ? residueLevel.toFixed(3) : "—"}
                </div>
              </div>
              <div className="rounded-xl p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70">
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                  <ShieldBan size={10} className="text-red-700 dark:text-red-400" /> MRL
                </div>
                <div className="text-base font-black font-mono text-red-700 dark:text-red-300">{pesticide.mrl} ppm</div>
              </div>
              <div className={cn("rounded-xl p-2.5 border", isApproved ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700/50" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700")}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                  <Euro size={10} className="text-yellow-700 dark:text-yellow-400" /> الربح
                </div>
                <div className={cn("text-base font-black font-mono", isApproved ? "text-emerald-700 dark:text-emerald-300" : "text-slate-600 dark:text-slate-300")}>
                  {profit.toLocaleString()}€
                </div>
              </div>
            </div>

            {/* معلومات المبيد */}
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 p-2.5">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-[9px] text-slate-600 dark:text-slate-300 font-bold">PHI</div>
                  <div className="text-sm font-black font-mono text-rose-700 dark:text-rose-300">{pesticide.phi} يوم</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-600 dark:text-slate-300 font-bold">نصف العمر</div>
                  <div className="text-sm font-black font-mono text-amber-700 dark:text-amber-300">{pesticide.halfLife} يوم</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-600 dark:text-slate-300 font-bold">أمان من آخر رش</div>
                  <div className="text-sm font-black font-mono text-emerald-700 dark:text-emerald-300">{daysToSafe} يوم</div>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed">
              قيم MRL/PHI/نصف العمر توضيحية (تختلف بحسب المبيد والمحصول والصياغة). الكلوربيريفوس غير مصرح به في الاتحاد الأوروبي منذ 2020
              ولا يمكن تصدير شحنة معالجة به إليه حتى لو كانت المتبقيات تحت الحد الافتراضي 0.01 mg/kg (لائحة 396/2005).
              الحد الأدنى للغسل/PHI يبقى شرطاً قانونياً مستقلاً عن MRL.
            </p>

            {/* منحنى الاضمحلال الأسي */}
            {showDecayGraph && (
              <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 [--tooltip-bg:#ffffff] dark:[--tooltip-bg:#1e293b] [--tooltip-fg:#0f172a] dark:[--tooltip-fg:#f1f5f9] [--tooltip-border:#cbd5e1] dark:[--tooltip-border:#475569] [--chart-bad:#b91c1c] dark:[--chart-bad:#fca5a5] [--chart-info:#0369a1] dark:[--chart-info:#7dd3fc] [&_.recharts-text]:fill-current">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  {sprayed
                    ? "منحنى الاضمحلال من آخر رش (N(t) = Σ N₀ × 0.5^(t/τ))"
                    : "لا معالجة — لم يُرش أي مبيد (0 ppm)"}
                </h5>
                {sprayed ? (
                  <div
                    className="w-full h-36"
                    role="img"
                    aria-label={`منحنى اضمحلال متبقيات ${pesticide.name} عبر الأيام مع خط الحد الأقصى MRL ${pesticide.mrl} ppm وخط الحصاد بعد ${daysSinceSpray} يوم`}
                  >
                    <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 144 }}>
                      <LineChart
                        data={decayData}
                        accessibilityLayer={false}
                        role="presentation"
                        title={`منحنى اضمحلال متبقيات ${pesticide.name}`}
                        desc={`MRL ${pesticide.mrl} ppm، الحصاد بعد ${daysSinceSpray} يوم، المتبقيات عند الحصاد ${residueLevel.toFixed(3)} ppm`}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.15} />
                        <XAxis dataKey="day" tick={{ fontSize: 10, fill: "currentColor" }} label={{ value: 'يوم', position: 'bottom', fontSize: 10, fill: "currentColor" }} />
                        <YAxis tick={{ fontSize: 10, fill: "currentColor" }} label={{ value: 'ppm', angle: -90, position: 'insideLeft', fontSize: 10, fill: "currentColor" }} />
                        <Tooltip
                          contentStyle={{ borderRadius: "8px", fontSize: "11px", direction: "rtl", backgroundColor: "var(--tooltip-bg)", color: "var(--tooltip-fg)", borderColor: "var(--tooltip-border)" }}
                          formatter={(value) => `${Number(value).toFixed(3)} ppm`}
                        />
                        <ReferenceLine
                          y={pesticide.mrl}
                          stroke="#dc2626"
                          strokeDasharray="5 5"
                          label={{ value: `MRL ${pesticide.mrl} ppm`, position: 'right', fontSize: 10, fill: 'var(--chart-bad)' }}
                        />
                        <Line
                          type="monotone"
                          dataKey="residue"
                          stroke={pesticide.color}
                          strokeWidth={2.5}
                          dot={false}
                          activeDot={{ r: 4 }}
                        />
                        <ReferenceLine
                          x={daysSinceSpray}
                          stroke="var(--chart-info)"
                          strokeDasharray="3 3"
                          label={{ value: `الحصاد بعد ${daysSinceSpray} يوم`, position: 'top', fontSize: 10, fill: 'var(--chart-info)' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="w-full h-36 flex items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-xs text-slate-600 dark:text-slate-400 text-center px-3">
                    لا توجد معالجة بمبيد — لا يوجد منحنى اضمحلال (المتبقيات 0 ppm)
                  </div>
                )}
              </div>
            )}

            {/* إعادة تعيين */}
            <button
              onClick={resetSim}
              className="w-full py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold transition-all active:scale-[0.97] text-sm flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} />
              إعادة المحاكاة
            </button>

            {/* التشخيص النهائي المتقدم */}
            <motion.div
              key={`export-${sprayed}-${clampedHarvestDay}-${selectedPesticide}-${hasRain}-${isRushOrder}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {!sprayed ? (
                <Alert type="info" title="ℹ المنتج نظيف — متبقيات 0 ppm">
                  المتبقيات 0 ppm ≤ MRL ({pesticide.mrl} ppm): الشحنة تجتاز الحدود قانونياً ويمكن تصديرها دون رش.
                  الرش أداة لمكافحة الآفات وليس شرطاً للتصدير؛ جرّب رش مبيد ثم اضبط يوم الحصاد بعد PHI ({pesticide.phi} يوماً)
                  للوصول إلى الربح التصديري {crop.exportProfit.toLocaleString()}€.
                </Alert>
              ) : isRejected ? (
                <Alert type="danger" title="🚨 مرفوض! الشحنة محجوزة في جمارك الاتحاد الأوروبي">
                  {notApproved && (
                    <>{pesticide.name} غير مصرح به في الاتحاد الأوروبي (محظور منذ 2020)؛ استخدامه يرفض الشحنة حتى لو كانت المتبقيات تحت الحد الافتراضي. </>
                  )}
                  {exceedsMrl && (
                    <>المتبقيات {residueLevel.toFixed(3)} ppm تتجاوز الحد المسموح ({pesticide.mrl} ppm). </>
                  )}
                  {phiFailed && (
                    <>لم تحترم فترة ما قبل الحصاد: {daysSinceSpray} يوم فقط منذ آخر رش مقابل PHI = {pesticide.phi} يوم. </>
                  )}
                  المبيد المستخدم: {pesticide.name} (نصف العمر {pesticide.halfLife} يوم). كان يجب الانتظار {daysToSafe} يوماً على الأقل من آخر رش.
                  الخسارة: شحنة مرفوضة (تكلفة شحن/تخزين مقدّرة ~{(crop.baseProfit * 0.3).toFixed(0)}€) بدلاً من ربح {crop.exportProfit.toLocaleString()}€؛
                  ويمكن بيعها محلياً إن سُمح بذلك بسعر أقل (~{crop.baseProfit.toLocaleString()}€).
                  {hasRain ? " المطر سرّع بعض اضمحلال المتبقيات لكنه لم يكفِ." : ""}
                  {isRushOrder ? " الطلب العاجل فرض حصاداً خلال 7 أيام من آخر رش — هذا هو الثمن." : ""}
                </Alert>
              ) : (
                <Alert type="success" title="✅ مقبول! الشحنة معتمدة للتصدير إلى الاتحاد الأوروبي">
                  {sprayed
                    ? <>المتبقيات {residueLevel.toFixed(3)} ppm ≤ MRL ({pesticide.mrl} ppm)، ومرّ {daysSinceSpray} يوماً ≥ PHI ({pesticide.phi} يوم). </>
                    : <>المنتج غير مرشوش ومتبقياته 0 ppm ≤ MRL ({pesticide.mrl} ppm). </>}
                  الربح: {profit.toLocaleString()}€.
                  {hasRain ? " المطر سرّع اضمحلال المبيد قليلاً." : ""}
                  {isRushOrder ? " رغم ضغط الطلب العاجل التزمت بفترة الأمان." : ""}
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
