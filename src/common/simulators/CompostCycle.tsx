import { useState } from "react";
import { Flame, ThermometerSun, Wind, Droplets } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

export const CompostCycle = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [browns, setBrowns] = useState(50);
  const [greens, setGreens] = useState(50);

  // نسبة المواد البنية : الخضراء (كتلة تقديرية) — المثالي 2–3 : 1 (كما في الفصل)
  const COMPOST_TARGET_RATIO = { min: 2, max: 3 } as const;
  // تقدير C:N للخليط: البني (~45:1 مثل أوراق جافة/تبن) والأخضر (~15:1 حشائش/بقايا خضار).
  // مع هذين المعاملين: 2:1 ≈ 27:1 و3:1 ≈ 30:1 (داخل النطاق المستهدف 25–30:1).
  const BROWN_CN = 45;
  const GREEN_CN = 15;
  const ratio = browns / (greens === 0 ? 1 : greens);
  const cToN = (browns + greens) / (browns / BROWN_CN + greens / GREEN_CN);

  const isPerfect = ratio >= COMPOST_TARGET_RATIO.min && ratio <= COMPOST_TARGET_RATIO.max;
  const isTooGreen = ratio < COMPOST_TARGET_RATIO.min;
  const isTooBrown = ratio > COMPOST_TARGET_RATIO.max;

  // 60°م قيمة تمثيلية ضمن النطاق الحراري المحب للحرارة (55–65°م، وقد تبلغ القمة ~70°م)
  const pilePath = isPerfect
    ? "M20,180 Q100,30 180,180 Z"
    : isTooGreen
      ? "M35,180 Q100,60 165,180 Z"
      : "M40,180 Q100,80 160,180 Z";
  const temp = isPerfect ? 60 : isTooGreen ? 30 : 20;
  const moisture = isPerfect ? 55 : isTooGreen ? 80 : 30;

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-amber-200 dark:border-amber-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl shadow-lg shadow-amber-200/50">
              <Flame className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">مفاعل التدوير (الكمبوست)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">موازنة الكربون والنيتروجين لتحويل المخلفات إلى سماد عضوي</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              isPerfect
                ? "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-700 dark:text-emerald-300"
                : isTooGreen
                  ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300"
                  : "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/30 dark:border-amber-700 dark:text-amber-300"
            )}
          >
            {isPerfect ? "✅ مفاعل مثالي" : isTooGreen ? "⚠ نيتروجين زائد" : "⚠ كربون زائد"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <div className="absolute inset-3 rounded-2xl overflow-hidden border-4 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
              {/* Temperature badge */}
              <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm border font-bold z-10 dark:bg-slate-800/90">
                <ThermometerSun
                  size={14}
                  className={isPerfect ? "text-red-700 dark:text-red-300" : "text-blue-700 dark:text-blue-300"}
                />
                <span className={cn("text-xs", isPerfect ? "text-red-700 dark:text-red-300" : "text-slate-600 dark:text-slate-300")}>
                  {temp}°C
                </span>
              </div>

              {/* Moisture badge */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm border font-bold z-10 dark:bg-slate-800/90">
                <Droplets size={14} className="text-blue-700 dark:text-blue-300" />
                <span className="text-xs text-blue-700 dark:text-blue-300">{moisture}%</span>
              </div>

              <svg viewBox="0 0 200 200" className="w-full h-full absolute bottom-0" role="img" aria-label="رسم يوضح كومة الكمبوست وحرارتها وأثر نسبة البني والأخضر">
                <defs>
                  <filter id="heatGlow">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <radialGradient id="pileGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#78350f" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#451a03" stopOpacity="0.9" />
                  </radialGradient>
                </defs>

                <path d={pilePath} fill="url(#pileGrad)" />

                <motion.path
                  d="M60,180 Q100,60 140,180 Z"
                  fill="#22c55e"
                  opacity="0.5"
                  animate={{ scaleY: greens / 100, opacity: greens / 150 }}
                  style={{ originY: "180px" }}
                />

                <AnimatePresence>
                  {isPerfect && (
                    <motion.g
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {[
                        { cx: 100, cy: 130, r: 12 },
                        { cx: 80, cy: 140, r: 8 },
                        { cx: 120, cy: 120, r: 10 },
                      ].map((h, i) => (
                        <circle
                          key={`heat-${i}`}
                          cx={h.cx} cy={h.cy} r={h.r}
                          fill="#ef4444" opacity="0.6"
                          filter="url(#heatGlow)"
                          className="animate-pulse"
                        />
                      ))}
                      <path
                        d="M100,120 Q90,70 100,30"
                        stroke="white" strokeWidth="2" fill="none" opacity="0.4"
                        strokeLinecap="round"
                        className="animate-pulse"
                      />
                      <path
                        d="M100,120 Q110,60 100,20"
                        stroke="white" strokeWidth="1.5" fill="none" opacity="0.3"
                        strokeLinecap="round"
                        className="animate-pulse"
                      />
                      <text x="100" y="15" textAnchor="middle" fontSize="10" fill={isDark ? "#f87171" : "#dc2626"} fontWeight="bold">
                        ♨ نشاط ميكروبي!
                      </text>
                    </motion.g>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isTooGreen && (
                    <motion.g
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <circle cx="100" cy="100" r="25" fill="#166534" opacity="0.15" filter="blur(10px)" />
                      {Array.from({ length: 3 }).map((_, i) => (
                        <motion.circle
                          key={`ammonia-${i}`}
                          cx={80 + i * 20}
                          cy={80 + (i % 2) * 10}
                          r="4"
                          fill="#84cc16"
                          opacity="0.4"
                          animate={{ y: [0, -30, 0], opacity: [0.4, 0, 0.4] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                        />
                      ))}
                      <text x="100" y="50" textAnchor="middle" fontSize="10" fill={isDark ? "#86efac" : "#14532d"} fontWeight="bold">
                        عفن ورائحة!
                      </text>
                    </motion.g>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isTooBrown && (
                    <motion.g
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <text x="100" y="100" textAnchor="middle" fontSize="10" fill={isDark ? "#fbbf24" : "#92400e"} fontWeight="bold">
                        🍂 جافة وخاملة
                      </text>
                      <path d="M60,90 L80,70 M140,90 L120,70" stroke="#92400e" strokeWidth="1.5" opacity="0.4" />
                    </motion.g>
                  )}
                </AnimatePresence>

                <g transform="translate(10, 185)">
                  <rect x="0" y="0" width="180" height="12" rx="6" fill={isDark ? "#334155" : "#e2e8f0"} />
                  <rect
                    x="0" y="0" height="12" rx="6"
                    width={isPerfect ? 55 : isTooGreen ? 30 : 20}
                    fill={isPerfect ? "#22c55e" : isTooGreen ? "#3b82f6" : "#d97706"}
                  />
                </g>
              </svg>
            </div>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="مواد بنية (غنية بالكربون C:N عالٍ — أوراق جافة/تبن)"
              value={browns}
              min={10}
              max={100}
              unit="وحدة"
              color="amber"
              onChange={(e) => setBrowns(Number(e.target.value))}
            />

            <Slider
              label="مواد خضراء (غنية بالنيتروجين C:N منخفض — بقايا طعام/حشائش)"
              value={greens}
              min={10}
              max={100}
              unit="وحدة"
              color="emerald"
              onChange={(e) => setGreens(Number(e.target.value))}
            />

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">نسبة البني : الأخضر (كتلة تقديرية)</div>
                <div className={cn("text-lg font-black font-mono text-slate-800 dark:text-white", isPerfect ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400")}>
                  {ratio.toFixed(1)} : 1
                </div>
                <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                  ≈ C:N تقديري {(browns + greens > 0 ? cToN : 0).toFixed(0)} : 1 (الهدف 25–30 : 1)
                </div>
              </div>
              <div className={cn(
                "p-3 rounded-xl border",
                isPerfect ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800" : "bg-slate-50 border-slate-200 dark:bg-slate-800/60 dark:border-slate-700"
              )}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">الحرارة (النطاق المثالي 55–65°C)</div>
                <div className={cn("text-lg font-black font-mono", isPerfect ? "text-red-700 dark:text-red-300" : "text-slate-600 dark:text-slate-300")}>
                  {temp}°C
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 dark:text-slate-400 flex items-center gap-1">
                  <Flame size={12} /> النشاط الميكروبي
                </div>
                <div className={cn("text-lg font-black font-mono", isPerfect ? "text-emerald-700 dark:text-emerald-300" : "text-slate-400 dark:text-slate-400")}>
                  {isPerfect ? "🔥 نشط جداً" : isTooGreen ? "💨 لاهوائي" : "💤 خامل"}
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 dark:text-slate-400 flex items-center gap-1">
                  <Wind size={12} /> الرائحة
                </div>
                <div className={cn("text-lg font-black font-mono", isPerfect ? "text-emerald-700 dark:text-emerald-300" : isTooGreen ? "text-red-700 dark:text-red-300" : "text-slate-400 dark:text-slate-400")}>
                  {isPerfect ? "🌱 ترابي" : isTooGreen ? "💨 أمونيا/كبريت" : "🚫 لا شيء"}
                </div>
              </div>
            </div>

            <motion.div
              key={`compost-${ratio.toFixed(1)}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isPerfect && (
                <Alert type="success" title="✅ مفاعل مثالي!">
                  التوازن صحيح: البني : الأخضر {ratio.toFixed(1)} : 1 كتلةً تقديرية، أي C:N تقديري نحو {cToN.toFixed(0)} : 1 (الهدف 25–30 : 1). الحرارة {temp}°م داخل النطاق المحب للحرارة (55–65°م، وقد تبلغ القمة نحو 70°م) فتقضي على معظم بذور الأعشاب والممرضات. الرطوبة {moisture}% مثالية. سيصبح سماداً أسود ممتازاً خلال 4–6 أسابيع — اقلب الكومة مرة أسبوعياً للتهوية وأعد ترطيبها عند الجفاف.
                </Alert>
              )}
              {isTooGreen && (
                <Alert type="danger" title="🚨 نيتروجين زائد — تعفن!">
                  الكومة مبللة ({moisture}%) وتتعفن، وسيطرت البكتيريا اللاهوائية فتتكون غازات كالأمونيا ومركبات كبريتية (رائحة نفاذة). نسبة البني : الأخضر {ratio.toFixed(1)} : 1 (C:N تقديري {cToN.toFixed(0)} : 1) — أضف أوراقاً جافة أو تبن فوراً واقلِب الكومة لامتصاص الرطوبة وإعادة التوازن إلى نحو 2–3 : 1 بني:أخضر (C:N ≈ 25–30 : 1).
                </Alert>
              )}
              {isTooBrown && (
                <Alert type="warning" title="⚠ كربون زائد — جفاف!">
                  الكومة جافة ({moisture}%) ونشاطها الميكروبي خامل. نسبة البني : الأخضر {ratio.toFixed(1)} : 1 (C:N تقديري {cToN.toFixed(0)} : 1) — سيتطلب التحلل وقتاً طويلاً لأن البكتيريا لا تجد النيتروجين الكافي. أضف بقايا خضراء (عشب، قشور خضار) وماء واقلِب الكومة، والهدف نحو 2–3 : 1 بني:أخضر (C:N ≈ 25–30 : 1).
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
