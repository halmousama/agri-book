import { useState } from "react";
import { Sun, Eye, EyeOff, AlertTriangle, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

const LOW_GLARE = 0.35;
const HIGH_GLARE = 0.6;

export const PolarizedGlassesSim = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [isPolarized, setIsPolarized] = useState(false);
  const [elevation, setElevation] = useState(45);

  // شدة الوهج المنعكس ترتفع كلما انخفضت الشمس (زاوية سقوط قريبة من الأفق)
  const glareIntensity = Math.min(0.95, 0.22 + 0.75 * Math.exp(-elevation / 28));

  // زاوية بروستر للماء: tan(θB) ≈ 1.33 ⇒ θB ≈ 53° عن العمود ⇒ ارتفاع ≈ 37°
  // درجة الاستقطاب تبلغ ذروتها قرب ~37°، لا شدة الضوء
  const polarizationDegree = 0.15 + 0.85 * Math.exp(-Math.pow((elevation - 37) / 18, 2));

  // الوهج الفعّال الذي يصل للعين بعد النظارة (تحجب المكوّن الأفقي المستقطب)
  const effectiveGlare = isPolarized ? glareIntensity * (1 - polarizationDegree * 0.9) : glareIntensity;

  const glareLevel = effectiveGlare < LOW_GLARE
    ? "منخفض"
    : effectiveGlare < HIGH_GLARE
      ? "متوسط"
      : "قوي";
  const glareIcon = effectiveGlare < LOW_GLARE ? "💡" : effectiveGlare < HIGH_GLARE ? "⚡" : "🔥";

  const visibility = effectiveGlare < LOW_GLARE
    ? "واضح — الأسماك مرئية"
    : effectiveGlare < HIGH_GLARE
      ? "متوسط — تفاصيل جزئية"
      : "مبهور — لا ترى ما تحت السطح";
  const visibilityColor = effectiveGlare < LOW_GLARE
    ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700"
    : effectiveGlare < HIGH_GLARE
      ? "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700"
      : "text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700";

  const statusText = `${isPolarized ? "مستقطب" : "بدون استقطاب"} — وهج ${glareLevel}`;

  const skyTop = isDark ? "#0f2742" : "#87CEEB";
  const skyBottom = isDark ? "#1e3a5f" : "#b0e0ff";
  const sunColor = "#fbbf24";
  const waveStroke = isDark ? "#93c5fd" : "#60a5fa";

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-blue-200 dark:border-blue-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-cyan-200/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl shadow-lg shadow-blue-200/50">
              <Sun className="text-white" size={22} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">محاكي النظارات المستقطبة — Polarized</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">كيف تخترق الضوء لترى ما تحت السطح</p>
            </div>
          </div>
          <div
            role="status"
            aria-live="polite"
            className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all", visibilityColor)}
          >
            {statusText}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 shrink-0 space-y-2">
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-2">
              <svg
                viewBox="0 0 240 200"
                className="w-full h-full"
                role="img"
                aria-label={`رسم توضيحي للوهج المنعكس على الماء عند ارتفاع شمس ${elevation} درجة، ${isPolarized ? "مع نظارة مستقطبة" : "بدون نظارة"}، الوهج الفعّال ${glareLevel}`}
              >
                <title>رؤية الأسماك تحت سطح الماء حسب شدة الوهج والنظارة المستقطبة</title>
                <defs>
                  <linearGradient id="polSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={skyTop} />
                    <stop offset="100%" stopColor={skyBottom} />
                  </linearGradient>
                  <linearGradient id="polWater" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor={isDark ? "#0f172a" : "#1e3a5f"} stopOpacity="0.9" />
                  </linearGradient>
                </defs>

                <rect width="240" height="200" fill="url(#polSky)" rx="8" />

                <circle cx={180} cy={25} r={12} fill={sunColor} />
                <line
                  x1={180} y1={25}
                  x2={180 + Math.cos(elevation * Math.PI / 180) * 60}
                  y2={25 + Math.sin(elevation * Math.PI / 180) * 60}
                  stroke={sunColor}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  className="animate-pulse"
                />

                <rect x="0" y="70" width="240" height="130" fill="url(#polWater)" />

                <path
                  d="M0,70 Q40,65 80,70 T160,70 T240,70"
                  fill="none"
                  stroke={waveStroke}
                  strokeWidth="2"
                  className="animate-pulse"
                />

                <rect x="0" y="72" width="240" height="128" fill={effectiveGlare < 0.4 ? "#1e3a5f" : "#475569"} opacity={effectiveGlare < 0.4 ? 0.3 : 0.6} />

                {effectiveGlare < HIGH_GLARE && (
                  <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                    <text x="60" y="100" fontSize="12">🐟</text>
                    <text x="140" y="120" fontSize="14">🐠</text>
                    <text x="80" y="145" fontSize="10">🐡</text>
                    <text x="170" y="155" fontSize="12">🐟</text>
                    <path
                      d="M40,105 Q60,100 80,105"
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                      className="animate-pulse"
                    />
                  </motion.g>
                )}

                {effectiveGlare > 0.25 && (
                  <motion.g animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 1, repeat: Infinity }}>
                    <rect x="0" y="72" width="240" height="128" fill={isDark ? "#94a3b8" : "#ffffff"} opacity={effectiveGlare * (isDark ? 0.18 : 0.5)} rx="2" />
                    {Array.from({ length: 5 }).map((_, i) => (
                      <line key={i} x1={20 + i * 45} y1={75} x2={10 + i * 50} y2={130} stroke={isDark ? "#f8fafc" : "#ffffff"} strokeWidth={1} opacity={0.4 + effectiveGlare * 0.5} />
                    ))}
                  </motion.g>
                )}

                <text
                  x="120"
                  y="185"
                  fontSize="7"
                  textAnchor="middle"
                  fill="#e0f2fe"
                  stroke={isDark ? "#0f172a" : "#1e3a8a"}
                  strokeWidth="0.8"
                  paintOrder="stroke"
                >
                  {effectiveGlare < HIGH_GLARE ? "رؤية أفضل تحت السطح — الأسماك ظاهرة" : "وهج الشمس يحجب الرؤية تحت الماء"}
                </text>
              </svg>
            </div>

            <button
              type="button"
              onClick={() => setIsPolarized(!isPolarized)}
              aria-pressed={isPolarized}
              className={cn(
                "w-full p-3 rounded-xl font-bold text-sm border-2 transition-all flex items-center justify-center gap-2",
                isPolarized
                  ? "bg-blue-700 text-white border-blue-700 hover:bg-blue-700"
                  : "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-700"
              )}
            >
              {isPolarized ? <Eye size={18} aria-hidden="true" /> : <EyeOff size={18} aria-hidden="true" />}
              {isPolarized ? "إزالة النظارة المستقطبة" : "ارتداء النظارة المستقطبة"}
            </button>
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            <Slider
              label="ارتفاع الشمس عن الأفق (°)"
              aria-label="ارتفاع الشمس عن الأفق بالدرجات"
              value={elevation}
              min={0}
              max={90}
              unit="°"
              color="amber"
              onChange={(e) => setElevation(Number(e.target.value))}
            />

            <div className="space-y-2">
              <div className={cn(
                "p-3 rounded-xl text-sm border-2",
                isPolarized
                  ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700"
                  : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              )}>
                <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
                  {isPolarized ? <CheckCircle size={16} className="text-emerald-500" aria-hidden="true" /> : <AlertTriangle size={16} className="text-amber-500" aria-hidden="true" />}
                  <span>{isPolarized ? "النظارة المستقطبة مفعّلة" : "النظارة المستقطبة غير مفعّلة"}</span>
                </div>
              </div>

              <div className={cn(
                "p-3 rounded-xl text-sm border-2",
                effectiveGlare >= HIGH_GLARE
                  ? "bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700"
                  : "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700"
              )}>
                <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
                  <Sun size={16} className={effectiveGlare >= HIGH_GLARE ? "text-amber-500" : "text-blue-500"} aria-hidden="true" />
                  <span>شدة الوهج {isPolarized ? "الفعّال" : ""}: {glareIcon} {glareLevel}</span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  درجة استقطاب الضوء المنعكس ≈ {Math.round(polarizationDegree * 100)}% (ذروتها قرب ارتفاع ~37°)
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Alert type={effectiveGlare < HIGH_GLARE ? "success" : "warning"} title={`${effectiveGlare < HIGH_GLARE ? "✅" : "⚠️"} ${visibility}`}>
            {isPolarized
              ? "النظارة المستقطبة تحجب المكوّن الأفقي المستقطب من الضوء المنعكس فتقصّر الوهج الفعّال. الأثر يعتمد على زاوية الشمس وحالة السطح."
              : "بدون النظارة المستقطبة، الوهج المنعكس على سطح الماء يحجب رؤيتك لما تحت السطح. ارتدها لتحسين الرؤية."}
          </Alert>
          <Alert type="info" title="💡 متى يكون الوهج أقوى؟">
            شدة الوهج المنعكس تزداد كلما انخفضت الشمس عن الأفق (صباحاً متأخراً وقبل الغروب) لأن الانعكاس يقترب من زاوية الحكّ. أما <strong>درجة الاستقطاب</strong> فتبلغ ذروتها قرب زاوية بروستر للماء (≈53° عن العمود، أي ارتفاع ≈37°)؛ عندها تحجب النظارة النسبة الأكبر من الضوء المنعكس المستقطب. عند منتصف النهار تكون الشمس عالية والوهج في أدنى مستوياته أصلاً، لذلك تكون فائدة النظارة أقل ما تكون ظهراً. عند الصيد وشمس منخفضة أمامك، استدر لتجعل الشمس خلفك أو إلى جانبك إن أمكن لتقليل الوهج المباشر.
          </Alert>
        </div>
      </div>
    </div>
  );
};
