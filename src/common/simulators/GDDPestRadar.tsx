import { useState, useCallback } from "react";
import {
  Bug,
  Calendar,
  Crosshair,
  RotateCcw,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { GDD_APPLE_MOTH } from "../science/constants.ts";
import { clamp, dailyGdd as calcDailyGdd } from "../science/models.ts";
import { useTheme } from "../contexts/ThemeContext";

const THRESHOLD = GDD_APPLE_MOTH.firstSprayDD; // عتبة أول رشة إرشادية؛ قد تُبكر إلى ~160 DD عند ضغط مرتفع

export const GDDPestRadar = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [tmax, setTmax] = useState(28);
  const [tmin, setTmin] = useState(14);
  const [gdd, setGdd] = useState(0);
  const [day, setDay] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [hatched, setHatched] = useState(false);

  // نموذج دودة ثمار التفاح (UC IPM): قاعدة 50°F (10°C) وحد أعلى 88°F (31°C)، biofix عند بدء الرصد
  const dailyGdd = calcDailyGdd(tmax, tmin);

  const addDay = useCallback(() => {
    if (!isActive) return;
    const next = Math.min(THRESHOLD, gdd + dailyGdd);
    setGdd(next);
    setDay((d) => d + 1);
    if (next >= THRESHOLD) {
      setHatched(true);
      setIsActive(false);
    }
  }, [gdd, dailyGdd, isActive]);

  const reset = useCallback(() => {
    setGdd(0);
    setDay(0);
    setHatched(false);
    setIsActive(true);
  }, []);

  const progress = Math.min((gdd / THRESHOLD) * 100, 100);
  const daysToHatch = dailyGdd > 0 && !hatched ? Math.ceil(Math.max(0, THRESHOLD - gdd) / dailyGdd) : null;
  const statusSvgColor = hatched
    ? isDark ? "#f87171" : "#b91c1c"
    : progress > GDD_APPLE_MOTH.warnRatio * 100
      ? isDark ? "#fbbf24" : "#b45309"
      : isDark ? "#4ade80" : "#15803d";

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-rose-200 dark:border-rose-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-rose-400 to-pink-500 rounded-2xl shadow-lg shadow-rose-200/50">
              <Crosshair className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">رادار الآفات (GDD)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">تتبع درجات الحرارة للتنبؤ بفقس بيض الحشرات ومكافحتها</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <motion.div className="px-3 py-1.5 rounded-xl text-xs font-bold border-2 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Calendar size={14} /> اليوم {day}
            </motion.div>
            <motion.div
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
                hatched
                  ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/40 dark:border-red-700/60 dark:text-red-300"
                  : progress > GDD_APPLE_MOTH.warnRatio * 100
                    ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/40 dark:border-amber-700/60 dark:text-amber-300"
                    : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/40 dark:border-emerald-700/60 dark:text-emerald-300"
              )}
              animate={hatched ? { scale: [1, 1.03, 1] } : {}}
              transition={hatched ? { duration: 1.5, repeat: Infinity } : undefined}
            >
              {hatched ? "🚨 فقس!" : progress > GDD_APPLE_MOTH.warnRatio * 100 ? "⚠ اقتربت من العتبة" : progress > 50 ? "⚠ اقتراب الخطر" : "✅ آمن"}
            </motion.div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <div className="absolute inset-3 rounded-2xl overflow-hidden border-4 border-slate-200 dark:border-slate-700 shadow-inner bg-gradient-to-b from-sky-100 to-sky-50 dark:from-sky-950 dark:to-slate-900">
              <div
                className="absolute inset-0 opacity-[0.04]"
                style={{ backgroundImage: "radial-gradient(circle, #000 1px, transparent 1px)", backgroundSize: "16px 16px" }}
              />

              <svg
                viewBox="0 0 200 280"
                className="absolute bottom-0 w-full h-full"
                role="img"
                aria-label={`رسم توضيحي لورقة تفاح وبيض حشرات ومؤشر تراكم درجات حرارة ${gdd.toFixed(0)} من ${THRESHOLD}`}
              >
                <title>رادار آفة دودة ثمار التفاح: بيض ثم يراقات عند بلوغ عتبة GDD</title>
                <defs>
                  <filter id="pestGlow">
                    <feGaussianBlur stdDeviation="1.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <radialGradient id="radarGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Radar effect when danger */}
                {progress > 50 && !hatched && (
                  <motion.circle
                    cx="100" cy="120" r="60"
                    fill="url(#radarGrad)"
                    style={{ originX: "100px", originY: "120px" }}
                    animate={{ scale: [0.833, 1.167, 0.833], opacity: [0.3, 0.1, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}

                {/* Leaf */}
                <g transform="translate(100, 120)">
                  <path
                    d="M0,60 Q-50,20 -60,-30 Q-20,-50 0,-60 Q20,-50 60,-30 Q50,20 0,60"
                    fill="#22c55e" stroke="#16a34a" strokeWidth="2"
                  />
                  <path d="M0,60 L0,-55" stroke="#15803d" strokeWidth="1.5" opacity="0.5" />

                  {/* Eggs */}
                  <AnimatePresence>
                    {!hatched &&
                      Array.from({ length: 8 }).map((_, i) => (
                        <motion.circle
                          key={`egg-${i}`}
                          cx={-15 + ((i * 9) % 30)}
                          cy={-10 + ((i * 7) % 20)}
                          r="2"
                          fill="#facc15"
                          opacity="0.8"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: i * 0.1 }}
                        />
                      ))}
                  </AnimatePresence>

                  {/* Hatched larvae */}
                  <AnimatePresence>
                    {hatched &&
                      Array.from({ length: 6 }).map((_, i) => (
                        <motion.g key={`larvae-${i}`}>
                          <motion.circle
                            cx={-10 + ((i * 8) % 20)}
                            cy={-5 + ((i * 6) % 15)}
                            r="4"
                            fill="#dc2626"
                            initial={{ scale: 0 }}
                            animate={{ scale: [0, 1.5, 1] }}
                            transition={{ duration: 0.5, delay: i * 0.15 }}
                            filter="url(#pestGlow)"
                          />
                          <path
                            d="M-12,0 Q-8,5 -4,0"
                            stroke="#dc2626" strokeWidth="1" fill="none" opacity="0.7"
                          />
                        </motion.g>
                      ))}
                  </AnimatePresence>

                  {/* Eating holes */}
                  <AnimatePresence>
                    {hatched &&
                      Array.from({ length: 4 }).map((_, i) => (
                        <motion.circle
                          key={`hole-${i}`}
                          cx={-20 + ((i * 13) % 40)}
                          cy={-15 + ((i * 11) % 30)}
                          r="5"
                          fill="#78350f"
                          opacity="0.6"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: i * 0.2 }}
                        />
                      ))}
                  </AnimatePresence>
                </g>

                {/* GDD bar */}
                <g transform="translate(10, 230)">
                  <rect x="0" y="0" width="180" height="16" rx="8" fill={isDark ? "#334155" : "#e2e8f0"} />
                  <rect
                    x="0" y="0" width={Math.max(0, Math.min(180, Math.min(Math.max(gdd / THRESHOLD, 0), 1) * 180))} height="16" rx="8"
                    fill={hatched ? "#ef4444" : progress > GDD_APPLE_MOTH.warnRatio * 100 ? "#f59e0b" : "#22c55e"}
                  />
                  <line x1={120} y1="-4" x2={120} y2="20" stroke={isDark ? "#f87171" : "#b91c1c"} strokeWidth="2" strokeDasharray="4 2" />
                  <text x={120} y="30" textAnchor="middle" fontSize="9" fill={isDark ? "#f87171" : "#b91c1c"} fontWeight="bold">عتبة الفقس</text>
                </g>

                {/* Status label */}
                <text x="100" y="18" textAnchor="middle" fontSize="10" fontWeight="bold" fill={statusSvgColor}>
                  {hatched ? "🚨 هجوم اليرقات!" : progress > GDD_APPLE_MOTH.warnRatio * 100 ? "⚠ اقتربت من العتبة" : progress > 50 ? "⚠ اقتراب الخطر" : "✅ آمن"}
                </text>
              </svg>
            </div>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Slider
                label="الحرارة العظمى (Tmax)"
                value={tmax}
                min={10}
                max={45}
                unit="°C"
                color={tmax > 35 ? "rose" : tmax > 30 ? "amber" : "emerald"}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isFinite(v)) return;
                  const nextTmax = clamp(v, 10, 45);
                  setTmax(nextTmax);
                  if (nextTmax < tmin) setTmin(nextTmax);
                }}
              />
              <Slider
                label="الحرارة الصغرى (Tmin)"
                value={tmin}
                min={0}
                max={35}
                unit="°C"
                color={tmin > 25 ? "rose" : tmin > 20 ? "amber" : "emerald"}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isFinite(v)) return;
                  const nextTmin = clamp(v, 0, 35);
                  setTmin(nextTmin);
                  if (nextTmin > tmax) setTmax(Math.min(45, nextTmin));
                }}
              />
            </div>
            <div className="text-[10px] text-slate-600 dark:text-slate-400">
              الحساب: (Tmax′ + Tmin′)/2 − 10°C مع قصّ Tmax عند 31°C ورفع Tmin إلى 10°C (تُعدَّل الصغرى/العظمى تلقائياً لتبقى Tmin ≤ Tmax)؛ النموذج يبدأ من biofix (أول رصد للفراشة).
            </div>

            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-600 dark:text-slate-400 font-bold">وحدات الحرارة المتراكمة (GDD)</span>
                <span className="font-mono font-black text-2xl text-slate-800 dark:text-white">{gdd.toFixed(0)}</span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500"
                  animate={{ width: `${progress}%` }}
                  transition={{ type: "spring", stiffness: 40 }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                <span>0</span>
                <span>عتبة الفقس: {THRESHOLD}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className={cn(
                "rounded-xl p-3 border",
                hatched
                  ? "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
                  : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60"
              )}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Calendar size={12} /> GDD اليوم
                </div>
                <div className="text-lg font-black font-mono text-slate-800 dark:text-slate-100">
                  {dailyGdd.toFixed(1)}
                </div>
              </div>
              <div className="bg-amber-50 dark:bg-amber-950/40 rounded-xl p-3 border border-amber-200 dark:border-amber-800/60">
                <div className="text-[10px] font-bold text-amber-800 dark:text-amber-200 flex items-center gap-1">
                  <Bug size={12} /> الأيام المتبقية
                </div>
                <div className="text-lg font-black font-mono text-amber-700 dark:text-amber-300">
                  {isActive ? (daysToHatch === null ? "—" : daysToHatch) : 0}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={addDay}
                disabled={!isActive}
                className={cn(
                  "py-2.5 rounded-xl font-bold transition-all active:scale-[0.97] shadow-md flex items-center justify-center gap-1.5 text-sm",
                  isActive
                    ? "bg-amber-700 hover:bg-amber-800 text-white"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-not-allowed"
                )}
              >
                <Plus size={16} /> أضف يوماً
              </button>
              <button
                onClick={reset}
                className="py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-800 dark:text-white rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-sm"
              >
                <RotateCcw size={16} /> إعادة المحاكاة
              </button>
            </div>

            <motion.div
              key={hatched ? "hatched" : gdd.toFixed(0)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {hatched ? (
                <Alert type="danger" title="🚨 بلغت عتبة الفقس/المكافحة!">
                  بعد {day} يوماً من تراكم الحرارة، وصل إجمالي GDD إلى {gdd.toFixed(0)} — عند/متجاوزاً العتبة الإرشادية {THRESHOLD} DD.
                  الفقس يحدث على دفعات وقد بدأت اليرقات حديثة الفقس بالضرورة؛ ناقش المكافحة الآن بمبيد مسجل
                  مع مراعاة فترة ما قبل الحصاد وحماية النحل. عند الضغط المرتفع قد تكون هناك حاجة للتخطيط بدءاً من نحو {GDD_APPLE_MOTH.earlySprayDD} DD.
                </Alert>
              ) : progress > GDD_APPLE_MOTH.warnRatio * 100 ? (
                <Alert type="warning" title={`⚠ اقتربت من عتبة المكافحة (${Math.round(progress)}%)`}>
                  بعد {day} يوماً، لدينا {gdd.toFixed(0)} DD من أصل {THRESHOLD}. {dailyGdd === 0 ? "التراكم متوقف حالياً لأن الحرارة اليومية لا تتجاوز القاعدة." : `باقٍ نحو ${daysToHatch} أيام حسب الحرارة الحالية.`}
                  جهّز برنامج المكافحة حسب عتبة IPM المحلية ومرحلة اليرقات الحساسة؛ لا تعتمد فقط على الرش «عند 80%».
                </Alert>
              ) : (
                <Alert type="success" title={`✅ تحت العتبة (${Math.round(progress)}%)`}>
                  بعد {day} يوماً، لدينا {gdd.toFixed(0)} DD من أصل {THRESHOLD}.
                  {daysToHatch === null
                    ? " التراكم متوقف حالياً لأن الحرارة اليومية لا تتجاوز القاعدة (10°C)؛ راقب الطقس."
                    : ` باقٍ نحو ${daysToHatch} أيام حسب الحرارة الحالية.`}
                  {" "}سجّل biofix وراقب الطقس؛ عند اقتراب العتبة خطط للرش حسب برنامج IPM.
                </Alert>
              )}
            </motion.div>

            {isActive && (
              <div className="bg-gradient-to-r from-amber-50 to-rose-50 dark:from-amber-900/20 dark:to-rose-900/20 border border-amber-200 dark:border-amber-700/30 rounded-xl p-2 text-center text-xs text-amber-800 dark:text-amber-200 font-bold shadow-sm">
                💡 نصيحة: بمتوسط حراري ({tmax}°م / {tmin}°م) يتكون GDDيومي = {dailyGdd.toFixed(1)} DD. أيام حتى العتبة: {daysToHatch === null ? "لا يتراكم حالياً" : daysToHatch}.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
