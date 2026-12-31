import { useState } from "react";
import {
  Wheat,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";
import { NUTRIENT_BANDS } from "../science/constants";

export const PotassiumSimulator = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [kLevel, setKLevel] = useState(30);

  const K_BAND = NUTRIENT_BANDS.potassium;
  const isDeficiency = kLevel < K_BAND.deficiencyBelow;
  const isOptimal = kLevel >= K_BAND.optimalMin && kLevel < K_BAND.excessAtOrAbove;
  const isExcess = kLevel >= K_BAND.excessAtOrAbove;

  const fruitScale = 0.55 + 0.45 * (1 - Math.exp(-kLevel / 45));
  const fruitColor =
    kLevel < 40 ? "#fde047" : kLevel < 70 ? "#facc15" : "#f97316";
  // مؤشر Brix تقديري غير خطي (مواد صلبة ذائبة، وليست سكراً خالصاً)
  const brix = 4 + 10 * (1 - Math.exp(-kLevel / 35));

  const leafEdgeColor = isDeficiency ? "#78350f" : "#16a34a";

  const flowDuration = kLevel > 10 ? 50 / kLevel : 1;

  const statusColor = isDeficiency
    ? "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700"
    : isOptimal
      ? "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700"
      : "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700";
  const statusText = isDeficiency
    ? "🔴 الطريق مغلق"
    : isOptimal
      ? "🟢 حركة ممتازة"
      : "🟡 تشبع";

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-red-200 dark:border-red-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-red-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-orange-200/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-red-400 to-orange-500 rounded-2xl shadow-lg shadow-red-200/50">
              <Wheat className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                مختبر الجودة (البوتاسيوم K)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                بوتاسيوم — تنظيم ضغط اللحاء وجودة الثمار (مؤشرات نسبية)
              </p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              statusColor
            )}
            animate={isDeficiency ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {statusText}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== SVG Panel ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <svg viewBox="0 0 260 280" className="w-full h-full" role="img" aria-label="رسم يوضح انتقال السكر من الورقة إلى الثمرة ومؤشر الجودة حسب البوتاسيوم">
              <defs>
                <linearGradient id="branchGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#78350f" />
                  <stop offset="100%" stopColor="#92400e" />
                </linearGradient>
                <radialGradient
                  id="fruitGlow"
                  cx="50%"
                  cy="50%"
                  r="60%"
                >
                  <stop offset="0%" stopColor={fruitColor} stopOpacity="1" />
                  <stop
                    offset="100%"
                    stopColor={fruitColor}
                    stopOpacity="0.6"
                  />
                </radialGradient>
                <filter id="glowK">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Background */}
              <rect
                x="0"
                y="0"
                width="260"
                height="280"
                fill={isDark ? "#0f172a" : "#fafaf9"}
                rx="8"
              />

              {/* Main branch */}
              <path
                d="M10,140 L250,140"
                stroke="url(#branchGrad)"
                strokeWidth="7"
                strokeLinecap="round"
              />

              {/* === Leaf (factory) === */}
              <g transform="translate(45, 140) rotate(-20)">
                <path
                  d="M0,0 L0,-15"
                  stroke="#16a34a"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M0,-15 Q-35,-50 0,-90 Q35,-50 0,-15"
                  fill="#22c55e"
                  stroke={leafEdgeColor}
                  strokeWidth={isDeficiency ? "5" : "0"}
                  animate={{ scale: isDeficiency ? 0.9 : 1 }}
                  transition={{ type: "spring", stiffness: 40 }}
                />
                <motion.path
                  d="M0,-15 L0,-80"
                  stroke="#14532d"
                  strokeWidth="1.5"
                  opacity="0.4"
                />
                <path
                  d="M0,-30 L-12,-40 M0,-30 L12,-40 M0,-50 L-10,-58 M0,-50 L10,-58"
                  stroke="#14532d"
                  strokeWidth="1"
                  opacity="0.3"
                />

                <AnimatePresence>
                  {isDeficiency && (
                    <motion.text
                      x="0"
                      y="-98"
                      textAnchor="middle"
                      fontSize="8"
                      fill={isDark ? "#fcd34d" : "#78350f"}
                      fontWeight="bold"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      ▲ احتراق الحواف
                    </motion.text>
                  )}
                </AnimatePresence>
              </g>

              {/* === Fruit (storage) === */}
              <g transform="translate(220, 140)">
                <path
                  d="M0,0 L0,15"
                  stroke="#16a34a"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <motion.circle
                  cx="0"
                  cy="15"
                  r="35"
                  fill="url(#fruitGlow)"
                  stroke={fruitColor}
                  strokeWidth="1"
                  animate={{ scale: fruitScale }}
                  transition={{ type: "spring", stiffness: 40 }}
                  style={{ originX: "0px", originY: "15px" }}
                />
                {/* Shine */}
                <motion.ellipse
                  cx="-8"
                  cy="8"
                  rx="8"
                  ry="4"
                  fill="white"
                  opacity="0.3"
                  animate={{ scale: fruitScale }}
                  style={{ originX: "0px", originY: "15px" }}
                />
                {/* Brix label */}
                <text
                  x="0"
                  y="18"
                  textAnchor="middle"
                  fontSize="10"
                  fill={kLevel > 40 ? "white" : isDark ? "#fcd34d" : "#78350f"}
                  fontWeight="black"
                >
                  {brix.toFixed(1)}°
                </text>
              </g>

              {/* === Sugar traffic animation === */}
              <AnimatePresence>
                {kLevel > 10 &&
                  Array.from({ length: 5 }).map((_, i) => (
                    <motion.circle
                      key={`traffic-${i}`}
                      r="4"
                      fill="#fbbf24"
                      stroke="#f59e0b"
                      strokeWidth="1"
                      initial={{ opacity: 0 }}
                      animate={{
                        opacity: [0, 1, 1, 0],
                        x: [60, 120, 180, 220],
                        y: [120, 125, 130, 155],
                      }}
                      transition={{
                        duration: flowDuration,
                        repeat: Infinity,
                        delay: i * (flowDuration / 5),
                        ease: "linear",
                      }}
                    />
                  ))}
              </AnimatePresence>

              {/* Labels */}
              <text
                x="45"
                y="170"
                textAnchor="middle"
                fontSize="8"
                fill={isDark ? "#4ade80" : "#16a34a"}
                fontWeight="bold"
              >
                المصنع (ورقة)
              </text>
              <text
                x="220"
                y="185"
                textAnchor="middle"
                fontSize="8"
                fill={isDark ? "#fb923c" : "#ea580c"}
                fontWeight="bold"
              >
                المخزن (ثمرة)
              </text>

              {/* === Bottom gauge: Brix === */}
              <g transform="translate(5, 258)">
                <rect
                  x="0"
                  y="0"
                  width="250"
                  height="16"
                  rx="4"
                  fill={isDark ? "#1e293b" : "white"}
                  opacity="0.85"
                  stroke={isDark ? "#334155" : "#e2e8f0"}
                  strokeWidth="1"
                />
                <text
                  x="5"
                  y="11"
                  fontSize="6"
                  fill={isDark ? "#94a3b8" : "#64748b"}
                  fontWeight="bold"
                >
                  مواد صلبة ذائبة (Brix)
                </text>
                <rect
                  x="55"
                  y="3"
                  width="140"
                  height="10"
                  rx="3"
                  fill={isDark ? "#334155" : "#e2e8f0"}
                />
                <rect
                  x="55"
                  y="3"
                  height="10"
                  rx="3"
                  width={Math.min(140, (brix / 14) * 140)}
                  fill={
                    brix < 5
                      ? "#ef4444"
                      : brix < 8
                        ? "#f59e0b"
                        : "#22c55e"
                  }
                />
                <text
                  x="200"
                  y="11"
                  fontSize="7"
                  fontFamily="monospace"
                  fill={isDark ? "#e2e8f0" : "#1e293b"}
                  fontWeight="bold"
                >
                  {brix.toFixed(1)}°Bx
                </text>
              </g>
            </svg>
          </div>

          {/* ===== Controls Panel ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="مستوى البوتاسيوم (K) — مؤشر نسبي"
              value={kLevel}
              min={0}
              max={100}
              unit="%"
              color={isDeficiency ? "rose" : "amber"}
              onChange={(e) => setKLevel(Number(e.target.value))}
            />

            {/* Quick metrics */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white rounded-xl border border-slate-200 p-2 dark:bg-slate-800 dark:border-slate-700">
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">
                  حجم الثمرة (نسبي)
                </div>
                <div className="text-sm font-black font-mono text-orange-700 dark:text-orange-300">
                  {(fruitScale * 100).toFixed(0)}%
                </div>
                <div className="w-full h-1 bg-slate-200 rounded-full mt-1 overflow-hidden dark:bg-slate-700">
                  <motion.div
                    className="h-full bg-orange-500 rounded-full"
                    animate={{ width: `${fruitScale * 100}%` }}
                    transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-2 dark:bg-slate-800 dark:border-slate-700">
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">
                  Brix تقديري
                </div>
                <div className="text-sm font-black font-mono text-amber-700 dark:text-amber-300">
                  {brix.toFixed(1)}°
                </div>
                <div className="w-full h-1 bg-slate-200 rounded-full mt-1 overflow-hidden dark:bg-slate-700">
                  <motion.div
                    className="h-full bg-amber-500 rounded-full"
                    animate={{ width: `${Math.min(100, (brix / 14) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-2 dark:bg-slate-800 dark:border-slate-700">
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">
                  سرعة النقل
                </div>
                <div className="text-sm font-black font-mono text-red-700 dark:text-red-300">
                  {kLevel > 10
                    ? `${(1 / (flowDuration || 1) * 10).toFixed(1)}x`
                    : "متوقفة"}
                </div>
              </div>
            </div>

            {/* Diagnosis */}
            <motion.div
              key={`k-${kLevel}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isDeficiency ? (
                <Alert
                  type="danger"
                  title={`🔴 نقص بوتاسيوم — احتراق الحواف!`}
                >
                  البوتاسيوم عند {kLevel.toFixed(0)}% — أقل من {K_BAND.deficiencyBelow}%. البوتاسيوم
                  ينظّم الضغط الأسموزي وفرق الجهد اللازمين لتحميل السكر في اللحاء
                  ونقله؛ عند نقصه يضعف النقل. النتيجة: ثمار أصغر ({(fruitScale * 100).toFixed(0)}%)
                  وجودة أقل (Brix تقديري {brix.toFixed(1)}°)، ويختل تنظيم الضغط
                  والنقل فتموت أنسجة الحواف وتظهر محترقة.
                </Alert>
              ) : isExcess ? (
                <Alert
                  type="warning"
                  title={`🟡 زيادة في البوتاسيوم`}
                >
                  البوتاسيوم عند {kLevel.toFixed(0)}% — بلغ {K_BAND.excessAtOrAbove}% أو تجاوزها. رغم أن
                  الثمار كبيرة نسبياً ({(fruitScale * 100).toFixed(0)}%) والمواد
                  الصلبة الذائبة مرتفعة (Brix تقديري {brix.toFixed(1)}°)، إلا أن
                  الزيادة قد تمنع امتصاص الكالسيوم والمغنيسيوم. حافظ على التوازن بين {K_BAND.optimalMin}% وأقل من {K_BAND.excessAtOrAbove}%.
                </Alert>
              ) : (
                <Alert
                  type="success"
                  title={`✅ نقل جيد للسكر — جودة أفضل`}
                >
                  البوتاسيوم عند {kLevel.toFixed(0)}% — في النطاق المناسب.
                  يدعم نقل السكريات وتحميلها في اللحاء ويحسّن حجم الثمرة
                  وجودتها ضمن إدارة متوازنة مع الماء والضوء والحمل
                  ({(fruitScale * 100).toFixed(0)}%، Brix تقديري {brix.toFixed(1)}°).
                  (Brix يقيس المواد الصلبة الذائبة لا السكر الخالص).
                </Alert>
              )}
            </motion.div>

            {isOptimal && (
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-2 text-center text-xs text-orange-700 font-bold dark:from-orange-900/30 dark:to-amber-900/30 dark:border-orange-800 dark:text-orange-300">
                💡 البوتاسيوم يحسّن حجم الثمار وجودتها ضمن برنامج متوازن؛
                وBrix مؤشر للمواد الصلبة الذائبة لا للسكر الخالص — حافظ على {K_BAND.optimalMin}% إلى أقل من {K_BAND.excessAtOrAbove}%.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
