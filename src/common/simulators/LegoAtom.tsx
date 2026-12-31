import { useState, useCallback } from "react";
import { Atom, RotateCcw, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

export const LegoAtom = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [hCount, setHCount] = useState(0);
  const [oCount, setOCount] = useState(0);

  const isWater = hCount === 2 && oCount === 1;
  // أي مضاعف للنسبة 2H : 1O يعطي جزيئات ماء تامة بلا فائض (مثل 4H + 2O = 2 H₂O)
  const isExactWaterRatio = hCount > 0 && hCount === 2 * oCount;
  const isSuccess = isWater || isExactWaterRatio;
  const isEmpty = hCount === 0 && oCount === 0;
  const hasExcess =
    (hCount > 2 && oCount >= 1 && !isExactWaterRatio) ||
    (oCount > 1 && hCount >= 1 && !isExactWaterRatio);

  const SUBSCRIPTS = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
  const sub = (n: number) =>
    n > 1 ? String(n).split("").map((d) => SUBSCRIPTS[Number(d)]).join("") : "";
  const formula = `${hCount > 0 ? `H${sub(hCount)}` : ""}${oCount > 0 ? `O${sub(oCount)}` : ""}`;

  const reset = useCallback(() => {
    setHCount(0);
    setOCount(0);
  }, []);

  const addH = useCallback(() => {
    if (hCount < 6) setHCount((h) => h + 1);
  }, [hCount]);

  const addO = useCallback(() => {
    if (oCount < 4) setOCount((o) => o + 1);
  }, [oCount]);

  const removeH = useCallback(() => {
    setHCount((h) => Math.max(0, h - 1));
  }, []);

  const removeO = useCallback(() => {
    setOCount((o) => Math.max(0, o - 1));
  }, []);

  const moleculeCount = Math.min(
    Math.floor(hCount / 2),
    oCount
  );

  const getDiagnosis = () => {
    if (isEmpty)
      return {
        title: "🧪 المختبر فارغ",
        desc: "أضف هيدروجين (H) وأكسجين (O) لتكوين جزيء ماء. التحدي: احصل على H₂O!",
        type: "info" as const,
      };
    if (isWater)
      return {
        title: "🎉 نجاح! جزيء ماء (H₂O)",
        desc: `ذرتا هيدروجين + ذرة أكسجين = ${moleculeCount} جزيء ماء. الروابط التساهمية تجمعهما معاً!`,
        type: "success" as const,
      };
    if (isExactWaterRatio)
      return {
        title: `✅ نجاح! ${moleculeCount} جزيء ماء (H₂O)`,
        desc: `${hCount} هيدروجين + ${oCount} أكسجين بالنسبة 2:1 تماماً = ${moleculeCount} جزيء ماء بلا أي فائض.`,
        type: "success" as const,
      };
    if (hCount >= 2 && oCount >= 1)
      return {
        title: `⚠ فائض من العناصر`,
        desc: `لديك ${hCount}H و ${oCount}O. يمكن تكوين ${moleculeCount} جزيء ماء على الأكثر، لكن هناك ${hCount - (moleculeCount * 2)} هيدروجين و ${oCount - moleculeCount} أكسجين زائد.`,
        type: "warning" as const,
      };
    if (hCount > 0 && oCount === 0)
      return {
        title: "💨 هيدروجين فقط!",
        desc: `${hCount} ذرات هيدروجين تطفو في الفراغ. تحتاج إلى أكسجين لتكوين الماء.`,
        type: "info" as const,
      };
    if (oCount > 0 && hCount === 0)
      return {
        title: "💨 أكسجين فقط!",
        desc: `${oCount} ذرات أكسجين وحيدة. تحتاج إلى هيدروجين (2:1) لتكوين الماء.`,
        type: "info" as const,
      };
    return {
      title: "🧪 تجربة قيد التشغيل",
      desc: `H: ${hCount} | O: ${oCount}. استمر في الإضافة حتى 2H + 1O = H₂O`,
      type: "info" as const,
    };
  };

  const diagnosis = getDiagnosis();

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-purple-200 dark:border-purple-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-violet-200/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-purple-400 to-violet-500 rounded-2xl shadow-lg shadow-purple-200/50">
              <Atom className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                مختبر الليغو — بناء الماء
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                2 هيدروجين + 1 أكسجين = H₂O
              </p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              isSuccess
                ? "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700"
                : hasExcess
                  ? "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700"
                  : "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-700"
            )}
          >
            {isWater
              ? "✅ H₂O مكتمل!"
              : isExactWaterRatio
                ? `✅ ${moleculeCount} × H₂O`
                : `H: ${hCount} | O: ${oCount}`}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative">
            <svg viewBox="0 0 260 320" className="w-full h-full" role="img" aria-label="رسم يوضح تجمع ذرات الهيدروجين والأكسجين لتكوين جزيء الماء">
              <defs>
                <linearGradient id="labBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isDark ? "#1e293b" : "#faf5ff"} />
                  <stop offset="100%" stopColor={isDark ? "#1e293b" : "#f3e8ff"} />
                </linearGradient>
                <radialGradient id="oxygenGrad" cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#fca5a5" />
                  <stop offset="100%" stopColor="#dc2626" />
                </radialGradient>
                <radialGradient id="hydrogenGrad" cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor={isDark ? "#1e293b" : "#f1f5f9"} />
                  <stop offset="100%" stopColor="#64748b" />
                </radialGradient>
                <filter id="atomGlow">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="successGlow">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="260" height="320" fill="url(#labBg)" rx="12" />

              {/* خلفية شبكية */}
              <g opacity="0.05">
                {Array.from({ length: 22 }).map((_, i) => (
                  <line key={`gvl-${i}`} x1={i * 12} y1="0" x2={i * 12} y2="320" stroke="#7c3aed" strokeWidth="1" />
                ))}
              </g>

              {/* منصة المختبر */}
              <rect x="10" y="240" width="240" height="8" rx="4" fill="#a78bfa" opacity="0.3" />
              <rect x="20" y="248" width="220" height="6" rx="3" fill="#8b5cf6" opacity="0.15" />

              {/* عند نجاح الماء */}
              {isSuccess ? (
                <g transform="translate(130, 125)">
                  {/* هالة النجاح */}
                  <circle cx="0" cy="0" r="75" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.22" />
                  <circle cx="0" cy="0" r="60" fill="#22c55e" opacity="0.06" />

                  {/* روابط تساهمية */}
                  <line x1="0" y1="0" x2="-38" y2="-28" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
                  <line x1="0" y1="0" x2="38" y2="-28" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />

                  {/* الأكسجين */}
                  <circle cx="0" cy="0" r="32" fill="url(#oxygenGrad)" filter="url(#successGlow)" />
                  <text x="0" y="8" textAnchor="middle" fill="white" fontWeight="bold" fontSize="20">O</text>

                  {/* الهيدروجين */}
                  <circle cx="-38" cy="-28" r="18" fill="url(#hydrogenGrad)" />
                  <text x="-38" y="-22" textAnchor="middle" fill={isDark ? "#cbd5e1" : "#334155"} fontWeight="bold" fontSize="12">H</text>
                  <circle cx="38" cy="-28" r="18" fill="url(#hydrogenGrad)" />
                  <text x="38" y="-22" textAnchor="middle" fill={isDark ? "#cbd5e1" : "#334155"} fontWeight="bold" fontSize="12">H</text>

                  {/* علامة + على الروابط */}
                  <text x="-19" y="-8" fontSize="8" fill={isDark ? "#94a3b8" : "#6b7280"} fontWeight="bold" transform="rotate(-35, -19, -8)">—</text>
                  <text x="19" y="-8" fontSize="8" fill={isDark ? "#94a3b8" : "#6b7280"} fontWeight="bold" transform="rotate(35, 19, -8)">—</text>

                  <text x="0" y="50" textAnchor="middle" fontSize="9" fill={isDark ? "#34d399" : "#059669"} fontWeight="bold">
                    {isWater ? "H₂O — جزيء الماء" : `${moleculeCount} × H₂O — نسبة 2:1`}
                  </text>
                </g>
              ) : (
                <g>
                  {/* عناصر مبعثرة */}
                  {isEmpty && (
                    <text x="130" y="130" textAnchor="middle" fontSize="12" fill="#94a3b8" fontWeight="bold">
                      🧪 منطقة التفاعل
                    </text>
                  )}

                  {/* ذرات الأكسجين */}
                  <AnimatePresence>
                    {Array.from({ length: oCount }).map((_, i) => (
                      <motion.g
                        key={`o-${i}`}
                        initial={{ scale: 0, opacity: 0, x: 130, y: 130 }}
                        animate={{
                          scale: 1,
                          opacity: 0.9,
                          x: 80 + i * 40,
                          y: 120 + (i % 2) * 30,
                        }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 100,
                          damping: 15,
                          delay: i * 0.1,
                        }}
                      >
                        <circle cx="0" cy="0" r="28" fill="url(#oxygenGrad)" filter="url(#atomGlow)" />
                        <text x="0" y="6" textAnchor="middle" fill="white" fontWeight="bold" fontSize="16">O</text>
                      </motion.g>
                    ))}
                  </AnimatePresence>

                  {/* ذرات الهيدروجين */}
                  <AnimatePresence>
                    {Array.from({ length: hCount }).map((_, i) => (
                      <motion.g
                        key={`h-${i}`}
                        initial={{ scale: 0, opacity: 0, x: 130, y: 130 }}
                        animate={{
                          scale: 1,
                          opacity: 0.9,
                          x: 140 + (i % 3) * 35,
                          y: 100 + Math.floor(i / 3) * 40,
                        }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 100,
                          damping: 15,
                          delay: 0.05 + i * 0.08,
                        }}
                      >
                        <circle cx="0" cy="0" r="16" fill="url(#hydrogenGrad)" />
                        <text x="0" y="4" textAnchor="middle" fill={isDark ? "#cbd5e1" : "#334155"} fontWeight="bold" fontSize="10">H</text>
                      </motion.g>
                    ))}
                  </AnimatePresence>
                </g>
              )}

              {/* {} مؤشر العد */}
              <g transform="translate(10, 270)">
                <rect x="0" y="0" width="240" height="40" rx="8" fill={isDark ? "#1e293b" : "white"} opacity="0.85" stroke={isDark ? "#334155" : "#e2e8f0"} strokeWidth="1" />

                <text x="10" y="16" fontSize="6" fill={isDark ? "#94a3b8" : "#64748b"}>الهيدروجين</text>
                <rect x="10" y="20" width="70" height="5" rx="2.5" fill={isDark ? "#334155" : "#e2e8f0"} />
                <rect x="10" y="20" height="5" rx="2.5" fill="#64748b" width={(hCount / 6) * 70} />
                <text x="85" y="25" fontSize="7" fontFamily="monospace" fill={isDark ? "#e2e8f0" : "#1e293b"} fontWeight="bold">
                  {hCount} H
                </text>

                <text x="120" y="16" fontSize="6" fill={isDark ? "#94a3b8" : "#64748b"}>الأكسجين</text>
                <rect x="120" y="20" width="70" height="5" rx="2.5" fill={isDark ? "#334155" : "#e2e8f0"} />
                <rect x="120" y="20" height="5" rx="2.5" fill="#dc2626" width={(oCount / 4) * 70} />
                <text x="195" y="25" fontSize="7" fontFamily="monospace" fill={isDark ? "#e2e8f0" : "#1e293b"} fontWeight="bold">
                  {oCount} O
                </text>

                <text x="10" y="35" fontSize="5" fill="#94a3b8">
                  {isSuccess ? "✅ مكتمل!" : `النسبة المطلوبة 2H : 1O — تحتاج: ${Math.max(0, 2 - hCount)}H + ${Math.max(0, 1 - oCount)}O`}
                </text>
              </g>
            </svg>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            {/* أزرار الإضافة */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-100 rounded-2xl p-4 border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5 dark:text-slate-200">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-br from-slate-300 to-slate-500 dark:from-slate-900/40" />
                    هيدروجين (H)
                  </span>
                  <span className="text-xl font-black font-mono text-slate-700 dark:text-slate-200">{hCount}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={addH}
                    disabled={hCount >= 6}
                    className={cn(
                      "flex-1 py-2 rounded-xl font-bold transition-all active:scale-[0.95] text-sm flex items-center justify-center gap-1",
                      hCount >= 6
                        ? "bg-slate-300 text-slate-500 cursor-not-allowed dark:text-slate-400"
                        : "bg-slate-600 hover:bg-slate-700 text-white shadow-md"
                    )}
                  >
                    <Plus size={16} /> إضافة
                  </button>
                  <button
                    onClick={removeH}
                    disabled={hCount === 0}
                    aria-label="إزالة ذرة هيدروجين"
                    className={cn(
                      "py-2 px-3 rounded-xl font-bold transition-all active:scale-[0.95]",
                      hCount === 0
                        ? "bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-700 dark:text-slate-400"
                        : "bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                    )}
                  >
                    <Minus size={16} />
                  </button>
                </div>
              </div>
              <div className="bg-red-50 rounded-2xl p-4 border border-red-200 dark:bg-red-900/30 dark:border-red-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-red-700 flex items-center gap-1.5 dark:text-red-300">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-400 to-red-600" />
                    أكسجين (O)
                  </span>
                  <span className="text-xl font-black font-mono text-red-700 dark:text-red-300">{oCount}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={addO}
                    disabled={oCount >= 4}
                    className={cn(
                      "flex-1 py-2 rounded-xl font-bold transition-all active:scale-[0.95] text-sm flex items-center justify-center gap-1",
                      oCount >= 4
                        ? "bg-red-200 text-red-700 cursor-not-allowed dark:bg-red-900/40 dark:text-red-300"
                        : "bg-red-700 hover:bg-red-700 text-white shadow-md"
                    )}
                  >
                    <Plus size={16} /> إضافة
                  </button>
                  <button
                    onClick={removeO}
                    disabled={oCount === 0}
                    aria-label="إزالة ذرة أكسجين"
                    className={cn(
                      "py-2 px-3 rounded-xl font-bold transition-all active:scale-[0.95]",
                      oCount === 0
                        ? "bg-red-100 text-red-300 cursor-not-allowed dark:bg-red-900/40"
                        : "bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                    )}
                  >
                    <Minus size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* عدادات الصيغة */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 dark:bg-slate-800 dark:border-slate-700">
              <div className="text-center">
                <span className="text-sm font-bold text-slate-600 dark:text-slate-300">الصيغة الحالية: </span>
                <span className="text-lg font-black font-mono text-slate-800 dark:text-slate-100">
                  {hCount > 0 || oCount > 0 ? formula : "—"}
                </span>
                {isSuccess && (
                  <motion.span
                    className="mr-2 text-emerald-700 font-bold dark:text-emerald-300"
                    initial={{ scale: 0 }}
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    ✅ H₂O!
                  </motion.span>
                )}
              </div>
            </div>

            {/* زر إعادة */}
            <button
              onClick={reset}
              className="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-white dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl font-bold text-sm transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 shadow-md"
            >
              <RotateCcw size={16} />
              تفريغ المختبر وإعادة المحاولة
            </button>

            {/* التشخيص */}
            <motion.div
              key={`atom-${hCount}-${oCount}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Alert type={diagnosis.type} title={diagnosis.title}>
                {diagnosis.desc}
              </Alert>
            </motion.div>

            {/* تلميح */}
            {!isSuccess && hCount + oCount > 0 && (
              <div className="bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-200 rounded-xl p-2 text-center text-xs text-purple-700 font-bold dark:from-purple-900/30 dark:to-violet-900/30 dark:border-purple-800 dark:text-purple-300">
                💡 تذكر: الماء H₂O — ذرتا هيدروجين (H) لكل ذرة أكسجين (O)، أي
                النسبة 2:1. وأي مضاعف للنسبة (مثل 4H + 2O) يعطي جزيئين ماء بلا فائض.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
