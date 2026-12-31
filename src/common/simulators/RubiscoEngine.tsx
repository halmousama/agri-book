import { useState } from "react";
import {
  Wind,
  Zap,
  Cpu,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

type PlantType = "c3" | "c4";

export const RubiscoEngine = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [plantType, setPlantType] = useState<PlantType>("c3");
  const [temperature, setTemperature] = useState(25);

  const isC3 = plantType === "c3";
  const reset = () => {
    setPlantType("c3");
    setTemperature(25);
  };

  // منحنيات تقريبية متصلة: التنفس الضوئي يزداد تدريجياً مع الحرارة في C3،
  // وC4 أكثر تحملاً لكن كفاءته تنخفض أيضاً فوق ~35-40°C
  let efficiency = 100;
  if (isC3) {
    if (temperature <= 25) {
      efficiency = 100;
    } else if (temperature <= 35) {
      efficiency = 100 - (temperature - 25) * 3.5;
    } else {
      efficiency = Math.max(20, 65 - (temperature - 35) * 3);
    }
  } else if (temperature > 35) {
    efficiency = Math.max(30, 100 - (temperature - 35) * 5);
  }

  const co2Fixed = Math.round(efficiency);
  const loss = 100 - co2Fixed;

  const engineColor =
    efficiency < 50
      ? "#ef4444"
      : efficiency < 80
        ? "#f59e0b"
        : "#22c55e";

  const statusColor =
    efficiency < 50
      ? "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700/60"
      : efficiency < 80
        ? "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700/60"
        : "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700/60";
  const statusText =
    efficiency < 50
      ? "🔴 فقدان كبير للكفاءة"
      : efficiency < 80
        ? "🟡 أداء متوسط/إجهاد"
        : "🟢 كفاءة عالية";

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-emerald-200 dark:border-emerald-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-emerald-400 to-green-500 rounded-2xl shadow-lg shadow-emerald-200/50">
              <Cpu className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                محرك Rubisco (C3 vs C4)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                إنزيم التمثيل الضوئي — كفاءة تثبيت الكربون
              </p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2 flex items-center gap-1.5",
              statusColor
            )}
            animate={
              efficiency < 50 ? { scale: [1, 1.03, 1] } : {}
            }
            transition={efficiency < 50 ? { duration: 1.5, repeat: Infinity } : undefined}
          >
            {efficiency < 50 && (
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
            )}
            {plantType.toUpperCase()} — {statusText}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== SVG Panel ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            {/* Microscope background */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  "radial-gradient(circle, #fff 1px, transparent 1px)",
                backgroundSize: "14px 14px",
              }}
            />

            <svg
              viewBox="0 0 200 280"
              className="w-full h-full relative z-10"
              role="img"
              aria-label={`رسم توضيحي لمحرك Rubisco في نبات ${isC3 ? "C3" : "C4"} عند ${temperature} درجة، بكفاءة نسبية ${Math.round(efficiency)}%`}
            >
              <title>محرك Rubisco وكفاءة تثبيت الكربون حسب نوع النبات والحرارة</title>
              <defs>
                <filter id="glowRub">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <linearGradient id="membraneGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#334155" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#1e293b" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              <rect
                x="5"
                y="5"
                width="190"
                height="270"
                rx="16"
                fill="url(#membraneGrad)"
                stroke="#334155"
                strokeWidth="1.5"
                opacity="0.4"
              />

              {/* === CO2 molecules === */}
              {Array.from({
                length: efficiency < 60 ? 1 : 4,
              }).map((_, i) => (
                <motion.circle
                  key={`co2-${i}`}
                  cx={20 + i * 8}
                  cy={40 + i * 18}
                  r="4"
                  fill="#22c55e"
                  opacity="0.8"
                  animate={{
                    x: [0, 70],
                    opacity: [0.8, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: "linear",
                  }}
                />
              ))}

              {/* === O2 (wrong) molecules when photorespiration rises === */}
              <AnimatePresence>
                {isC3 &&
                  temperature > 30 &&
                  Array.from({ length: temperature > 35 ? 3 : 1 }).map((_, i) => (
                    <motion.circle
                      key={`o2-bad-${i}`}
                      cx={30 + i * 10}
                      cy={80 + i * 15}
                      r="4"
                      fill="#ef4444"
                      opacity="0.8"
                      animate={{
                        x: [0, 70],
                        opacity: [0.8, 0],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.2,
                        ease: "linear",
                      }}
                    />
                  ))}
              </AnimatePresence>

              {/* === Rubisco Engine === */}
              <g transform="translate(100, 120)">
                <motion.g
                  animate={
                    efficiency < 60
                      ? { rotate: [0, 4, -4, 0] }
                      : { rotate: 0 }
                  }
                  transition={
                    efficiency < 60
                      ? { duration: 0.3, repeat: Infinity }
                      : {}
                  }
                >
                  {/* Outer shell */}
                  <rect
                    x="-38"
                    y="-38"
                    width="76"
                    height="76"
                    rx="10"
                    fill={engineColor}
                    opacity="0.85"
                  />
                  {/* Inner core */}
                  <rect
                    x="-28"
                    y="-28"
                    width="56"
                    height="56"
                    rx="6"
                    fill={isC3 ? "#1e293b" : "#0f172a"}
                  />

                  {/* C4 Turbo Shield */}
                  {!isC3 && (
                    <g>
                      <rect
                        x="-32"
                        y="-32"
                        width="64"
                        height="64"
                        rx="8"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2"
                        strokeDasharray="4 2"
                        opacity="0.8"
                      />
                      <text
                        x="0"
                        y="-10"
                        textAnchor="middle"
                        fontSize="8"
                        fill="#38bdf8"
                        fontWeight="bold"
                      >
                        مضخة PEP
                      </text>
                      <text
                        x="0"
                        y="6"
                        textAnchor="middle"
                        fontSize="8"
                        fill="#38bdf8"
                        fontWeight="bold"
                      >
                        🔒
                      </text>
                    </g>
                  )}

                  {/* Engine label */}
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fontSize="11"
                    fill="white"
                    fontWeight="bold"
                  >
                    {isC3 ? "C3" : "C4"}
                  </text>
                  <text
                    x="0"
                    y="16"
                    textAnchor="middle"
                    fontSize="8"
                    fill="#94a3b8"
                  >
                    Rubisco
                  </text>
                </motion.g>

                {/* Sugar output */}
                {efficiency >= 30 && (
                  <motion.g animate={{ x: [0, 40], opacity: [1, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
                    <rect x="70" y="-6" width="12" height="12" rx="3" fill="#fbbf24" />
                  </motion.g>
                )}

                {/* Photorespiration warning */}
                <AnimatePresence>
                  {isC3 && temperature > 35 && (
                    <motion.g
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <text
                        x="0"
                        y="-50"
                        textAnchor="middle"
                        fontSize="8"
                        fill="#ef4444"
                        fontWeight="bold"
                      >
                        ⚠ Photorespiration!
                      </text>
                      <path
                        d="M-20,-45 Q20,-60 -20,-45"
                        stroke="#ef4444"
                        strokeWidth="1.5"
                        fill="none"
                        opacity="0.7"
                      />
                    </motion.g>
                  )}
                </AnimatePresence>
              </g>

              {/* === Labels === */}
              {efficiency > 30 && (
                <text
                  x="155"
                  y="170"
                  fontSize="8"
                  fill="#fbbf24"
                  fontWeight="bold"
                >
                  🍬 سكر
                </text>
              )}
              {isC3 && temperature > 35 && (
                <text
                  x="25"
                  y="200"
                  fontSize="8"
                  fill="#ef4444"
                  fontWeight="bold"
                >
                  🔥 فقدان كربون/طاقة
                </text>
              )}

              {/* === Bottom gauge: Efficiency === */}
              <g transform="translate(5, 258)">
                <rect
                  x="0"
                  y="0"
                  width="190"
                  height="16"
                  rx="4"
                  fill={isDark ? "#1e293b" : "#ffffff"}
                  opacity="0.92"
                  stroke={isDark ? "#64748b" : "#334155"}
                  strokeWidth="1"
                />
                <text
                  x="5"
                  y="11"
                  fontSize="8"
                  fill={isDark ? "#cbd5e1" : "#475569"}
                  fontWeight="bold"
                >
                  الكفاءة
                </text>
                <rect
                  x="50"
                  y="3"
                  width="95"
                  height="10"
                  rx="3"
                  fill={isDark ? "#334155" : "#1e293b"}
                />
                <rect
                  x="50"
                  y="3"
                  width={Math.max(0, Math.min(95, (efficiency / 100) * 95))}
                  height="10"
                  rx="3"
                  fill={
                    efficiency < 40
                      ? "#ef4444"
                      : efficiency < 70
                        ? "#f59e0b"
                        : "#22c55e"
                  }
                />
                <text
                  x="150"
                  y="11"
                  fontSize="8"
                  fontFamily="monospace"
                  fill={isDark ? "#e2e8f0" : "#1e293b"}
                  fontWeight="bold"
                >
                  {Math.round(efficiency)}%
                </text>
              </g>
            </svg>

            {/* Plant type buttons overlay */}
            <div className="absolute bottom-2 left-2 right-2 z-20">
              <div className="flex gap-1.5">
                <button
                  onClick={() => setPlantType("c3")}
                  className={cn(
                    "flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all",
                    isC3
                      ? "bg-emerald-700 text-white shadow-lg"
                      : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
                  )}
                >
                  🌾 قمح (C3)
                </button>
                <button
                  onClick={() => setPlantType("c4")}
                  className={cn(
                    "flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all",
                    !isC3
                      ? "bg-emerald-700 text-white shadow-lg"
                      : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
                  )}
                >
                  🌽 ذرة (C4)
                </button>
              </div>
            </div>
          </div>

          {/* ===== Controls Panel ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="درجة الحرارة"
              value={temperature}
              min={15}
              max={50}
              unit="°C"
              color={
                efficiency < 50
                  ? "rose"
                  : efficiency < 80
                    ? "amber"
                    : "emerald"
              }
              onChange={(e) => {
                const v = Number(e.target.value);
                setTemperature(Number.isFinite(v) ? Math.min(50, Math.max(15, v)) : 25);
              }}
            />

            <button
              onClick={reset}
              className="w-full py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} /> إعادة الضبط
            </button>

            {/* Quick metrics */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Wind size={10} className="text-emerald-600 dark:text-emerald-400" />
                  تثبيت CO₂ نسبي
                </div>
                <div className="text-lg font-black font-mono text-emerald-700 dark:text-emerald-300">
                  {co2Fixed}%
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
                  <motion.div
                    className="h-full bg-emerald-500 rounded-full"
                    animate={{ width: `${co2Fixed}%` }}
                    transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Zap size={10} className="text-red-600 dark:text-red-400" />
                  كربون/طاقة مفقود (تنفس ضوئي/إجهاد)
                </div>
                <div className="text-lg font-black font-mono text-red-700 dark:text-red-300">
                  {loss}%
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
                  <motion.div
                    className="h-full bg-red-500 rounded-full"
                    animate={{
                      width: `${loss}%`,
                    }}
                    transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  نوع النبات
                </div>
                <div className="text-sm font-black text-emerald-700 dark:text-emerald-300">
                  {isC3 ? "قمح (C3)" : "ذرة (C4)"}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  الكفاءة الإجمالية (نسبية)
                </div>
                <div
                  className={cn(
                    "text-sm font-black font-mono",
                    efficiency < 50
                      ? "text-red-700 dark:text-red-300"
                      : efficiency < 80
                        ? "text-amber-700 dark:text-amber-300"
                        : "text-emerald-700 dark:text-emerald-300"
                  )}
                >
                  {Math.round(efficiency)}%
                </div>
              </div>
            </div>

            {/* Diagnosis */}
            <motion.div
              key={`rub-${plantType}-${temperature}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isC3 && temperature > 35 ? (
                <Alert
                  type="danger"
                  title={`🔴 إجهاد حراري وفقدان كفاءة عند ${temperature}°C`}
                >
                  في {temperature}°C، يزداد التنفس الضوئي في القمح (C3) تدريجياً:
                  تنخفض نوعية Rubisco للـCO₂ أكثر من O₂ ويقل ذوبان CO₂ وقد تضيق الثغور.
                  النتيجة فقدان نحو {loss}% من مؤشر الكفاءة النسبي (كربون/طاقة مفقود)،
                  والكفاءة {Math.round(efficiency)}%. التنفس الضوئي عملية مستمرة
                  تتفاقم بالحرارة ولا تبدأ فجأة عند عتبة واحدة.
                </Alert>
              ) : isC3 && temperature > 25 ? (
                <Alert
                  type="warning"
                  title={`🟡 بداية تراجع الكفاءة عند ${temperature}°C`}
                >
                  عند {temperature}°C، يزداد التنفس الضوئي تدريجياً مع الحرارة
                  ({loss}% فقدان نسبي في المؤشر). الكفاءة {Math.round(efficiency)}%.
                  في C3 يكون Rubisco في خلايا الميزوفيل؛ فكّر في نباتات C4 للمناطق الحارة.
                </Alert>
              ) : !isC3 ? (
                <Alert
                  type={efficiency >= 80 ? "success" : "warning"}
                  title={efficiency >= 80 ? `✅ محرك C4 عند ${temperature}°C` : `⚠ كفاءة C4 تنخفض عند ${temperature}°C`}
                >
                  الذرة تملك مضخة PEP Carboxylase التي تضخ CO₂ إلى غمد الحزمة حول Rubisco،
                  فيحدّ ذلك من التنفس الضوئي (ولا يلغيه تماماً). الكفاءة النسبية الآن{" "}
                  {Math.round(efficiency)}% — C4 أفضل تحملاً للحرارة لكنه يتأثر أيضاً فوق ~35-40°C
                  خصوصاً مع نقص الماء أو الإجهاد الحراري. المؤشر هنا نسبي للتنفس الضوئي فقط؛
                  مضخة PEP تستهلك ATP إضافياً، لذا لا يعني 100% ربحاً صافياً في الطاقة.
                </Alert>
              ) : (
                <Alert
                  type={efficiency >= 80 ? "success" : "warning"}
                  title={`✅ تشغيل جيد عند ${temperature}°C`}
                >
                  عند {temperature}°C، التنفس الضوئي منخفض نسبياً وكفاءة Rubisco{" "}
                  {Math.round(efficiency)}%. CO₂ يُثبَّت أساساً في خلايا الميزوفيل،
                  مع فقدان بسيط مستمر في C3.
                </Alert>
              )}
            </motion.div>

            {!isC3 && (
              <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200 dark:border-emerald-700/30 rounded-xl p-2 text-center text-xs text-emerald-800 dark:text-emerald-300 font-bold">
                💡 الذرة (C4) أكثر تحملاً للحرارة من C3 بفضل تركيز CO₂ حول Rubisco،
                لكنها تحتاج ماءً كافياً وتتأثر أيضاً بالحرارة فوق ~40°C.
                والمؤشر أعلاه يقيس التنفس الضوئي فقط ولا يخصم كلفة ATP الإضافية لمضخة PEP.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
