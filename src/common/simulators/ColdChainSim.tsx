import { useState, useEffect, useCallback, useRef } from "react";
import {
  Snowflake,
  Wind,
  Apple,
  Play,
  RotateCcw,
  Droplets,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { COLD_CHAIN } from "../science/constants.ts";
import { clamp, q10Factor } from "../science/models.ts";
import { useTheme } from "../contexts/ThemeContext";

export const ColdChainSim = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [temperature, setTemperature] = useState(2);
  const [humidity, setHumidity] = useState(90);
  const [caOn, setCaOn] = useState(false);
  const [ethyleneOn, setEthyleneOn] = useState(false);
  const [days, setDays] = useState(0);
  const [appleQuality, setAppleQuality] = useState(100);
  const [isRunning, setIsRunning] = useState(false);
  const [ethyleneLevel, setEthyleneLevel] = useState(0);
  const ethyleneRef = useRef(0);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setDays((d) => d + 1);
      const nextEthylene = Math.min(
        100,
        Math.max(0, ethyleneRef.current + (ethyleneOn ? -4 : 2)),
      );
      ethyleneRef.current = nextEthylene;
      setEthyleneLevel(nextEthylene);

      setAppleQuality((prev) => {
        // نموذج Q10 تقريبي: قاعدة ~180 يوماً عند 1°C في الهواء العادي
        // Q10 ≈ 2.5 لكل 10°C؛ CA يبطئ التدهور، وارتفاع الإيثيلين/انخفاض الرطوبة يسرعانه
        const baseRate = 100 / 180;
        let decay = baseRate * q10Factor(temperature - COLD_CHAIN.targetC);
        if (caOn) decay *= 0.55;
        if (humidity < 90) decay *= 1 + (90 - humidity) * 0.02;
        if (nextEthylene > 30) decay *= 1 + (nextEthylene - 30) / 100;
        return Math.max(0, prev - decay);
      });
    }, 500);
    return () => clearInterval(timer);
  }, [isRunning, temperature, ethyleneOn, caOn, humidity]);

  const startSim = useCallback(() => setIsRunning(true), []);
  const resetSim = useCallback(() => {
    setIsRunning(false);
    setDays(0);
    setAppleQuality(100);
    setEthyleneLevel(0);
    ethyleneRef.current = 0;
    setTemperature(2);
    setHumidity(90);
    setCaOn(false);
    setEthyleneOn(false);
  }, []);

  const isWarning = appleQuality > 50 && appleQuality <= 80;
  const isRotten = appleQuality <= 50;
  const isIdealTemp = temperature >= 0 && temperature <= 2;

  // عدد التفاحات المتلفة المعروض يتبع نفس عتبات الحالة (طازج >80، تحذير 51-80، تالف ≤50)
  const spoiledCount =
    appleQuality > 80
      ? 0
      : appleQuality > 50
        ? Math.max(1, Math.round(((80 - appleQuality) / 30) * 6))
        : 12;

  const lossPercent = 100 - appleQuality;
  const estimatedLife =
    lossPercent > 0 && days > 0 ? Math.round(days / (lossPercent / 100)) : null;
  const remainingLife =
    estimatedLife !== null ? Math.max(0, estimatedLife - days) : null;

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-blue-200 dark:border-blue-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl shadow-lg shadow-blue-200/50">
              <Snowflake className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">غرفة التبريد (Cold Chain)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">حفظ التفاح في سلسلة التبريد — الحرارة والإيثيلين والرطوبة و CA</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <motion.div className="px-3 py-1.5 rounded-xl text-xs font-bold border-2 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Apple size={14} /> اليوم {days}
            </motion.div>
            <motion.div
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
                isRotten
                  ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/40 dark:border-red-700/60 dark:text-red-300"
                  : isWarning
                    ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/40 dark:border-amber-700/60 dark:text-amber-300"
                    : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/40 dark:border-emerald-700/60 dark:text-emerald-300"
              )}
              animate={isRotten ? { scale: [1, 1.03, 1] } : {}}
              transition={isRotten ? { duration: 1.5, repeat: Infinity } : undefined}
            >
              {isRotten ? "🍎 تالف!" : isWarning ? "⚠ تحذير" : "🥬 طازج"}
            </motion.div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <div className="absolute inset-3 rounded-2xl overflow-hidden border-4 border-slate-200 dark:border-slate-700 shadow-inner">
              <motion.div
                className="absolute inset-0"
                animate={{
                  background: isDark
                    ? temperature <= 2
                      ? "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)"
                      : temperature <= 6
                        ? "linear-gradient(180deg, #0f172a 0%, #172554 100%)"
                        : "linear-gradient(180deg, #1f1315 0%, #3b1d1d 100%)"
                    : temperature <= 2
                      ? "linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%)"
                      : temperature <= 6
                        ? "linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%)"
                        : "linear-gradient(180deg, #fef2f2 0%, #fee2e2 100%)",
                }}
              />

              <svg
                viewBox="0 0 200 280"
                className="absolute bottom-0 w-full h-full"
                role="img"
                aria-label={`رسم توضيحي لغرفة تبريد: ${Math.round(appleQuality)}% جودة و${spoiledCount} تفاحة تالفة بعد ${days} يوم`}
              >
                <title>مخزون تفاح في غرفة التبريد يتدهور بمرور الأيام حسب الحرارة والإيثيلين</title>
                <defs>
                  <filter id="coldGlow">
                    <feGaussianBlur stdDeviation="1.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Racks */}
                <rect x="15" y="20" width="170" height="10" rx="3" fill="#94a3b8" opacity="0.5" />
                <rect x="15" y="100" width="170" height="10" rx="3" fill="#94a3b8" opacity="0.5" />
                <rect x="15" y="180" width="170" height="10" rx="3" fill="#94a3b8" opacity="0.5" />

                {Array.from({ length: 3 }).map((_, row) =>
                  Array.from({ length: 4 }).map((_, col) => {
                    const idx = row * 4 + col;
                    const rotten = idx < spoiledCount;
                    const x = 35 + col * 38;
                    const y = 35 + row * 80;
                    return (
                      <g key={`apple-${row}-${col}`}>
                        <ellipse cx={x} cy={y + 8} rx="10" ry="4" fill="#000" opacity={rotten ? 0.2 : 0.08} />
                        <motion.circle
                          cx={x} cy={y} r="12"
                          fill={rotten ? "#78350f" : "#ef4444"}
                          animate={{ scale: rotten ? 0.85 : 1 }}
                          filter="url(#coldGlow)"
                        />
                        {!rotten && (
                          <>
                            <line x1={x - 3} y1={y - 9} x2={x + 3} y2={y - 10} stroke="#16a34a" strokeWidth="1.5" />
                            <circle cx={x} cy={y} r="4" fill="#dc2626" opacity="0.4" />
                          </>
                        )}
                        {rotten && (
                          <text x={x} y={y + 2} textAnchor="middle" fontSize="8" fill="#451a03" fontWeight="bold">✗</text>
                        )}
                      </g>
                    );
                  })
                )}

                <AnimatePresence>
                  {ethyleneLevel > 20 && (
                    <g opacity={ethyleneLevel / 150}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <motion.circle
                          key={`eth-${i}`}
                          cx={40 + i * 30}
                          cy={180 + Math.sin(i) * 10}
                          r="5"
                          fill="#fde047"
                          opacity="0.3"
                          animate={{ y: [0, -12], opacity: [0.3, 0] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                        />
                      ))}
                    </g>
                  )}
                </AnimatePresence>

                <g transform="translate(10, 235)">
                  <rect x="0" y="0" width="180" height="16" rx="8" fill={isDark ? "#334155" : "#e2e8f0"} />
                  <rect
                    x="0" y="0" width={Math.max(0, Math.min(180, appleQuality * 1.8))} height="16" rx="8"
                    fill={appleQuality > 80 ? "#22c55e" : appleQuality > 50 ? "#f59e0b" : "#ef4444"}
                  />
                  <text x="90" y="28" textAnchor="middle" fontSize="10" fill={isDark ? "#cbd5e1" : "#475569"} fontWeight="bold">
                    الجودة: {Math.round(appleQuality)}%
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="درجة حرارة الغرفة (المثالي 0-2°C)"
              value={temperature}
              min={0}
              max={15}
              step={0.5}
              unit="°C"
              color={temperature > 6 ? "rose" : temperature > 2 ? "amber" : "blue"}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTemperature(Number.isFinite(v) ? clamp(v, 0, 15) : 2);
              }}
            />

            <Slider
              label="الرطوبة النسبية (المثالي 90-95%)"
              value={humidity}
              min={80}
              max={100}
              step={1}
              unit="%"
              color={humidity < 88 ? "amber" : "blue"}
              onChange={(e) => {
                const v = Number(e.target.value);
                setHumidity(Number.isFinite(v) ? clamp(v, 80, 100) : 90);
              }}
            />

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-amber-50 dark:bg-amber-950/40 rounded-xl p-3 border border-amber-200 dark:border-amber-800/60">
                <div className="flex items-center justify-between mb-2 gap-1">
                  <span className="text-xs font-bold text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
                    <Wind size={14} /> ماص الإيثيلين
                  </span>
                  <button
                    onClick={() => setEthyleneOn(!ethyleneOn)}
                    aria-pressed={ethyleneOn}
                    className={cn(
                      "px-2 py-1 rounded-lg text-[10px] font-bold transition-all",
                      ethyleneOn
                        ? "bg-emerald-700 text-white shadow-sm"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-200"
                    )}
                  >
                    {ethyleneOn ? "🟢 شغال" : "⭕ متوقف"}
                  </button>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-amber-500"
                    animate={{ width: `${ethyleneLevel}%` }}
                    transition={{ type: "spring", stiffness: 40 }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-300 mt-1">
                  <span>الإيثيلين: {Math.round(ethyleneLevel)}%</span>
                  <span>{ethyleneLevel > 60 ? "⚠ خطر!" : ethyleneLevel > 30 ? "⚠ مرتفع" : "✓ منخفض"}</span>
                </div>
              </div>

              <div className="bg-cyan-50 dark:bg-cyan-950/40 rounded-xl p-3 border border-cyan-200 dark:border-cyan-800/60">
                <div className="flex items-center justify-between mb-2 gap-1">
                  <span className="text-xs font-bold text-cyan-800 dark:text-cyan-200 flex items-center gap-1.5">
                    <Droplets size={14} /> جوّ متحكّم (CA)
                  </span>
                  <button
                    onClick={() => setCaOn(!caOn)}
                    aria-pressed={caOn}
                    className={cn(
                      "px-2 py-1 rounded-lg text-[10px] font-bold transition-all",
                      caOn
                        ? "bg-cyan-700 text-white shadow-sm"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-200"
                    )}
                  >
                    {caOn ? "🟢 شغال" : "⭕ متوقف"}
                  </button>
                </div>
                <div className="text-[10px] text-cyan-800 dark:text-cyan-200 leading-relaxed">
                  O₂ ≈ 1-2% و CO₂ ≈ 1-3% — يبطئ التنفس ويطيل التخزين (غالباً 10-12 شهراً مع 1-MCP وصنف مناسب).
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className={cn(
                "p-3 rounded-xl border",
                isRotten
                  ? "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
                  : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60"
              )}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">جودة التفاح</div>
                <div className={cn("text-xl font-black font-mono", isRotten ? "text-red-700 dark:text-red-300" : "text-emerald-700 dark:text-emerald-300")}>
                  {Math.round(appleQuality)}%
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
                  <motion.div
                    className={cn("h-full rounded-full", isRotten ? "bg-red-500" : isWarning ? "bg-amber-500" : "bg-emerald-500")}
                    animate={{ width: `${appleQuality}%` }}
                    transition={{ type: "spring", stiffness: 40 }}
                  />
                </div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-600 dark:text-slate-400 font-bold">أيام التخزين</div>
                <div className="text-xl font-black font-mono text-slate-800 dark:text-white">{days}</div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                  العمر التقديري: {estimatedLife === null ? "بانتظار البيانات" : `${estimatedLife} يوم`}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={startSim}
                disabled={isRunning}
                className={cn(
                  "py-2.5 rounded-xl font-bold transition-all active:scale-[0.97] shadow-md flex items-center justify-center gap-1.5 text-sm",
                  !isRunning
                    ? "bg-blue-700 hover:bg-blue-800 text-white"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-not-allowed"
                )}
              >
                <Play size={16} />
                {isRunning ? "محاكاة جارية..." : "ابدأ المحاكاة"}
              </button>
              <button
                onClick={resetSim}
                className="py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-800 dark:text-white rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-sm"
              >
                <RotateCcw size={16} />
                إعادة تعيين
              </button>
            </div>

            {isRunning && (
              <motion.div
                key={`cold-${Math.round(appleQuality)}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {isRotten ? (
                  <Alert type="danger" title="🚨 تفاح تالف! خسارة المخزون!">
                    بعد {days} يوم: جودة التفاح {Math.round(appleQuality)}%. الحرارة {temperature}°C
                    {isIdealTemp ? " (ضمن 0-2°م)" : " (خارج نطاق 0-2°م المثالي)"} والرطوبة {humidity}% والإيثيلين {Math.round(ethyleneLevel)}%
                    {caOn ? " مع CA" : " في الهواء العادي"}.
                    {temperature > 2 ? " الحرارة المرتفعة تسرّع التنفس والتلف (Q10 ≈ 2.5 لكل 10°م)." : ""}
                    {ethyleneLevel > 60 ? " الإيثيلين مرتفع — يسرّع النضج والتلف." : ""}
                    {humidity < 88 ? " الرطوبة المنخفضة تزيد فقدان الوزن الطازج." : ""}
                    الخسارة المالية تقديرياً {Math.round((100 - appleQuality) * 10)}$ لكل صندوق.
                  </Alert>
                ) : isWarning ? (
                  <Alert type="warning" title="⚠ تحذير: التفاح بدأ يتلف">
                    بعد {days} يوم: الجودة {Math.round(appleQuality)}%. الحرارة {temperature}°C والرطوبة {humidity}% والإيثيلين {Math.round(ethyleneLevel)}%.
                    {!ethyleneOn && " شغّل ماص الإيثيلين."} {!isIdealTemp && " اخفض الحرارة إلى 0-2°م."}
                    {humidity < 90 && " ارفع الرطوبة إلى 90-95% لتقليل فقدان الوزن الطازج."}
                    {remainingLife !== null ? ` لديك نحو ${remainingLife} يوم إضافي تقديرياً قبل التلف الكامل.` : ""}
                  </Alert>
                ) : (
                  <Alert type="success" title="✅ تخزين جيد — تفاح طازج">
                    بعد {days} يوم: الجودة {Math.round(appleQuality)}%. الحرارة {temperature}°C
                    {isIdealTemp ? " ضمن 0-2°م" : " — لا تزال أعلى من المثالي"}, الرطوبة {humidity}%،
                    الإيثيلين {Math.round(ethyleneLevel)}% {caOn ? "مع جوّ متحكم (CA)" : "في الهواء العادي"}.
                    {remainingLife !== null ? ` يمكن التخزين لنحو ${remainingLife} يوم إضافي تقديرياً.` : " اضغط ابدأ المحاكاة لتقدير العمر التقديري."}
                    {" "}التخزين 10-12 شهراً يحتاج CA + إيثيلين منخفض جداً + صنف/حصاد مناسب؛ في الهواء العادي عادة 4-6 أشهر.
                  </Alert>
                )}
              </motion.div>
            )}

            {!isRunning && days === 0 && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 text-center">
                اضبط درجة الحرارة (0-2°م) والرطوبة والإيثيلين و CA، ثم اضغط "ابدأ المحاكاة".
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
