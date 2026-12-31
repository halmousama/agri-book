import { useState } from "react";
import {
  Droplets,
  Wind,
  Gauge,
  RotateCcw,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

export const HydroponicNFT = () => {
  const [waterTemp, setWaterTemp] = useState(22);
  const [ecLevel, setEcLevel] = useState(1.8);
  const [flowRate, setFlowRate] = useState(50);
  const [crop, setCrop] = useState<"leafy" | "tomato">("leafy");

  // الفيزياء: ذوبانية O₂ في الماء العذب حسب Benson–Krause (1980):
  // DO_sat = exp(7.7117 − 1.31403 × ln(T + 45.93)) mg/L
  // تعطي ~9.1 عند 20°C و~7.0 عند 35°C (تطابق قيم الفصل). تنخفض قليلاً بالملوحة،
  // ويتحكم الجريان/التهوية في الاقتراب من التشبع.
  const doSat = Math.max(
    4.5,
    Math.exp(7.7117 - 1.31403 * Math.log(waterTemp + 45.93))
  );
  const salinityFactor = 1 - Math.min(0.12, ecLevel * 0.01);
  const flowFactor = 0.5 + flowRate / 200; // 0.55 عند 10% إلى 1.0 عند 100%
  const dissolvedOxygen = Math.max(
    1.5,
    doSat * salinityFactor * flowFactor
  );

  const ecRange = crop === "leafy" ? { min: 1.5, max: 2.5 } : { min: 2.5, max: 4.0 };
  const isEcLow = ecLevel < ecRange.min;
  const isEcHigh = ecLevel > ecRange.max;
  const isEcOptimal = !isEcLow && !isEcHigh;
  const isHeatStress = waterTemp > 26;
  const isRootSuffocating = dissolvedOxygen < 4;

  const rootColor = isRootSuffocating ? "#3f2a1a" : "#d97706";
  const rootOpacity = isRootSuffocating ? 0.9 : 0.7;

  const getStatus = () => {
    if (isHeatStress)
      return {
        label: "🔴 إجهاد حراري!",
        color: "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700/60",
      };
    if (isRootSuffocating)
      return {
        label: "🟡 اختناق جذور",
        color: "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700/60",
      };
    if (!isEcOptimal)
      return {
        label: "🟠 EC غير مثالي",
        color: "bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-700/60",
      };
    return {
      label: "✅ تشغيل مثالي",
      color: "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700/60",
    };
  };
  const status = getStatus();

  const reset = () => {
    setWaterTemp(22);
    setEcLevel(1.8);
    setFlowRate(50);
    setCrop("leafy");
  };

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-cyan-200 dark:border-cyan-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-200/10 dark:bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-sky-200/10 dark:bg-sky-500/5 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-cyan-400 to-sky-500 rounded-2xl shadow-lg shadow-cyan-200/50">
              <Droplets className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                نظام NFT — التوازن بين EC و DO
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                الأكسجين الذائب مقابل التركيز الغذائي في الزراعة المائية
              </p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              status.color
            )}
          >
            {status.label}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative">
            <svg
              viewBox="0 0 260 320"
              className="w-full h-full"
              role="img"
              aria-label={`رسم توضيحي لنظام NFT المائي: درجة الماء ${waterTemp}، EC ${ecLevel}، أكسجين ذائب ${dissolvedOxygen.toFixed(1)} ملغ/لتر`}
            >
              <title>نظام الزراعة المائية NFT والجذور والنباتات ومؤشرات DO وEC</title>
              <defs>
                <linearGradient id="nftBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
                <linearGradient id="pipeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
                <linearGradient id="waterFlow" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.4" />
                </linearGradient>
                <filter id="nftGlow">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="260" height="320" fill="url(#nftBg)" rx="12" />

              {/* خلفية شبكية */}
              <g opacity="0.03">
                {Array.from({ length: 20 }).map((_, i) => (
                  <line
                    key={`gv-${i}`}
                    x1={i * 13}
                    y1="0" x2={i * 13} y2="320"
                    stroke="white" strokeWidth="1"
                  />
                ))}
                {Array.from({ length: 25 }).map((_, i) => (
                  <line
                    key={`gh-${i}`}
                    x1="0" y1={i * 13}
                    x2="260" y2={i * 13}
                    stroke="white" strokeWidth="1"
                  />
                ))}
              </g>

              {/* أنبوب PVC الرئيسي */}
              <g transform="translate(0, 100)">
                <path
                  d="M-5,0 Q50,0 100,0 Q150,0 200,0 Q250,0 265,0"
                  stroke="#64748b"
                  strokeWidth="32"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M-5,0 Q50,0 100,0 Q150,0 200,0 Q250,0 265,0"
                  stroke="#475569"
                  strokeWidth="28"
                  fill="none"
                  strokeLinecap="round"
                />

                {/* الماء المتدفق */}
                <path
                  d="M-10,0 Q50,0 100,0 Q150,0 200,0 Q250,0 270,0"
                  stroke="url(#waterFlow)"
                  strokeWidth="10"
                  opacity="0.7"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray="16 10"
                />
              </g>

              {/* الجذور المعلقة */}
              {Array.from({ length: 6 }).map((_, i) => (
                <g key={`root-${i}`}>
                  <path
                    d={isRootSuffocating
                      ? `M${30 + i * 38},115 Q${35 + i * 38},145 ${30 + i * 38},155`
                      : `M${30 + i * 38},115 Q${38 + i * 38},170 ${30 + i * 38},195`}
                    stroke={rootColor}
                    strokeWidth="3.5"
                    fill="none"
                    opacity={rootOpacity}
                  />
                  {/* شعيرات جذرية */}
                  <path
                    d={`M${32 + i * 38},140 L${42 + i * 38},155 M${32 + i * 38},160 L${24 + i * 38},175`}
                    stroke={rootColor}
                    strokeWidth="1.5"
                    fill="none"
                    opacity={rootOpacity * (isRootSuffocating ? 0.25 : 0.5)}
                  />
                </g>
              ))}

              {/* النباتات فوق الأنبوب */}
              {Array.from({ length: 6 }).map((_, i) => (
                <g key={`plant-${i}`} transform={`translate(${30 + i * 38}, 85)`}>
                  {/* ساق */}
                  <rect x="-2" y="-28" width="4" height="28" fill="#16a34a" rx="1.5" />
                  {/* أوراق */}
                  <path
                    d={
                      isHeatStress
                        ? "M0,-28 Q-8,-38 -12,-28"
                        : "M0,-28 Q-14,-45 -20,-28"
                    }
                    fill={isHeatStress ? "#fde047" : "#22c55e"}
                    transform={isHeatStress ? "scale(0.55)" : "scale(1)"}
                  />
                  <path
                    d={
                      isHeatStress
                        ? "M0,-24 Q8,-34 12,-24"
                        : "M0,-24 Q14,-41 20,-24"
                    }
                    fill={isHeatStress ? "#fde047" : "#16a34a"}
                    transform={isHeatStress ? "scale(0.55)" : "scale(1)"}
                  />
                </g>
              ))}

              {/* علامة اختناق الجذور */}
              {isRootSuffocating && (
                <text
                  x="130" y="240" textAnchor="middle" fontSize="10"
                  fill="#f59e0b" fontWeight="bold" opacity="0.9"
                >
                  🫁 الجذور تختنق!
                </text>
              )}

              {/* فقاعات أكسجين */}
              {!isHeatStress &&
                Array.from({ length: 5 }).map((_, i) => (
                  <circle
                    key={`bub-${i}`}
                    cx={45 + i * 35}
                    cy={i % 2 === 0 ? 108 : 102}
                    r="2"
                    fill="white"
                    opacity="0.45"
                  />
                ))}

              {/* مؤشرات حية */}
              <g transform="translate(10, 250)">
                <rect
                  x="0" y="0" width="240" height="55" rx="8"
                  fill="white" opacity="0.85" stroke="#e2e8f0" strokeWidth="1"
                />

                <text x="10" y="14" fontSize="8" fill="#334155" fontWeight="bold">DO</text>
                <rect x="10" y="18" width="70" height="5" rx="2.5" fill="#e2e8f0" />
                <rect
                  x="10" y="18" width={Math.min(70, (dissolvedOxygen / 8.5) * 70)} height="5" rx="2.5"
                  fill={dissolvedOxygen > 6 ? "#22c55e" : dissolvedOxygen > 4 ? "#f59e0b" : "#ef4444"}
                />
                <text x="85" y="22" fontSize="8" fontFamily="monospace" fill="#1e293b" fontWeight="bold">
                  {dissolvedOxygen.toFixed(1)}
                </text>

                <text x="120" y="14" fontSize="8" fill="#334155" fontWeight="bold">EC</text>
                <rect x="120" y="18" width="70" height="5" rx="2.5" fill="#e2e8f0" />
                <rect
                  x="120" y="18" width={Math.min(70, Math.max(0, (ecLevel / 4) * 70))} height="5" rx="2.5"
                  fill={isEcOptimal ? "#22c55e" : "#ef4444"}
                />
                <text x="195" y="22" fontSize="8" fontFamily="monospace" fill="#1e293b" fontWeight="bold">
                  {ecLevel.toFixed(1)}
                </text>

                <text x="10" y="42" fontSize="8" fill="#334155">درجة حرارة الماء</text>
                <rect x="10" y="46" width="100" height="5" rx="2.5" fill="#e2e8f0" />
                <rect
                  x="10" y="46" width={Math.min(100, Math.max(0, ((waterTemp - 15) / 20) * 100))} height="5" rx="2.5"
                  fill={!isHeatStress ? "#22c55e" : "#ef4444"}
                />
                <text x="115" y="51" fontSize="8" fontFamily="monospace" fill="#1e293b" fontWeight="bold">
                  {waterTemp}°C
                </text>

                <text x="160" y="42" fontSize="8" fill="#334155">جريان</text>
                <text x="220" y="51" fontSize="8" fontFamily="monospace" fill="#1e293b" fontWeight="bold">
                  {flowRate}%
                </text>
              </g>

              {/* {} تأثير التحذير */}
              {isHeatStress && (
                <rect
                  x="0" y="0" width="260" height="320" rx="12"
                  fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.25"
                />
              )}
            </svg>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="درجة حرارة الماء"
              value={waterTemp}
              min={15}
              max={35}
              step={0.5}
              unit="°C"
              color={isHeatStress ? "rose" : "blue"}
              onChange={(e) => {
                const v = Number(e.target.value);
                setWaterTemp(Number.isFinite(v) ? Math.min(35, Math.max(15, v)) : 22);
              }}
            />
            <Slider
              label="التركيز الغذائي (EC)"
              value={ecLevel}
              min={0}
              max={4}
              step={0.1}
              unit="mS/cm"
              color={!isEcOptimal ? "rose" : "purple"}
              onChange={(e) => {
                const v = Number(e.target.value);
                setEcLevel(Number.isFinite(v) ? Math.min(4, Math.max(0, v)) : 1.8);
              }}
            />

            <div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">المحصول (نطاق EC)</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setCrop("leafy")}
                  className={cn(
                    "py-1.5 rounded-lg text-[10px] font-bold transition-all",
                    crop === "leafy"
                      ? "bg-emerald-700 text-white shadow"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  )}
                >
                  خس/ورقيات (1.5-2.5)
                </button>
                <button
                  onClick={() => setCrop("tomato")}
                  className={cn(
                    "py-1.5 rounded-lg text-[10px] font-bold transition-all",
                    crop === "tomato"
                      ? "bg-emerald-700 text-white shadow"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  )}
                >
                  طماطم (2.5-4.0)
                </button>
              </div>
            </div>
            <Slider
              label="سرعة الجريان"
              value={flowRate}
              min={10}
              max={100}
              unit="%"
              color="blue"
              onChange={(e) => {
                const v = Number(e.target.value);
                setFlowRate(Number.isFinite(v) ? Math.min(100, Math.max(10, v)) : 50);
              }}
            />

            <button
              onClick={reset}
              className="w-full py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} /> إعادة الضبط
            </button>

            {/* عدادات */}
            <div className="grid grid-cols-2 gap-2">
              <div
                className={cn(
                  "rounded-xl p-4 border",
                  isHeatStress || isRootSuffocating
                    ? "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
                    : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60"
                )}
              >
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Wind size={12} className="text-blue-600 dark:text-blue-400" /> الأكسجين الذائب
                </div>
                <div
                  className={cn(
                    "text-2xl font-black font-mono",
                    isHeatStress || isRootSuffocating
                      ? "text-red-700 dark:text-red-300"
                      : "text-emerald-700 dark:text-emerald-300"
                  )}
                >
                  {dissolvedOxygen.toFixed(1)}
                  <span className="text-xs mr-1">mg/L</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
                  <motion.div
                    className={cn(
                      "h-full rounded-full",
                      dissolvedOxygen > 6
                        ? "bg-emerald-500"
                        : dissolvedOxygen > 4
                          ? "bg-amber-500"
                          : "bg-red-500"
                    )}
                    animate={{ width: `${Math.min(100, (dissolvedOxygen / 8.5) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 60 }}
                  />
                </div>
              </div>
              <div
                className={cn(
                  "rounded-xl p-4 border",
                  !isEcOptimal
                    ? "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
                    : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60"
                )}
              >
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Gauge size={12} className="text-purple-600 dark:text-purple-400" /> حالة EC
                </div>
                <div
                  className={cn(
                    "text-2xl font-black font-mono",
                    isEcLow
                      ? "text-amber-700 dark:text-amber-300"
                      : isEcHigh
                        ? "text-red-700 dark:text-red-300"
                        : "text-emerald-700 dark:text-emerald-300"
                  )}
                >
                  {isEcLow ? "⚠ نقص" : isEcHigh ? "⚠ سمية" : "✅ مثالي"}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                  (النطاق: {ecRange.min}-{ecRange.max} mS/cm لـ{crop === "leafy" ? "الخس/الورقيات" : "الطماطم"})
                </div>
              </div>
            </div>

            {/* التشخيص */}
            <motion.div
              key={`nft-${waterTemp.toFixed(1)}-${ecLevel.toFixed(1)}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isHeatStress ? (
                <Alert type="danger" title="🔥 إجهاد حراري — هامش الأكسجين ينخفض!">
                  عند {waterTemp}°C، سعة تشبع الماء ≈ {doSat.toFixed(1)} mg/L (عند 20°C ≈ 9.1، وعند 35°C ≈ 7.0).
                  الأكسجين الذائب الفعلي الآن {dissolvedOxygen.toFixed(1)} mg/L
                  {flowRate < 30 ? " بسبب الجريان/التهوية المنخفضة" : ""}
                  (الحد الأدنى 4 mg/L). فوق 26°C يرتفع تنفس الجذور ويقل هامش الأمان، وقد تختنق الجذور
                  وتصبح بنية/سوداء وطرية/متعفنة. برّد المحلول أو زد التهوية والجريان.
                </Alert>
              ) : isRootSuffocating ? (
                <Alert type="warning" title="🫁 الجذور تختنق — DO خطير!">
                  الأكسجين الذائب {dissolvedOxygen.toFixed(1)} mg/L — تحت عتبة البقاء (4 mg/L).
                  الجذور تصبح بنية/سوداء وطرية وتفقد قدرتها على امتصاص المغذيات (لا تتحول للون الأزرق).
                  برّد المحلول أو زد التهوية وسرعة الجريان فوراً.
                </Alert>
              ) : !isEcOptimal ? (
                <Alert type="warning" title="⚖️ EC خارج النطاق المثالي">
                  {isEcLow
                    ? `EC منخفض (${ecLevel.toFixed(1)} mS/cm) — المحلول خفيف؛ قد يعاني النبات نقص غذاء. ارفع EC إلى ${ecRange.min}-${ecRange.max} حسب المحصول.`
                    : `EC مرتفع (${ecLevel.toFixed(1)} mS/cm) — يرتفع الضغط الأسموزي وقد يقل امتصاص الماء. خفف المحلول بماء عذب.`}
                  الأكسجين {dissolvedOxygen.toFixed(1)} mg/L. النطاق الموصى به لـ{crop === "leafy" ? "الخضروات الورقية" : "الطماطم"}: {ecRange.min}-{ecRange.max} mS/cm.
                </Alert>
              ) : (
                <Alert type="success" title="✅ تشغيل متوازن — المؤشرات ضمن النطاق">
                  درجة حرارة {waterTemp}°C: سعة التشبع ≈ {doSat.toFixed(1)} mg/L، والذائب الفعلي {dissolvedOxygen.toFixed(1)} mg/L
                  (يتأثر بالحرارة والملوحة والجريان {flowRate}%). EC {ecLevel.toFixed(1)} mS/cm ضمن نطاق
                  {crop === "leafy" ? " الخضروات الورقية" : " الطماطم"} ({ecRange.min}-{ecRange.max}).
                  استمر في مراقبة الحرارة والتهوية.
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
