import { useState } from "react";
import { Scale } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

const NumberField = ({
  value,
  onChange,
  min,
  id,
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  id: string;
  className?: string;
}) => {
  const [draft, setDraft] = useState(String(value));
  return (
    <input
      id={id}
      type="number"
      value={draft}
      min={min}
      onChange={(e) => {
        setDraft(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value !== "" && Number.isFinite(n) && n >= min) onChange(n);
      }}
      onBlur={(e) => {
        const raw = e.currentTarget.value;
        const n = Number(raw);
        if (raw === "" || !Number.isFinite(n) || n < min) setDraft(String(value));
      }}
      className={className}
    />
  );
};

export const RatioBlender = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  // الافتراضيات تطابق مثال الفصل: 200 مل لكل 100 لتر، خزان 15 لتراً ⇒ 30 مل
  const [recDose, setRecDose] = useState(200);
  const [recWater, setRecWater] = useState(100);
  const [actualTank, setActualTank] = useState(15);
  const [userDose, setUserDose] = useState(30);

  const requiredDose = (recDose * actualTank) / recWater;
  // مدى منزلق الجرعة يتسع ديناميكياً حتى تبقى الجرعة المطلوبة قابلة للوصول
  const maxUserDose = Math.max(200, Math.ceil(requiredDose * 1.5));
  const safeUserDose = Math.min(Math.max(0, userDose), maxUserDose);

  const clampUserDose = (nextRecDose: number, nextRecWater: number, nextTank: number) => {
    const req = (nextRecDose * nextTank) / Math.max(1, nextRecWater);
    const nextMax = Math.max(200, Math.ceil(req * 1.5));
    setUserDose((prev) => Math.min(Math.max(0, prev), nextMax));
  };
  const handleRecDose = (v: number) => {
    setRecDose(v);
    clampUserDose(v, recWater, actualTank);
  };
  const handleRecWater = (v: number) => {
    setRecWater(v);
    clampUserDose(recDose, v, actualTank);
  };
  const handleTank = (v: number) => {
    setActualTank(v);
    clampUserDose(recDose, recWater, v);
  };

  // هامش القبول: فرق مطلق أقل من 2 مل عن الجرعة المطلوبة (وليس 2%)
  const toleranceMl = 2;
  const diffMl = safeUserDose - requiredDose;
  const isCorrect = Math.abs(diffMl) < toleranceMl;
  const isOverdose = diffMl >= toleranceMl;
  const isUnderdose = diffMl <= -toleranceMl;

  const diffPercent = requiredDose > 0
    ? Math.abs(diffMl / requiredDose) * 100
    : 0;

  const statusColor = isCorrect
    ? "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700"
    : isOverdose
      ? "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700"
      : "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700";
  const statusText = isCorrect
    ? "✅ جرعة دقيقة"
    : isOverdose
      ? "🔴 جرعة زائدة"
      : "🟡 جرعة ناقصة";

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-amber-200 dark:border-amber-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-yellow-200/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl shadow-lg shadow-amber-200/50">
              <Scale className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                مختبر التراكيز (القاعدة الثلاثية)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                خلط المبيدات — الحسابات الدقيقة للجرعات
              </p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2 font-mono",
              statusColor
            )}
            animate={!isCorrect ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {statusText}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== SVG Panel ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-80 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <svg viewBox="0 0 260 220" className="w-full h-full" role="img" aria-label="رسم يوضح معادلة القاعدة الثلاثية ومقارنة جرعة المبيد بخزان الماء">
              <defs>
                <linearGradient id="waterBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.7" />
                </linearGradient>
                <linearGradient id="doseRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fda4af" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0.7" />
                </linearGradient>
                <filter id="glowRatio">
                  <feGaussianBlur stdDeviation="1.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect
                x="0"
                y="0"
                width="260"
                height="220"
                fill={isDark ? "#0f172a" : "#fafaf9"}
                rx="8"
              />

              {/* === Formula display === */}
              <g transform="translate(130, 20)">
                <rect
                  x="-120"
                  y="-15"
                  width="240"
                  height="50"
                  rx="10"
                  fill="#1e293b"
                  opacity="0.9"
                />
                <text
                  x="0"
                  y="5"
                  textAnchor="middle"
                  fontSize="9"
                  fill="#94a3b8"
                  fontWeight="bold"
                >
                  الحساب الصحيح (القاعدة الثلاثية)
                </text>
                <text
                  x="0"
                  y="22"
                  textAnchor="middle"
                  fontSize="14"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  <tspan fill="#fbbf24">({recDose}</tspan>
                  <tspan fill={isDark ? "#94a3b8" : "#64748b"}> × </tspan>
                  <tspan fill="#60a5fa">{actualTank}</tspan>
                  <tspan fill={isDark ? "#94a3b8" : "#64748b"}>) ÷ </tspan>
                  <tspan fill="#60a5fa">{recWater}</tspan>
                  <tspan fill={isDark ? "#4ade80" : "#22c55e"}> = {requiredDose.toFixed(1)} ml</tspan>
                </text>
              </g>

              {/* === Visual tanks comparison === */}

              {/* Label bottle */}
              <g transform="translate(30, 85)">
                <rect
                  x="-20"
                  y="-5"
                  width="100"
                  height="18"
                  rx="4"
                  fill={isDark ? "#1e293b" : "#fef2f2"}
                  stroke="#fecaca"
                  strokeWidth="1"
                />
                <text
                  x="30"
                  y="8"
                  textAnchor="middle"
                  fontSize="7"
                  fill={isDark ? "#fda4af" : "#9f1239"}
                  fontWeight="bold"
                >
                  توصية العبوة
                </text>
              </g>

              {/* Recommended dose */}
              <g transform="translate(30, 110)">
                <rect
                  x="-15"
                  y="0"
                  width="40"
                  height="50"
                  rx="4"
                  fill="url(#doseRed)"
                  stroke="#ef4444"
                  strokeWidth="1.5"
                />
                <text
                  x="5"
                  y="30"
                  textAnchor="middle"
                  fontSize="7"
                  fill={isDark ? "#fda4af" : "#9f1239"}
                  fontWeight="bold"
                >
                  {recDose}ml
                </text>
                <text
                  x="5"
                  y="65"
                  textAnchor="middle"
                  fontSize="6"
                  fill={isDark ? "#94a3b8" : "#64748b"}
                >
                  مبيد
                </text>
              </g>

              {/* Water */}
              <g transform="translate(80, 110)">
                <rect
                  x="-15"
                  y="0"
                  width="40"
                  height="50"
                  rx="4"
                  fill="url(#waterBlue)"
                  stroke="#3b82f6"
                  strokeWidth="1.5"
                />
                <text
                  x="5"
                  y="30"
                  textAnchor="middle"
                  fontSize="7"
                  fill={isDark ? "#93c5fd" : "#1e40af"}
                  fontWeight="bold"
                >
                  {recWater}L
                </text>
                <text
                  x="5"
                  y="65"
                  textAnchor="middle"
                  fontSize="6"
                  fill={isDark ? "#94a3b8" : "#64748b"}
                >
                  ماء
                </text>
              </g>

              {/* === Your tank vs your dose === */}
              <g transform="translate(170, 85)">
                <rect
                  x="-30"
                  y="-5"
                  width="120"
                  height="18"
                  rx="4"
                  fill={isDark ? "#0f172a" : "#eff6ff"}
                  stroke="#bfdbfe"
                  strokeWidth="1"
                />
                <text
                  x="30"
                  y="8"
                  textAnchor="middle"
                  fontSize="7"
                  fill={isDark ? "#93c5fd" : "#1e40af"}
                  fontWeight="bold"
                >
                  خزانك
                </text>
              </g>

              <g transform="translate(170, 110)">
                {/* Tank */}
                <rect
                  x="-15"
                  y="0"
                  width="40"
                  height={Math.min(50, actualTank * 0.3)}
                  rx="4"
                  fill="url(#waterBlue)"
                  stroke="#3b82f6"
                  strokeWidth="1.5"
                />
                <text
                  x="5"
                  y={Math.min(50, actualTank * 0.3) + 15}
                  textAnchor="middle"
                  fontSize="7"
                  fill={isDark ? "#93c5fd" : "#1e40af"}
                  fontWeight="bold"
                >
                  {actualTank}L
                </text>
                <text
                  x="5"
                  y={Math.min(50, actualTank * 0.3) + 28}
                  textAnchor="middle"
                  fontSize="6"
                  fill={isDark ? "#94a3b8" : "#64748b"}
                >
                  خزان
                </text>

                {/* Your dose */}
                <rect
                  x="55"
                  y={50 - Math.max(4, Math.min(40, (safeUserDose / maxUserDose) * 40))}
                  width="30"
                  height={Math.max(4, Math.min(40, (safeUserDose / maxUserDose) * 40))}
                  rx="3"
                  fill={
                    isCorrect
                      ? "#22c55e"
                      : isOverdose
                        ? "#ef4444"
                        : "#f59e0b"
                  }
                  opacity="0.8"
                  stroke={
                    isCorrect
                      ? "#16a34a"
                      : isOverdose
                        ? "#dc2626"
                        : "#d97706"
                  }
                  strokeWidth="1.5"
                />
                <text
                  x="70"
                  y={50 - Math.max(4, Math.min(40, (safeUserDose / maxUserDose) * 40)) - 5}
                  textAnchor="middle"
                  fontSize="7"
                  fill={
                    isCorrect
                      ? "#16a34a"
                      : isOverdose
                        ? "#dc2626"
                        : "#d97706"
                  }
                  fontWeight="bold"
                >
                  {safeUserDose}ml
                </text>
                <text
                  x="70"
                  y="95"
                  textAnchor="middle"
                  fontSize="6"
                  fill={isDark ? "#94a3b8" : "#64748b"}
                >
                  جرعتك
                </text>
              </g>

              {/* Bottom info: required dose */}
              <g transform="translate(5, 198)">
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
                  الجرعة المطلوبة
                </text>
                <rect
                  x="75"
                  y="3"
                  width="120"
                  height="10"
                  rx="3"
                  fill={isDark ? "#334155" : "#e2e8f0"}
                />
                <rect
                  x="75"
                  y="3"
                  height="10"
                  rx="3"
                  width={Math.min(120, (requiredDose / maxUserDose) * 120)}
                  fill={
                    isCorrect
                      ? "#22c55e"
                      : isOverdose
                        ? "#ef4444"
                        : "#f59e0b"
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
                  {requiredDose.toFixed(1)} ml
                </text>
              </g>
            </svg>
          </div>

          {/* ===== Controls Panel ===== */}
          <div className="flex-1 space-y-3">
            {/* Label data */}
            <div className="bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600">
              <h4 className="text-[10px] font-bold text-slate-500 mb-2 text-center dark:text-slate-400">
                مكتوب على علبة المبيد:
              </h4>
              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <NumberField
                    id="ratio-rec-dose"
                    value={recDose}
                    min={1}
                    onChange={handleRecDose}
                    className="w-16 p-1.5 text-center rounded-lg border font-mono font-bold text-rose-700 text-sm dark:text-rose-300 bg-white dark:bg-slate-800 border-rose-200 dark:border-rose-800"
                  />
                  <label htmlFor="ratio-rec-dose" className="block text-[9px] mt-0.5 font-bold text-slate-500 dark:text-slate-400">
                    مل (mL) مبيد
                  </label>
                </div>
                <span className="font-bold text-slate-400 text-xs dark:text-slate-400">لكل</span>
                <div className="text-center">
                  <NumberField
                    id="ratio-rec-water"
                    value={recWater}
                    min={1}
                    onChange={handleRecWater}
                    className="w-16 p-1.5 text-center rounded-lg border font-mono font-bold text-blue-700 text-sm dark:text-blue-300 bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-800"
                  />
                  <label htmlFor="ratio-rec-water" className="block text-[9px] mt-0.5 font-bold text-slate-500 dark:text-slate-400">
                    لتر (ماء)
                  </label>
                </div>
              </div>
            </div>

            <Slider
              label="حجم خزان الرش"
              value={actualTank}
              min={5}
              max={200}
              unit="L"
              color="blue"
              onChange={(e) => handleTank(Number(e.target.value))}
            />
            <Slider
              label="الجرعة التي ستضعها"
              value={safeUserDose}
              min={0}
              max={maxUserDose}
              unit="ml"
              color={isOverdose ? "rose" : isUnderdose ? "amber" : "emerald"}
              onChange={(e) => setUserDose(Number(e.target.value))}
            />

            {/* Quick metrics */}
            <div className="grid grid-cols-2 gap-2">
              <div
                className={cn(
                  "rounded-xl border p-2",
                  isCorrect
                    ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800"
                    : "bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700"
                )}
              >
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">
                  الجرعة الصحيحة
                </div>
                <div className="text-sm font-black font-mono text-emerald-700 dark:text-emerald-300">
                  {requiredDose.toFixed(1)} ml
                </div>
              </div>
              <div
                className={cn(
                  "rounded-xl border p-2",
                  isOverdose
                    ? "bg-red-50 border-red-200 dark:bg-red-900/30 dark:border-red-800"
                    : isUnderdose
                      ? "bg-amber-50 border-amber-200 dark:bg-amber-900/30 dark:border-amber-800"
                      : "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800"
                )}
              >
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">
                  فرق الجرعة
                </div>
                <div
                  className={cn(
                    "text-sm font-black font-mono",
                    isCorrect
                      ? "text-emerald-700 dark:text-emerald-300"
                      : isOverdose
                        ? "text-red-700 dark:text-red-300"
                        : "text-amber-700 dark:text-amber-300"
                  )}
                >
                  {isCorrect
                    ? "✓"
                    : `${(safeUserDose - requiredDose > 0 ? "+" : "")}${(safeUserDose - requiredDose).toFixed(1)} ml`}
                </div>
              </div>
            </div>

            {/* Diagnosis */}
            <motion.div
              key={`ratio-${safeUserDose}-${actualTank}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isCorrect ? (
                <Alert
                  type="success"
                  title="✅ جرعة هندسية دقيقة!"
                >
                  التركيز مطابق تماماً لتوصية المصنع. الجرعة الصحيحة هي{" "}
                  {requiredDose.toFixed(1)} مل لخزان {actualTank} لتر. ستقضي على
                  الآفة دون الإضرار بالنبات أو إهدار المال. الفرق أقل من {toleranceMl} مل
                  عن الجرعة المطلوبة (هامش قبول ±{toleranceMl} مل).
                </Alert>
              ) : isOverdose ? (
                <Alert
                  type="danger"
                  title={`🔴 خطر: تسمم واحتراق! (زيادة ${diffPercent.toFixed(0)}%)`}
                >
                  أنت تضع مبيداً أكثر من اللازم! الجرعة المطلوبة هي{" "}
                  {requiredDose.toFixed(1)} مل فقط. الزيادة ستحرق أوراق النبات
                  وتترك متبقيات كيميائية سامة في الثمار (قد تتجاوز حدود MRLs).
                  هذا خطر على المستهلك والبيئة.
                </Alert>
              ) : (
                <Alert
                  type="warning"
                  title={`🟡 تنبيه: جرعة ضعيفة (نقص ${diffPercent.toFixed(0)}%)`}
                >
                  المبيد سيكون مخففاً أكثر من اللازم. الجرعة المطلوبة هي{" "}
                  {requiredDose.toFixed(1)} مل. الجرعة تحت القاتلة لا تقضي على الآفة،
                  وتكرارها قد ينتقي أفراداً أكثر تحمّلاً على المدى الطويل (مقاومة)،
                  بينما تحتاج الجرعة الزائدة إلى حذر شديد. استخدم الجرعة الموصى بها
                  وبدّل آليات العمل عند الحاجة.
                </Alert>
              )}
            </motion.div>

            {isCorrect && (
              <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl p-2 text-center text-xs text-emerald-700 font-bold dark:from-emerald-900/30 dark:to-green-900/30 dark:border-emerald-800 dark:text-emerald-300">
                💡 القاعدة الثلاثية: (الجرعة الموصى بها × حجم خزانك) ÷ حجم
                الماء الموصى به = الجرعة الصحيحة لك.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
