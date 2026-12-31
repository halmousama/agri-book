import { useState } from "react";
import { Magnet, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

type SoilType = "clay" | "sandy";

const SOIL_LABELS: Record<SoilType, { name: string; sub: string; kFactor: number }> = {
  clay: { name: "تربة طينية", sub: "CEC مرتفع — احتفاظ قوي", kFactor: 0.2 },
  sandy: { name: "تربة رملية", sub: "CEC منخفض — احتفاظ ضعيف", kFactor: 0.7 },
};

export const IonMagnet = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [rain, setRain] = useState(0);
  const [soilType, setSoilType] = useState<SoilType>("clay");

  // الفيزياء: التربة سالبة (-) تجذب الموجب (+) وتطرد السالب (-)
  // K+ موجب ← ينجذب لمواقع التبادل الكاتيوني (CEC) على الطين والمواد العضوية
  // NO₃- سالب ← يتنافر مع التربة ويغسل بالمطر
  // قوة الاحتفاظ بالبوتاسيوم تعتمد على نوع التربة: طينية (CEC مرتفع) أم رملية (CEC منخفض)

  const kFactor = SOIL_LABELS[soilType].kFactor;
  const nitrateY = Math.min(250, 100 + rain * 1.2);
  const nitrateOpacity = Math.max(0.1, 1 - rain / 120);
  const potassiumY = Math.min(240, 100 + rain * kFactor);

  const isLeaching = rain > 50;
  const isSevereLeaching = rain > 100;
  // البوتاسيوم يبدأ بالحركة/الغسل الجزئي عندما يتجاوز المؤشر عتبة معينة (أسرع في الرمل)
  const potassiumThreshold = 135;
  const isPotassiumLeaching = potassiumY > potassiumThreshold;
  const isPotassiumStable = !isPotassiumLeaching;

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-amber-200 dark:border-amber-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-orange-200/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl shadow-lg shadow-amber-200/50">
              <Magnet className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                مغناطيس التربة — الأيونات
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                شحنة التربة تحدد مصير العناصر الغذائية
              </p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              isSevereLeaching
                ? "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700"
                : isLeaching
                  ? "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700"
                  : "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700"
            )}
          >
            {isSevereLeaching
              ? "🔴 غسيل شديد!"
              : isLeaching
                ? "🟡 غسيل نيتروجين"
                : "✅ تربة مستقرة"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative">
            <svg viewBox="0 0 260 320" className="w-full h-full" role="img" aria-label="رسم يوضح جذب البوتاسيوم الموجب للتربة السالبة وغسل النترات مع المطر">
              <defs>
                <linearGradient id="soilBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isDark ? "#1e293b" : "#fefce8"} />
                  <stop offset="60%" stopColor={isDark ? "#2a2410" : "#fef3c7"} />
                  <stop offset="100%" stopColor="#fde68a" />
                </linearGradient>
                <linearGradient id="soilDepth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#78350f" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#451a03" stopOpacity="0.2" />
                </linearGradient>
                <filter id="ionGlow">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="260" height="320" fill="url(#soilBg)" rx="12" />

              {/* طبقات التربة */}
              <rect x="0" y="180" width="260" height="140" fill="#78350f" opacity="0.15" />
              <rect x="0" y="200" width="260" height="120" fill="#451a03" opacity="0.12" />
              <rect x="0" y="230" width="260" height="90" fill="#270b02" opacity="0.10" />

              {/* خطوط التربة */}
              <path d="M0,180 Q130,175 260,180" stroke="#78350f" strokeWidth="2" fill="none" opacity="0.4" />
              <path d="M0,200 Q130,195 260,200" stroke="#78350f" strokeWidth="1.5" fill="none" opacity="0.3" />

              {/* حبيبة الطين المركزية (المغناطيس) */}
              <g transform="translate(130, 150)">
                <circle cx="0" cy="0" r="50" fill="#78350f" opacity="0.8" />
                <circle cx="0" cy="0" r="50" fill="url(#soilDepth)" />
                <circle cx="0" cy="0" r="50" fill="none" stroke="#451a03" strokeWidth="1" opacity="0.3" />
                <text x="0" y="-5" textAnchor="middle" fontSize="28" fill={isDark ? "#fcd34d" : "white"} opacity="0.7" fontWeight="black">
                  −
                </text>
                <text x="0" y="50" textAnchor="middle" fontSize="6" fill={isDark ? "#fbbf24" : "#92400e"} fontWeight="bold">
                  حبيبة طين (شحنة سالبة)
                </text>
              </g>

              {/* البوتاسيوم K+ (ينجذب للتربة) */}
              <motion.g
                animate={{
                  y: isPotassiumStable ? [0, 2, 0] : [0, -2, 0],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <g transform={`translate(70, ${potassiumY})`}>
                  <circle cx="0" cy="0" r="18" fill="#7c3aed" stroke="#6d28d9" strokeWidth="2" />
                  <circle cx="0" cy="0" r="18" fill="none" stroke="#a78bfa" strokeWidth="1" opacity="0.5" />
                  <text x="0" y="5" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">K⁺</text>
                  {isLeaching && (
                    <motion.text
                      x="0" y="-24" textAnchor="middle" fontSize="6"
                      fill="#7c3aed" fontWeight="bold"
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      {isPotassiumLeaching ? "يتحرك/يُغسل جزئياً 💧" : "متمسك! 🧲"}
                    </motion.text>
                  )}
                </g>
              </motion.g>

              {/* النترات NO₃- (يتنافر ويغسل) */}
              <motion.g
                animate={isLeaching ? { x: [0, rain > 100 ? 15 : 8, 0] } : {}}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <g transform={`translate(190, ${nitrateY})`} opacity={nitrateOpacity}>
                  <circle cx="0" cy="0" r="20" fill="#3b82f6" stroke="#2563eb" strokeWidth="2" />
                  <circle cx="0" cy="0" r="20" fill="none" stroke="#60a5fa" strokeWidth="1" opacity="0.5" />
                  <text x="0" y="4" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">NO₃⁻</text>
                  {isLeaching && (
                    <motion.text
                      x="0" y="-26" textAnchor="middle" fontSize="6"
                      fill="#2563eb" fontWeight="bold"
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      هارب! 💧
                    </motion.text>
                  )}
                </g>
              </motion.g>

              {/* قطرات المطر */}
              <AnimatePresence>
                {rain > 0 &&
                  Array.from({ length: Math.min(20, Math.round(rain / 5)) }).map(
                    (_, i) => (
                      <motion.line
                        key={`rain-${i}`}
                        x1={10 + ((i * 37) % 240)}
                        y1={-10}
                        x2={10 + ((i * 61) % 240)}
                        y2={30}
                        stroke="#3b82f6"
                        strokeWidth="1.5"
                        opacity={0.3 + (rain / 200)}
                        initial={{ y: 0 }}
                        animate={{ y: [0, 262] }}
                        transition={{
                          duration: 1 + (i % 4) * 0.3,
                          repeat: Infinity,
                          delay: (i % 5) * 0.4,
                          ease: "linear",
                        }}
                      />
                    )
                  )}
              </AnimatePresence>

              {/* خط تسرب المياه (غسيل) */}
              {isLeaching && (
                <g>
                  <motion.path
                    d="M170,200 Q175,220 180,260 Q185,280 190,300"
                    stroke="#3b82f6"
                    strokeWidth="3"
                    fill="none"
                    opacity="0.3"
                    strokeDasharray="4 4"
                    animate={{ strokeDashoffset: [0, -16] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.path
                    d="M200,200 Q195,230 205,270"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    fill="none"
                    opacity="0.2"
                    strokeDasharray="3 3"
                    animate={{ strokeDashoffset: [0, -12] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                  />
                </g>
              )}

              {/* مؤشرات حية */}
              <g transform="translate(10, 250)">
                <rect
                  x="0" y="0" width="240" height="55" rx="8"
                  fill={isDark ? "#1e293b" : "white"} opacity="0.85" stroke={isDark ? "#334155" : "#e2e8f0"} strokeWidth="1"
                />
                {/* نوع التربة */}
                <text x="60" y="42" fontSize="5.5" fill={isDark ? "#94a3b8" : "#64748b"}>
                  {SOIL_LABELS[soilType].name}
                </text>

                <text x="10" y="14" fontSize="6" fill={isDark ? "#94a3b8" : "#64748b"}>الغسيل</text>
                <rect x="10" y="18" width="70" height="5" rx="2.5" fill={isDark ? "#334155" : "#e2e8f0"} />
                <rect
                  x="10" y="18" height="5" rx="2.5"
                  width={(rain / 150) * 70}
                  fill={isSevereLeaching ? "#ef4444" : isLeaching ? "#f59e0b" : "#22c55e"}
                />
                <text x="85" y="22" fontSize="6" fontFamily="monospace" fill={isDark ? "#e2e8f0" : "#1e293b"}>
                  {rain.toFixed(0)}%
                </text>

                <text x="120" y="14" fontSize="6" fill={isDark ? "#94a3b8" : "#64748b"}>عمق NO₃⁻ (نسبي)</text>
                <rect x="120" y="18" width="70" height="5" rx="2.5" fill={isDark ? "#334155" : "#e2e8f0"} />
                <rect x="120" y="18" height="5" rx="2.5" fill="#3b82f6" width={Math.min(70, ((nitrateY - 100) / 150) * 70)} />
                <text x="195" y="22" fontSize="6" fontFamily="monospace" fill={isDark ? "#e2e8f0" : "#1e293b"}>
                  {nitrateY.toFixed(0)}
                </text>

                <text x="10" y="42" fontSize="6" fill={isDark ? "#94a3b8" : "#64748b"}>عمق K⁺ (نسبي)</text>
                <rect x="10" y="46" width="70" height="5" rx="2.5" fill={isDark ? "#334155" : "#e2e8f0"} />
                <rect x="10" y="46" height="5" rx="2.5" fill="#7c3aed" width={Math.min(70, (potassiumY / 150) * 70)} />
                <text x="85" y="51" fontSize="6" fontFamily="monospace" fill={isDark ? "#e2e8f0" : "#1e293b"}>
                  {potassiumY.toFixed(0)}
                </text>

                <text x="130" y="42" fontSize="6" fill={isDark ? "#94a3b8" : "#64748b"}>فقدان N</text>
                <text x="210" y="51" fontSize="7" fontFamily="monospace" fill={isDark ? "#e2e8f0" : "#1e293b"} fontWeight="bold">
                  {isSevereLeaching ? "شديد!" : isLeaching ? "متوسط" : "قليل"}
                </text>
              </g>
            </svg>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="شدة المطر (الغسيل)"
              value={rain}
              min={0}
              max={150}
              unit="%"
              color={isSevereLeaching ? "rose" : isLeaching ? "amber" : "blue"}
              onChange={(e) => setRain(Number(e.target.value))}
            />

            <div className="bg-white rounded-xl border border-slate-200 p-3 dark:bg-slate-800 dark:border-slate-700">
              <label className="text-xs font-bold text-slate-600 block mb-2 dark:text-slate-300">
                نوع التربة (سعة التبادل الكاتيوني CEC)
              </label>
              <div className="flex gap-1.5">
                {(["clay", "sandy"] as SoilType[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setSoilType(key)}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-xs font-bold border-2 transition-all",
                      soilType === key
                        ? "bg-amber-50 border-amber-400 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200"
                        : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-400"
                    )}
                  >
                    {SOIL_LABELS[key].name}
                    <span className="block text-[10px] font-normal mt-0.5">
                      {SOIL_LABELS[key].sub}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 dark:bg-slate-800 dark:border-slate-700">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-purple-50 rounded-xl p-3 border border-purple-200 dark:bg-purple-900/30 dark:border-purple-800">
                  <div className="text-[10px] font-bold text-purple-700 dark:text-purple-300">
                    K⁺ (بوتاسيوم)
                  </div>
                  <div className="text-lg font-black text-purple-700 font-mono mt-1 dark:text-purple-300">
                    {isPotassiumStable ? "🟢 ثابت نسبياً" : "🟡 يُغسل جزئياً"}
                  </div>
                  <div className="text-[9px] text-purple-700 mt-1 dark:text-purple-300">
                    ينجذب لمواقع CEC السالبة — حسب نوع التربة
                  </div>
                </div>
                <div
                  className={cn(
                    "rounded-xl p-3 border",
                    isSevereLeaching
                      ? "bg-red-50 border-red-200 dark:bg-red-900/30 dark:border-red-800"
                      : isLeaching
                        ? "bg-amber-50 border-amber-200 dark:bg-amber-900/30 dark:border-amber-800"
                        : "bg-blue-50 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800"
                  )}
                >
                  <div className="text-[10px] font-bold text-blue-700 dark:text-blue-300">
                    NO₃⁻ (نيترات)
                  </div>
                  <div
                    className={cn(
                      "text-lg font-black font-mono mt-1",
                      isSevereLeaching
                        ? "text-red-700 dark:text-red-300"
                        : isLeaching
                          ? "text-amber-700 dark:text-amber-300"
                          : "text-blue-700 dark:text-blue-300"
                    )}
                  >
                    {isSevereLeaching
                      ? "🔴 غسيل!"
                      : isLeaching
                        ? "🟡 يتسرب"
                        : "🟢 مستقر"}
                  </div>
                  <div className="text-[9px] text-blue-700 mt-1 dark:text-blue-300">
                    يتنافر مع التربة
                  </div>
                </div>
              </div>
            </div>

            {/* التشخيص */}
            <motion.div
              key={`ion-${rain.toFixed(0)}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isSevereLeaching ? (
                <Alert type="danger" title="🚨 غسيل نيتروجين شديد!">
                  المطر الغزير ({rain.toFixed(0)}%) يغسل النترات إلى عمق{" "}
                  {nitrateY.toFixed(0)} تحت السطح. النترات (NO₃⁻) تتنافر مع
                  التربة السالبة وتتسرب بسهولة إلى المياه الجوفية. خسارة مالية
                  للمزارع وتلوث بيئي خطير!
                  {isPotassiumLeaching
                    ? ` وفي ${SOIL_LABELS[soilType].name} (CEC منخفض) يُغسل البوتاسيوم (K⁺) جزئياً أيضاً.`
                    : ` أما البوتاسيوم (K⁺) فيبقى معظمه ممسوكاً على مواقع التبادل الكاتيوني في ${SOIL_LABELS[soilType].name}.`}
                  {" "}الحل: سماد بطيء الإطلاق أو مقسّم، تغطية التربة، وعدم الإفراط في الري قبل المطر.
                </Alert>
              ) : isLeaching ? (
                <Alert type="warning" title="⚠ غسيل نيتروجين — خسارة تغذية!">
                  النترات تتحرك للأسفل (عمق {nitrateY.toFixed(0)}) بفعل المطر
                  ({rain.toFixed(0)}%). البوتاسيوم (K⁺){" "}
                  {isPotassiumLeaching
                    ? `بدأ يتحرك أيضاً في ${SOIL_LABELS[soilType].name} قليلة السعة التبادلية — الاحتفاظ به ليس مطلقاً.`
                    : `ما زال متمسكاً بمواقع التبادل الكاتيوني في ${SOIL_LABELS[soilType].name}.`}
                  {" "}النيتروجين الذي اشتريته سيذهب للمياه الجوفية بدلاً من النبات!
                </Alert>
              ) : (
                <Alert type="success" title="✅ لا غسيل يذكر — تربة مستقرة">
                  المطر خفيف ({rain.toFixed(0)}%). النترات (NO₃⁻) في متناول الجذور
                  والبوتاسيوم (K⁺) ممسوك بمواقع التبادل الكاتيوني في {SOIL_LABELS[soilType].name}.
                  {isPotassiumLeaching ? " لكن المؤشر يبدأ بالارتفاع: راقب الغسيل الجزئي للبوتاسيوم." : ""}
                  {" "}هذه ظروف جيدة للتغذية — استفد من النيتروجين قبل الأمطار القادمة.
                </Alert>
              )}
            </motion.div>

            {/* شرح علمي */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-3 dark:from-amber-900/30 dark:to-orange-900/30 dark:border-amber-800">
              <div className="flex gap-2 text-xs text-amber-800 dark:text-amber-200">
                <Info size={14} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold mb-1">🧲 كيف يعمل المغناطيس؟</p>
                  <p>
                    حبيبات الطين والمواد العضوية مشحونة سالباً (−)، فتجذب الكاتيونات
                    الموجبة مثل البوتاسيوم (K⁺) والكالسيوم (Ca²⁺) على مواقع التبادل
                    الكاتيوني (CEC). أما النترات (NO₃⁻) فسالبة ← تتنافر مع التربة
                    وتُغسل مع الماء.
                  </p>
                  <p className="mt-1">
                    لكن الاحتفاظ بالبوتاسيوم ليس مطلقاً: التربة الطينية الغنية بالمواد
                    العضوية (CEC مرتفع) تمسكه بقوة، بينما التربة الرملية (CEC منخفض)
                    قد يُغسل منها جزء منه مع الأمطار الغزيرة والري المفرط — جرّب تبديل
                    نوع التربة في المحاكي!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
