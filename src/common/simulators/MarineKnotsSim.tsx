import { useState } from "react";
import { Anchor } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

// خطوات عقدة الكلينش المحسّنة (Improved Clinch Knot) — وليست عقدة بالومار
const steps = [
  { title: "مرر الخيط من العين", desc: "أدخل الخيط الرئيسي في عين الصنارة أو المشبك الدوار. اترك 10 سم من الطرف الحر.", tip: "بلل طرف الخيط لتسهيل المرور." },
  { title: "لف الخيط حول نفسه", desc: "لف الطرف الحر حول الخيط الرئيسي 5-6 لفات باتجاه عقارب الساعة. اللفات المنتظمة توزع القوى بالتساوي.", tip: "حافظ على اللفات متجاورة ومتساوية." },
  { title: "أعد الخيط من الفتحة الأولى", desc: "مرر الطرف الحر من الفراغ الأول فوق عين الصنارة (من الأمام بين الخيط الرئيسي والعين).", tip: "لا تترك مسافة كبيرة بين العين واللفات." },
  { title: "أعد الخيط من الحلقة الكبيرة", desc: "مرر الطرف الحر مرة أخرى من الحلقة الكبيرة التي كوّنتها اللفات (عكس الاتجاه).", tip: "هذه الخطوة تثبت العقدة وتمنع انزلاقها." },
  { title: "بلل العقدة ثم اشدّها", desc: "بلل العقدة بقليل من الماء ثم اشد الخيط الرئيسي بحزم. العقدة ستتصف وتستقر. قص الطرف الزائد تاركاً 2-3 مم.", tip: "بلل العقدة قبل الشد لتجنب احتكاك الخيط." },
];

