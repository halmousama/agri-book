import { useState } from "react";
import { Gauge, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

// عتبات متوافقة مع الفصل 07:
// 0-10 مشبع/غدق، 10-30 قريب من السعة الحقلية، 30-60 بداية إجهاد،
// 60-80 إجهاد واضح، >80 إجهاد شديد جداً وخارج نطاق الجهاز العملي (~80-85 kPa).
const WET_LIMIT = 10;
const COMFORT_LIMIT = 30;
const CLEAR_STRESS_LIMIT = 60;
const SEVERE_LIMIT = 80;
const GAUGE_MAX = 85;
const DEFAULT_MOISTURE = 85;

export const TensiometerSim = () => {
  const [soilMoisture, setSoilMoisture] = useState(DEFAULT_MOISTURE);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // === فيزياء الشد (تقريبية وتعتمد على نسيج التربة) ===
  // التربة الجافة = شد عالي؛ التربة الرطبة = شد منخفض
  const rawTensionKpa = Math.round((100 - soilMoisture) * 1.5);
  const tensionKpa = Math.max(0, Math.min(GAUGE_MAX, rawTensionKpa));
  const beyondRange = rawTensionKpa > GAUGE_MAX;

  const isWet = tensionKpa < WET_LIMIT;
  const isComfort = tensionKpa >= WET_LIMIT && tensionKpa < COMFORT_LIMIT;
  const isStress = tensionKpa >= COMFORT_LIMIT && tensionKpa < CLEAR_STRESS_LIMIT;
  const isClearStress = tensionKpa >= CLEAR_STRESS_LIMIT && tensionKpa <= SEVERE_LIMIT;
  const isSevere = tensionKpa > SEVERE_LIMIT;

  // موضع الحبل في لعبة الشد (تقريبي ضمن 10-90)
  const ropePosition = Math.max(10, Math.min(90, 50 + (tensionKpa - 45) * 0.5));

  const cardTone = isSevere
    ? "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
    : isClearStress
      ? "bg-orange-50 border-orange-200 dark:bg-orange-950/40 dark:border-orange-800/60"
      : isStress
        ? "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800/60"
        : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60";
  const valueTone = isSevere
    ? "text-red-700 dark:text-red-300"
    : isClearStress
      ? "text-orange-700 dark:text-orange-300"
      : isStress
        ? "text-amber-700 dark:text-amber-300"
        : "text-emerald-700 dark:text-emerald-300";
  const pillTone = isSevere
    ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/40 dark:border-red-700/60 dark:text-red-300"
    : isClearStress
      ? "bg-orange-50 border-orange-300 text-orange-700 dark:bg-orange-900/40 dark:border-orange-700/60 dark:text-orange-300"
      : isStress
        ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/40 dark:border-amber-700/60 dark:text-amber-300"
        : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/40 dark:border-emerald-700/60 dark:text-emerald-300";
  const markerColor = isSevere
    ? "#ef4444"
    : isClearStress
      ? "#f97316"
      : isStress
        ? "#f59e0b"
        : "#22c55e";

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-stone-200 dark:border-stone-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-200/10 dark:bg-amber-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-stone-200/10 dark:bg-stone-500/5 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        {/* ===== الهيدر ===== */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-stone-500 rounded-2xl shadow-lg shadow-amber-200/50">
              <Gauge className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">ميزان شد التربة — Tensiometer</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">لعبة شد الحبل بين التربة والجذر</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-4 py-1.5 rounded-xl font-mono font-black text-lg border-2",
              pillTone
            )}
            animate={isSevere ? { scale: [1, 1.03, 1] } : {}}
            transition={isSevere ? { duration: 1.5, repeat: Infinity } : undefined}
          >
            {tensionKpa} kPa
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative">
            <svg
              viewBox="0 0 200 280"
              className="w-full h-full"
              role="img"
              aria-label={`رسم توضيحي لتينسيومتر يقرأ شد تربة ${tensionKpa} كيلوباسكال بين شد التربة والجذر`}
            >
              <title>ميزان شد التربة: كلما جفّت التربة زاد الشد</title>
              <defs>
                <radialGradient id="soilBg" cx="50%" cy="70%" r="60%">
                  <stop offset="0%" stopColor="#fef3c7" />
                  <stop offset="100%" stopColor="#fbbf24" opacity="0.3" />
                </radialGradient>
                <filter id="gaugeGlow">
                  <feGaussianBlur stdDeviation="1.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="200" height="280" fill="url(#soilBg)" rx="8" />

              {/* خلفية التربة */}
              <rect x="0" y="140" width="200" height="140" fill="#78350f" opacity="0.25" />

              {/* === حبيبة التربة (يسار) === */}
              <g transform="translate(40, 140)">
                <circle cx="0" cy="0" r="25" fill="#78350f" stroke="#451a03" strokeWidth="2" />
                <text x="0" y="5" textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">تربة</text>
              </g>

              {/* === الجذر (يمين) === */}
              <g transform="translate(160, 140)">
                <path d="M0,0 Q-10,-20 -5,-35" stroke="#d97706" strokeWidth="6" fill="none" strokeLinecap="round" />
                <circle cx="0" cy="0" r="18" fill="#d97706" stroke="#92400e" strokeWidth="2" />
                <text x="0" y="5" textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">جذر</text>
              </g>

              {/* === حبل الشد (Tug of War) === */}
              <path
                d={`M65,135 Q${ropePosition + 15},${140 - tensionKpa * 0.15} ${155},135`}
                stroke="#475569"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />

              {/* نقطة المنتصف (العلم) */}
              <circle
                cx={ropePosition + 65}
                cy={140 - tensionKpa * 0.1}
                r="5"
                fill={markerColor}
                filter="url(#gaugeGlow)"
              />

              {/* جزيئات الماء (تختفي في الجفاف) */}
              {!beyondRange &&
                Array.from({ length: isStress || isClearStress || isSevere ? 2 : 5 }).map((_, i) => (
                  <motion.circle
                    key={`water-${i}`}
                    cx={90 + i * 8}
                    cy={170 + Math.sin(i) * 5}
                    r="3"
                    fill="#3b82f6"
                    opacity="0.5"
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}

              {/* مؤشر المقياس (Dial) */}
              <g transform="translate(100, 240)">
                <circle cx="0" cy="0" r="30" fill="none" stroke="#cbd5e1" strokeWidth="4" />
                <path d="M-25,0 A25,25 0 0,1 25,0" fill="none" stroke="#22c55e" strokeWidth="4" />
                <path d="M25,0 A25,25 0 0,1 12,22" fill="none" stroke="#f59e0b" strokeWidth="4" />
                <path d="M12,22 A25,25 0 0,1 -12,22" fill="none" stroke="#ef4444" strokeWidth="4" />
                <line
                  x1="0" y1="0"
                  x2={Math.sin((tensionKpa / GAUGE_MAX) * Math.PI) * 22}
                  y2={-Math.cos((tensionKpa / GAUGE_MAX) * Math.PI) * 22}
                  stroke="#1e293b"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="0" cy="0" r="4" fill="#1e293b" />
              </g>

              {/* تسميات */}
              <text x="20" y="230" fontSize="9" fill={isDark ? "#86efac" : "#15803d"} fontWeight="bold">مبلل</text>
              <text x="170" y="230" fontSize="9" fill={isDark ? "#fca5a5" : "#b91c1c"} fontWeight="bold">جاف</text>
            </svg>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="رطوبة التربة"
              value={soilMoisture}
              min={5}
              max={100}
              unit="%"
              color={isSevere || isClearStress ? "rose" : isStress ? "amber" : "emerald"}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSoilMoisture(Number.isFinite(v) ? Math.min(100, Math.max(5, v)) : DEFAULT_MOISTURE);
              }}
            />

            <div className="flex justify-between gap-2 text-[10px] text-slate-600 dark:text-slate-400 font-medium -mt-2">
              <span className="text-blue-700 dark:text-blue-300">مشبع (0-10)</span>
              <span className="text-emerald-700 dark:text-emerald-300">سعة حقلية (10-30)</span>
              <span className="text-amber-700 dark:text-amber-300">بداية إجهاد (30-60)</span>
              <span className="text-red-700 dark:text-red-300">إجهاد شديد (&gt;80)</span>
            </div>
            <div className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              العلاقة تقريبية وتعتمد على نسيج التربة؛ الجهاز يقيس الشد الماتريكسي فقط (± حتى ~85 kPa).
              نقطة الذبول الدائم ≈ 1500 kPa ولا هي هنا.
            </div>

            <button
              onClick={() => setSoilMoisture(DEFAULT_MOISTURE)}
              className="w-full py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} /> إعادة الضبط
            </button>

            {/* قراءة Tensiometer */}
            <div className={cn("p-5 rounded-2xl border", cardTone)}>
              <div className="flex items-center justify-between mb-2 gap-2">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">قراءة شدّ التربة (Tensiometer)</span>
                <span className={cn("font-mono font-black text-3xl", valueTone)}>
                  {tensionKpa}
                </span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold">وحدة القياس:</span> kPa (كيلو باسكال) = cBar، وتعرض هنا كمقدار الشدّ الموجب
              </div>
              {beyondRange && (
                <div className="mt-2 text-[11px] text-red-700 dark:text-red-300 font-bold">
                  القراءة المقدرة خارج نطاق الجهاز (~{rawTensionKpa} kPa)؛ التينسيومتر يتجوف عادة فوق 80-85 kPa ولا يصل إلى نقطة الذبول الدائم.
                </div>
              )}
            </div>

            {/* لعبة الشد */}
            <div className="bg-white/80 dark:bg-slate-800/70 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Gauge size={18} className="text-slate-600 dark:text-slate-400" />
                <span className="font-bold text-sm text-slate-700 dark:text-slate-200">لعبة شد الحبل:</span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full relative overflow-hidden">
                <motion.div
                  className="absolute top-0 h-full rounded-full"
                  animate={{
                    left: `${ropePosition}%`,
                    width: "8px",
                    backgroundColor: markerColor,
                  }}
                  transition={{ type: "spring", stiffness: 60 }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-400 mt-1">
                <span>التربة (تسحب)</span>
                <span>الجذر (يسحب)</span>
              </div>
            </div>

            {/* التشخيص */}
            <motion.div
              key={`tension-${tensionKpa}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isSevere ? (
                <Alert type="danger" title={`🚨 شد ${tensionKpa} kPa — إجهاد شديد جداً`}>
                  {beyondRange
                    ? `القراءة المقدرة (~${rawTensionKpa} kPa) تتجاوز نطاق التينسيومتر العملي (~80-85 kPa) وتدل على جفاف شديد. `
                    : `القراءة ${tensionKpa} kPa تتجاوز 80 kPa. `}
                  اروِ الآن وأعد الملء إلى السعة الحقلية؛ الجذور تبذل جهداً كبيراً جداً.
                  هذه ليست نقطة الذبول الدائم (تقارب 1500 kPa)؛ التينسيومتر أداة نطاق رطب-متوسط لا أداة قياس ذبول دائم.
                </Alert>
              ) : isClearStress ? (
                <Alert type="warning" title={`⚠ شد ${tensionKpa} kPa — إجهاد مائي واضح`}>
                  التوتر {tensionKpa} kPa (نطاق 60-80). الجذور تبذل جهداً كبيراً والماء يزداد صعوبة؛
                  اروِ الآن ولا تنتظر ظهور الذبول.
                </Alert>
              ) : isStress ? (
                <Alert type="warning" title={`⚠ شد ${tensionKpa} kPa — بداية إجهاد، خطط للري`}>
                  التوتر {tensionKpa} kPa (نطاق 30-60). بدأ الماء يصبح أقل يسراً للجذور؛ ابدأ الري خصوصاً في التربة الرملية أو المحاصيل الحساسة.
                </Alert>
              ) : isWet ? (
                <Alert type="info" title={`💧 شد ${tensionKpa} kPa — رطوبة عالية/غدق`}>
                  التربة قريبة من التشبع؛ الماء متاح بسهولة. لا حاجة للري الآن، وراقب الصرف واحتمال اختناق الجذور.
                </Alert>
              ) : isComfort ? (
                <Alert type="success" title={`✅ شد ${tensionKpa} kPa — رطوبة ميسّرة`}>
                  جهد مناسب ({tensionKpa} kPa، ضمن 10-30). الماء متاح للجذور بسهولة في معظم الترب؛ راقب القراءة دورياً
                  ولا تعتمد على جهاز واحد في كل الحقل.
                </Alert>
              ) : null}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
