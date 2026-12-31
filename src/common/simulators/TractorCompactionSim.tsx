import { useState } from "react";
import { Tractor, Droplets, Maximize2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

type Moisture = "dry" | "moist" | "wet";
type TireWidth = "narrow" | "medium" | "wide";

const moistureLabels: Record<Moisture, string> = {
  dry: "جافة",
  moist: "رطبة",
  wet: "مبللة",
};

const moistureColors: Record<Moisture, string> = {
  dry: "bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-200",
  moist: "bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200",
  wet: "bg-blue-50 border-blue-300 text-blue-800 dark:bg-blue-950/40 dark:border-blue-700 dark:text-blue-200",
};

const tireLabels: Record<TireWidth, string> = {
  narrow: "ضيق",
  medium: "متوسط",
  wide: "عريض",
};

const tireWidths: Record<TireWidth, number> = {
  narrow: 30,
  medium: 44,
  wide: 60,
};

const MoistureButton = ({
  value,
  label,
  active,
  onClick,
}: {
  value: Moisture;
  label: string;
  active: boolean;
  onClick: (value: Moisture) => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={() => onClick(value)}
    className={cn(
      "px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all",
      active
        ? moistureColors[value]
        : "border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
    )}
  >
    {label}
  </button>
);

const TireButton = ({
  value,
  label,
  active,
  onClick,
}: {
  value: TireWidth;
  label: string;
  active: boolean;
  onClick: (value: TireWidth) => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={() => onClick(value)}
    className={cn(
      "px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all",
      active
        ? "bg-purple-50 border-purple-300 text-purple-800 dark:bg-purple-950/40 dark:border-purple-700 dark:text-purple-200"
        : "border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
    )}
  >
    {label}
  </button>
);

export const TractorCompactionSim = () => {
  const [moisture, setMoisture] = useState<Moisture>("dry");
  const [weight, setWeight] = useState(4);
  const [tireWidth, setTireWidth] = useState<TireWidth>("medium");

  // Physics calculations
  const moistureFactor =
    moisture === "dry" ? 0.3 : moisture === "moist" ? 0.6 : 1.0;
  const tireFactor =
    tireWidth === "narrow" ? 1.2 : tireWidth === "medium" ? 0.8 : 0.5;

  // Calibrated so max (10 t, wet, narrow) reaches 100% and typical heavy/wet combos reach moderate/severe.
  const compactionForce = Math.min(100, weight * moistureFactor * tireFactor * 8.5);
  // Compaction layer forms at 20-30 cm (chapter: roots stop at ~20-30 cm in severe compaction).
  const hardpanDepth = 20 + compactionForce * 0.1;
  // Potential rooting depth falls with compaction (70 cm healthy -> 35 cm severe);
  // when a hardpan exists roots are stopped at its depth.
  const potentialRootDepthCm = 70 - compactionForce * 0.35;
  const rootPenetration = Math.round((potentialRootDepthCm / 70) * 100);

  // Pores data
  const totalPores = 40;
  const collapsedPores = Math.round((compactionForce / 100) * totalPores);
  const intactPores = totalPores - collapsedPores;

  // Generate pore positions
  const porePositions = Array.from({ length: totalPores }).map((_, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    return {
      x: 12 + col * 22,
      y: 75 + row * 22,
      collapsed: i < collapsedPores,
    };
  });

  // Root segments
  const rootSegments = 5;

  const isSevere = compactionForce > 70;
  const isModerate = compactionForce > 40 && compactionForce <= 70;
  const hasHardpan = isModerate || isSevere;

  const statusStyle = isSevere
    ? "border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-300"
    : isModerate
      ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300"
      : "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300";

  const cardStyle = isSevere
    ? "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
    : isModerate
      ? "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800/60"
      : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60";

  const valueStyle = isSevere
    ? "text-red-700 dark:text-red-400"
    : isModerate
      ? "text-amber-700 dark:text-amber-400"
      : "text-emerald-700 dark:text-emerald-400";

  const getStatusLabel = () => {
    if (isSevere) return "خطر — انضغاط شديد";
    if (isModerate) return "تنبيه — انضغاط متوسط";
    return "صحي — تهوية جيدة";
  };

  const barWidth = Math.min(180, Math.max(0, compactionForce * 1.8));
  const tirePx = tireWidths[tireWidth];

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-amber-200 dark:border-amber-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-orange-200/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        {/* ===== الهيدر ===== */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl shadow-lg shadow-amber-200/50">
              <Tractor className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">ميكانيكا التربة — الانضغاط (Soil Compaction)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">تأثير وزن الجرار وعرض الإطار على بنية التربة</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              statusStyle
            )}
            animate={isSevere ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {getStatusLabel()}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== Visual Lab ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative">
            <svg viewBox="0 0 200 280" className="w-full h-full" role="img" aria-label={`رسم تربة: انضغاط ${compactionForce.toFixed(0)}%، هاردبان على عمق ${hardpanDepth.toFixed(0)} سم، مسام سليمة ${intactPores} من ${totalPores}`}>
              <title>مقطع تربة يوضح تأثير وزن الجرار والرطوبة وعرض الإطار على المسام والهاردبان والجذور</title>
              <defs>
                <radialGradient id="skyCompGrad" cx="50%" cy="10%" r="50%">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="100%" stopColor="#fef3c7" />
                </radialGradient>
              </defs>
              <rect width="200" height="280" fill="url(#skyCompGrad)" rx="8" />

              {/* === Sky === */}
              <rect x="0" y="0" width="200" height="50" fill="#e0f2fe" opacity="0.5" />

              {/* === Soil Layers === */}
              <rect x="0" y="50" width="200" height="90" fill="#92400e" opacity="0.7" />
              <rect x="0" y="140" width="200" height="140" fill="#78350f" opacity="0.8" />

              {/* === Hardpan Layer === */}
              {hasHardpan ? (
                <motion.rect
                  x="0"
                  y={50 + hardpanDepth}
                  width="200"
                  height="8"
                  fill="#450a0a"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.8 }}
                  transition={{ duration: 0.5 }}
                />
              ) : null}

              {/* === Soil Pores (air pockets) === */}
              {porePositions.map((pore, i) => (
                <circle
                  key={i}
                  cx={pore.x}
                  cy={pore.y}
                  r={pore.collapsed ? 1.5 : 4}
                  fill={pore.collapsed ? "#1c1917" : "#fef3c7"}
                  stroke={pore.collapsed ? "none" : "#d6d3d1"}
                  strokeWidth="0.5"
                  opacity={pore.collapsed ? 0.4 : 0.7}
                />
              ))}

              {/* === Plant and Roots === */}
              <g transform="translate(100, 50)">
                <rect x="-2" y="-30" width="4" height="30" fill="#16a34a" rx="1" />
                <motion.path d="M-2,-25 Q-15,-35 -10,-20" fill="#22c55e" animate={{ scale: isSevere ? 0.6 : 1 }} style={{ transformOrigin: "-2px -25px" }} />
                <motion.path d="M2,-20 Q15,-30 10,-15" fill="#22c55e" animate={{ scale: isSevere ? 0.6 : 1 }} style={{ transformOrigin: "2px -20px" }} />
                <motion.path d="M-2,-15 Q-12,-22 -8,-10" fill="#22c55e" animate={{ scale: isSevere ? 0.6 : 1 }} style={{ transformOrigin: "-2px -15px" }} />

                {Array.from({ length: rootSegments }).map((_, i) => {
                  const angle = 50 + i * 20;
                  const rad = (angle * Math.PI) / 180;
                  const reachableDepth = hasHardpan
                    ? Math.min(potentialRootDepthCm, hardpanDepth)
                    : potentialRootDepthCm;
                  const rootLen = Math.min(80, reachableDepth * 1.5);
                  const dx = Math.cos(rad) * rootLen;
                  const dy = Math.sin(rad) * rootLen;
                  const hitsHardpan = hasHardpan && dy > hardpanDepth;
                  const endY = hitsHardpan ? hardpanDepth : dy;
                  const endX = hitsHardpan ? (dx * hardpanDepth) / dy : dx;
                  return (
                    <g key={`root-${i}`}>
                      <motion.path
                        d={`M0,0 Q${(dx * 0.3).toFixed(1)},${Math.min(dy * 0.3, hardpanDepth).toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)}`}
                        stroke={hitsHardpan ? "#dc2626" : isSevere ? "#fbbf24" : "#92400e"}
                        strokeWidth="2" fill="none" strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                      />
                      {hitsHardpan && (
                        <motion.path
                          d={`M${endX.toFixed(1)},${hardpanDepth.toFixed(1)} L${(endX + 15).toFixed(1)},${hardpanDepth.toFixed(1)}`}
                          stroke="#dc2626" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeDasharray="3 2"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
                        />
                      )}
                    </g>
                  );
                })}
              </g>

              {/* === Tractor Tire (horizontal width = contact width) === */}
              <motion.g
                animate={{ y: isSevere ? [0, 2, 0] : isModerate ? [0, 1, 0] : 0 }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <ellipse cx="100" cy="49" rx={tirePx / 2} ry="4" fill="black" opacity="0.2" />
                <rect x={100 - tirePx / 2} y="30" width={tirePx} height="18" rx="7" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
                {Array.from({ length: 5 }).map((_, i) => (
                  <rect
                    key={i}
                    x={100 - tirePx / 2 + 5 + i * ((tirePx - 14) / 4)}
                    y="34"
                    width="4"
                    height="10"
                    rx="1"
                    fill="#334155"
                  />
                ))}
                <rect x="95" y="24" width="10" height="7" rx="2" fill="#64748b" />
                <text x="100" y="43" textAnchor="middle" fontSize="7" fill="#e2e8f0" fontWeight="bold">{weight} طن</text>
              </motion.g>

              {/* === Compaction force indicator === */}
              <g transform="translate(10, 260)">
                <rect x="0" y="0" width="180" height="6" rx="3" fill="#e2e8f0" />
                <rect
                  x="0" y="0" width={barWidth} height="6" rx="3"
                  fill={isSevere ? "#dc2626" : isModerate ? "#f59e0b" : "#22c55e"}
                />
              </g>

              {hasHardpan ? (
                <text x="100" y={50 + hardpanDepth + 18} textAnchor="middle" fontSize="6" fill="#fecaca" fontWeight="bold">
                  ● Hardpan (طبقة منضغطة) {hardpanDepth.toFixed(0)} سم
                </text>
              ) : null}
            </svg>
          </div>

          {/* ===== Dashboard Controls ===== */}
          <div className="flex-1 space-y-3">
            {/* Soil Moisture */}
            <div className="bg-blue-50 dark:bg-blue-950/40 rounded-2xl p-4 border border-blue-200 dark:border-blue-800/60">
              <div className="flex items-center gap-2 mb-3">
                <Droplets size={16} className="text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-bold text-blue-800 dark:text-blue-200">رطوبة التربة</span>
              </div>
              <div className="flex gap-2">
                <MoistureButton value="dry" label="جافة" active={moisture === "dry"} onClick={setMoisture} />
                <MoistureButton value="moist" label="رطبة" active={moisture === "moist"} onClick={setMoisture} />
                <MoistureButton value="wet" label="مبللة" active={moisture === "wet"} onClick={setMoisture} />
              </div>
            </div>

            {/* Tractor Weight */}
            <Slider
              label="وزن الجرار"
              aria-label="وزن الجرار بالطن"
              value={weight}
              min={2}
              max={10}
              unit="طن"
              color={weight >= 8 ? "rose" : weight >= 5 ? "amber" : "emerald"}
              onChange={(e) => setWeight(Number(e.target.value))}
            />

            {/* Tire Width */}
            <div className="bg-purple-50 dark:bg-purple-950/40 rounded-2xl p-4 border border-purple-200 dark:border-purple-800/60">
              <div className="flex items-center gap-2 mb-3">
                <Maximize2 size={16} className="text-purple-600 dark:text-purple-400" />
                <span className="text-sm font-bold text-purple-800 dark:text-purple-200">عرض الإطار</span>
              </div>
              <div className="flex gap-2">
                <TireButton value="narrow" label="ضيق" active={tireWidth === "narrow"} onClick={setTireWidth} />
                <TireButton value="medium" label="متوسط" active={tireWidth === "medium"} onClick={setTireWidth} />
                <TireButton value="wide" label="عريض" active={tireWidth === "wide"} onClick={setTireWidth} />
              </div>
              <div className="text-[11px] text-purple-700 dark:text-purple-300 mt-2 font-bold">
                {tireWidth === "narrow"
                  ? "إطار ضيق ← ضغط عالي على التربة"
                  : tireWidth === "medium"
                    ? "إطار متوسط ← توازن مقبول"
                    : "إطار عريض ← توزيع ممتاز للوزن"}
              </div>
            </div>

            {/* Soil Health Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className={cn("rounded-xl p-3 border", cardStyle)}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">المسام الهوائية</div>
                <div className={cn("text-lg font-black font-mono", valueStyle)}>
                  {intactPores}/{totalPores}
                </div>
              </div>
              <div className={cn("rounded-xl p-3 border", cardStyle)}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">اختراق الجذور</div>
                <div className={cn("text-lg font-black font-mono", valueStyle)}>
                  {rootPenetration}%
                </div>
              </div>
            </div>

            {/* Diagnosis */}
            <motion.div
              key={`compaction-${compactionForce.toFixed(0)}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              aria-live="polite"
            >
              {isSevere ? (
                <Alert type="danger" title="🚨 انضغاط شديد — طبقة Hardpan تكونت!">
                  وزن {weight} طن × رطوبة {moistureLabels[moisture]} × إطار {tireLabels[tireWidth]} = قوة انضغاط {compactionForce.toFixed(0)}%.
                  المسام الهوائية انهارت ({intactPores}/{totalPores}). الجذور لا تستطيع اختراق الـ Hardpan على عمق {hardpanDepth.toFixed(0)} سم.
                  المحصول سينخفض بشدة. الحل: استخدم أرضاً جافة أو إطارات عريضة أو قلل الوزن.
                </Alert>
              ) : isModerate ? (
                <Alert type="warning" title="⚠ انضغاط متوسط — راقب الوضع">
                  قوة الانضغاط {compactionForce.toFixed(0)}%. بعض المسام الهوائية انهارت ({intactPores}/{totalPores}).
                  الجذور بدأت تواجه صعوبة عند {hardpanDepth.toFixed(0)} سم. يمكن تحسين الوضع باستخدام إطارات أوسع أو انتظار حتى تجف التربة.
                </Alert>
              ) : (
                <Alert type="success" title="✅ تربة صحية — تهوية جيدة">
                  قوة انضغاط منخفضة ({compactionForce.toFixed(0)}%).
                  {intactPores === totalPores
                    ? `جميع المسام الهوائية سليمة (${intactPores}/${totalPores}).`
                    : `معظم المسام الهوائية سليمة (${intactPores}/${totalPores}).`}
                  الجذور تنمو بحرية دون عوائق. استمر في استخدام الإطارات العريضة وتجنب العمل في تربة رطبة.
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