export const MarineKnotsSim = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [step, setStep] = useState(1);
  const [isComplete, setIsComplete] = useState(false);
  const [tightness, setTightness] = useState(30);

  const totalSteps = steps.length;
  const index = Math.min(step - 1, totalSteps - 1);
  const currentStep = steps[index];

  const strength =
    tightness >= 80 ? "excellent" : tightness >= 50 ? "acceptable" : "loose";
  const isReady = isComplete && strength === "excellent";
  const isLoose = tightness < 50;

  const goNext = () => {
    if (isComplete) return;
    if (step >= totalSteps) {
      setIsComplete(true);
      return;
    }
    setStep((s) => Math.min(totalSteps, s + 1));
  };

  const goPrev = () => {
    if (isComplete) {
      setIsComplete(false);
      return;
    }
    setStep((s) => Math.max(1, s - 1));
  };

  const knotBgInner = isDark ? "#1e293b" : "#f0f9ff";
  const knotBgOuter = isDark ? "#0f172a" : "#e0f2fe";
  const ropeStroke = isDark ? "#cbd5e1" : "#64748b";
  const ropeDash = isDark ? "#94a3b8" : "#94a3b8";
  const accentBlue = isDark ? "#60a5fa" : "#3b82f6";
  const captionFill = isDark ? "#cbd5e1" : "#64748b";
  const resultExcellent = isDark ? "#34d399" : "#10b981";
  const resultAcceptable = isDark ? "#fbbf24" : "#d97706";
  const resultLoose = isDark ? "#fb7185" : "#e11d48";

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
              <Anchor className="text-white" size={22} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">مدرب عقد الصيد — Marine Knots</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">عقدة الكلينش المحسّنة (Improved Clinch Knot) — استخدم بالومار (Palomar) للصنارة ذات العين الواسعة</p>
            </div>
          </div>
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              isReady
                ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
                : isComplete && strength === "acceptable"
                  ? "bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300"
                  : isComplete
                    ? "bg-rose-50 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300"
                    : "bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
            )}>
            {isReady
              ? "✅ العقدة جاهزة!"
              : isComplete && strength === "acceptable"
                ? "⚠️ العقدة تحتاج شداً أكبر"
                : isComplete
                  ? "⚠️ العقدة مرتخية — غير جاهزة"
                  : `الخطوة ${step} من ${totalSteps}`}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 shrink-0 space-y-2">
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-2">
              <svg
                viewBox="0 0 240 200"
                className="w-full h-full"
                role="img"
                aria-label={`رسم خطوات عقدة الكلينش المحسّنة: ${isComplete ? "العقدة مكتملة" : `الخطوة ${step} ${currentStep.title}`}، قوة الشد ${tightness}%`}
              >
                <title>رسم توضيحي لعقدة الكلينش المحسّنة خطوة بخطوة</title>
                <defs>
                  <radialGradient id="knotBg" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={knotBgInner} />
                    <stop offset="100%" stopColor={knotBgOuter} />
                  </radialGradient>
                  <filter id="knotShadow">
                    <feDropShadow dx="1" dy="1" stdDeviation="1" floodColor={accentBlue} floodOpacity="0.2" />
                  </filter>
                </defs>

                <rect width="240" height="200" fill="url(#knotBg)" rx="8" />

                <AnimatePresence mode="wait">
                  <motion.g
                    key={isComplete ? "complete" : step}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                  >
                    {step >= 1 && (
                      <>
                        <line x1="30" y1="40" x2="80" y2="40" stroke={ropeStroke} strokeWidth="4" strokeLinecap="round" />
                        <line x1="80" y1="40" x2="100" y2="40" stroke={ropeDash} strokeWidth="3" strokeLinecap="round" strokeDasharray="4 2" />
                        <line x1="100" y1="40" x2="210" y2="40" stroke={ropeStroke} strokeWidth="4" strokeLinecap="round" />
                        <circle cx="100" cy="40" r="6" fill={accentBlue} opacity="0.3" />
                        {step >= 2 && Array.from({ length: 5 }).map((_, i) => (
                          <motion.path
                            key={i}
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.4, delay: i * 0.1 }}
                            d={`M${110 + i * 15},40 Q${115 + i * 15},${35 - i * 2} ${120 + i * 15},40`}
                            fill="none"
                            stroke={accentBlue}
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        ))}
                        {step >= 3 && (
                          <path d="M100,40 Q90,55 85,70" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 2" />
                        )}
                        {step >= 4 && (
                          <path d="M100,40 Q115,55 120,70" fill="none" stroke={isDark ? "#34d399" : "#10b981"} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 2" />
                        )}
                        {step >= 5 && (
                          <g className="animate-pulse">
                            <circle cx="120" cy="42" r="8" fill={isDark ? "#34d399" : "#10b981"} opacity={0.2} />
                            <circle cx="120" cy="42" r="4" fill={isDark ? "#34d399" : "#10b981"} opacity={0.4} />
                          </g>
                        )}
                      </>
                    )}

                    {isComplete && (
                      <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}>
                        <text x="120" y="110" textAnchor="middle" fontSize="24">{isReady ? "✅" : "⚠️"}</text>
                        <text
                          x="120"
                          y="130"
                          textAnchor="middle"
                          fontSize="8"
                          fill={isReady ? resultExcellent : strength === "acceptable" ? resultAcceptable : resultLoose}
                          fontWeight="bold"
                        >
                          {strength === "excellent"
                            ? "عقدة مكتملة — قوة ربط ممتازة"
                            : strength === "acceptable"
                              ? "عقدة مكتملة — شدّ مقبول (اشدد أكثر)"
                              : "العقدة مرتخية — غير جاهزة"}
                        </text>
                      </motion.g>
                    )}

                    <text x="120" y="180" textAnchor="middle" fontSize="7" fill={captionFill}>مؤشر توضيحي للشد: {tightness}%</text>
                  </motion.g>
                </AnimatePresence>
              </svg>
            </div>

            <div className={cn(
              "p-3 rounded-xl text-center font-bold text-sm border-2",
              isReady
                ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
                : isComplete && strength === "acceptable"
                  ? "bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300"
                  : isComplete
                    ? "bg-rose-50 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300"
                    : "bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
            )}>
              {isReady
                ? "🎣 عقدة جاهزة! قص الطرف الزائد."
                : isComplete && strength === "acceptable"
                  ? "⚠️ عقدة مقبولة — اشدد أكثر لتثبيتها."
                  : isComplete
                    ? "⚠️ عقدة مرتخية — غير جاهزة للاستخدام."
                    : steps[index].title}
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-right">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{currentStep.desc}</p>
            </div>

            <Slider
              label="قوة الشد (Tightness)"
              aria-label="قوة شد العقدة"
              value={tightness}
              min={0}
              max={100}
              unit="%"
              color="blue"
              onChange={(e) => setTightness(Number(e.target.value))}
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={step <= 1 && !isComplete}
                className={cn(
                  "flex-1 p-3 rounded-xl font-bold text-sm border-2 transition-all",
                  step <= 1 && !isComplete
                    ? "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 cursor-not-allowed"
                    : "bg-white text-slate-700 border-blue-200 hover:bg-blue-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-700"
                )}
              >
                ← الخطوة السابقة
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={isComplete}
                className={cn(
                  "flex-1 p-3 rounded-xl font-bold text-sm border-2 transition-all",
                  isComplete
                    ? "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 cursor-not-allowed"
                    : "bg-blue-700 text-white border-blue-700 hover:bg-blue-700"
                )}
              >
                {isComplete ? "✅ اكتملت" : "الخطوة التالية →"}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Alert type="info" title={`💡 نصيحة: ${currentStep.tip}`}>
            {!isComplete && step < totalSteps ? "اتبع الخطوات بالترتيب. بلل العقدة قبل الشد النهائي." : "بعد أن تجف العقدة اختبرها بشدّ حازم. قص الطرف الزائد بدقة."}
          </Alert>
          {isLoose && (
            <Alert type="warning" title={isComplete ? "⚠️ العقدة مرتخية — غير جاهزة" : "⚠️ الشد ضعيف"}>
              {isComplete
                ? "أكملت الخطوات لكن قوة الشد أقل من 50%، لذا العقدة مرتخية وغير جاهزة للاستخدام. بلل العقدة ثم اشد الخيط بقوة حتى تصل إلى 80% على الأقل."
                : "قوة الربط منخفضة. اشد الخيط بقوة أكبر لتثبيت العقدة. العقدة المرتخية تنفك تحت ضغط السمكة."}
            </Alert>
          )}
          {isComplete && tightness >= 50 && tightness < 80 && (
            <Alert type="warning" title="⚠️ الشد مقبول لكنه غير مثالي">
              قوة الشد {tightness}% — العقدة مقبولة مبدئياً لكن يُنصح بشدّها أكثر حتى تصل إلى 80% على الأقل لتثبيت أفضل. بلل العقدة أولاً ثم اشد الخيط الرئيسي بحزم.
            </Alert>
          )}
          {tightness >= 80 && isComplete && (
            <Alert type="success" title="✅ عقدة مثالية!">
              العقدة محكمة ومثبتة بشكل ممتاز. قص الطرف الزائد وأنت جاهز للرمي!
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
};
