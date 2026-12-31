import { useState, useCallback, useEffect, useRef } from "react";
import { Droplets, TreePine, RefreshCw, ToggleLeft } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { FAO29, type SalinityCropKey } from "../science/constants.ts";
import {
  leachingFraction,
  relativeYieldFAO29,
  steadyStateECe,
} from "../science/models.ts";

type PlantType = SalinityCropKey;

// FAO-29 style linear yield response: Yr = 100 - slope × (ECe - threshold)
const CROPS: Record<PlantType, { label: string; short: string; note: string }> = {
  tomato: {
    label: "🍅 طماطم (متوسطة التحمل)",
    short: "طماطم",
    note: "عتبة ECe 2.5 dS/m وخسارة نحو 10% لكل dS/m فوقها؛ نصف الغلة عند ~7.5 وغير مجدية فوق ~10–12. لا تموت عند ECe 5 dS/m.",
  },
  quinoa: {
    label: "🌾 كينوا (متحملة)",
    short: "كينوا",
    note: "عتبة ECe ~8 dS/m (FAO-29)؛ تتحمل الملوحة أعلى لكن الغلة تنخفض تدريجياً حتى الصفر.",
  },
  salicornia: {
    label: "🌿 ساليكورنيا (ملحية)",
    short: "ساليكورنيا",
    note: "نبات ملحي يتحمل ملوحة تقارب ماء البحر (~50–55 dS/m)؛ العتبة المستخدمة هنا 25 dS/m تقدير تعليمي متحفظ (الفصل يذكر تحملاً نحو 40+).",
  },
};

// Applied leaching fractions: none (0%) or +15% of applied water.
const LEACHING_FRACTION_ON = 15;

export const BiosalineSim = () => {
  const [plantType, setPlantType] = useState<PlantType>("tomato");
  const [leaching, setLeaching] = useState(false);
  const [waterSalinity, setWaterSalinity] = useState(5);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const elapsedRef = useRef(0);

  const crop = { ...CROPS[plantType], ...FAO29[plantType] };
  // No drainage without leaching: steady state tends to salt accumulation (capped at 80 dS/m in the model).
  const appliedLF = leaching ? LEACHING_FRACTION_ON : 0;

  // FAO-29: LF = ECw / (5·ECe − ECw)  →  steady-state ECe = ECw·(1/LF + 1)/5
  const steadyECe = Math.min(80, steadyStateECe(waterSalinity, appliedLF / 100));
  const currentECe = Math.min(80, waterSalinity + (steadyECe - waterSalinity) * (1 - Math.exp(-timeElapsed / 4)));

  const relativeYield = relativeYieldFAO29(currentECe, plantType);
  const plantHealth = relativeYield;
  const isDead = plantHealth <= 5;

  // LF required just to keep root-zone ECe at the crop threshold.
  // Even 100% leaching cannot push ECe below ~0.4×ECw, so LF>100% is physically impossible.
  const lfFraction = leachingFraction(waterSalinity, crop.threshold);
  const canReachThreshold = !Number.isNaN(lfFraction) && lfFraction <= 1;
  const requiredLF = canReachThreshold ? lfFraction * 100 : null;
  const leachingSufficient = requiredLF !== null && leaching && appliedLF >= requiredLF;
  const minAchievableECe = 0.4 * waterSalinity;

  const needsLeaching = !leaching && currentECe > crop.threshold && timeElapsed >= 2;
  const insufficientLeaching = leaching && !leachingSufficient && timeElapsed >= 2;

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      elapsedRef.current = Math.min(15, elapsedRef.current + 1);
      setTimeElapsed(elapsedRef.current);
      if (elapsedRef.current >= 15) {
        clearInterval(interval);
        setIsRunning(false);
      }
    }, 1200);
    return () => clearInterval(interval);
  }, [isRunning]);

  const toggleRun = useCallback(() => {
    if (isRunning) return;
    if (elapsedRef.current >= 15) {
      elapsedRef.current = 0;
      setTimeElapsed(0);
    }
    setIsRunning(true);
  }, [isRunning]);

  const resetSim = useCallback(() => {
    setIsRunning(false);
    elapsedRef.current = 0;
    setTimeElapsed(0);
    setLeaching(false);
    setPlantType("tomato");
    setWaterSalinity(5);
  }, []);

  let requiredText: string;
  if (requiredLF === null) {
    requiredText = `غير ممكن (حتى غسيل 100% يترك ECe ≥ ${minAchievableECe.toFixed(1)} dS/m > العتبة ${crop.threshold} dS/m)`;
  } else {
    requiredText = `${requiredLF.toFixed(0)}%`;
    if (leachingSufficient) requiredText += " — الغسيل الحالي (15%) كافٍ.";
    else if (leaching) requiredText += " — الغسيل 15% غير كافٍ.";
    else requiredText += " — بدون غسيل (0%) غير كافٍ؛ فعّل الغسيل.";
  }

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-orange-200 dark:border-orange-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl shadow-lg shadow-orange-500/30">
              <Droplets className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">الزراعة الملحية — Biosaline Agriculture</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">منحنى FAO-29 مبسّط: EC ماء الري × معامل الغسيل → ملوحة منطقة الجذور</p>
            </div>
          </div>
          <div className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2", isDead ? "bg-rose-100 dark:bg-rose-900/40 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200" : plantHealth > 60 ? "bg-emerald-100 dark:bg-emerald-900/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200" : "bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200")}>
            {isDead ? "نبات غير قابل للاستمرار ❌" : plantHealth > 60 ? "إنتاج جيد ✅" : "تحت الإجهاد"}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center relative [--svg-bg:#f1f5f9] dark:[--svg-bg:#1e293b] [--svg-bg-alt:#fffbeb] dark:[--svg-bg-alt:#1c1917] [--svg-ink:#334155] dark:[--svg-ink:#e2e8f0] [--svg-muted:#475569] dark:[--svg-muted:#cbd5e1] [--svg-accent:#0369a1] dark:[--svg-accent:#7dd3fc]">
            <svg viewBox="0 0 200 280" className="w-full h-full" role="img" aria-label="نبات فوق مقطع تربة يوضح طبقة الملح ومستوى الماء">
              <title>الزراعة الملحية: النبات وطبقة الملح في منطقة الجذور</title>
              <rect width="200" height="280" fill="var(--svg-bg-alt)" rx="8" />

              {/* === Plant === */}
              <g transform="translate(100, 100)">
                {plantType === "tomato" ? (
                  <motion.g initial={{ scale: isDead ? 0.3 : 1 }} animate={{ scale: isDead ? 0.3 : [1, 1.01, 1] }} transition={{ duration: 2, repeat: Infinity }} style={{ transformOrigin: "0px 0px" }}>
                    <rect x="-1" y="0" width="2" height={30 + plantHealth * 0.2} fill="#78350f" />
                    <ellipse cx="0" cy={-10} rx={plantHealth > 50 ? 15 : 8} ry={plantHealth > 50 ? 10 : 5}
                      fill={isDead ? "#78716c" : plantHealth > 50 ? "#22c55e" : "#f59e0b"} opacity={0.8} />
                    {isDead && <text x="0" y="-15" textAnchor="middle" fontSize="6" fill="#dc2626">💀</text>}
                  </motion.g>
                ) : (
                  <motion.g initial={{ scale: isDead ? 0.5 : 1 }} animate={{ scale: isDead ? 0.5 : [1, 1.005, 1] }} transition={{ duration: 2, repeat: Infinity }} style={{ transformOrigin: "0px 0px" }}>
                    <rect x="-1" y="0" width="2" height="40" fill="#78350f" />
                    <ellipse cx="-8" cy="-12" rx="10" ry="6" fill={plantType === "salicornia" ? "#65a30d" : "#84cc16"} opacity={0.7} />
                    <ellipse cx="5" cy="-15" rx="8" ry="5" fill={plantType === "salicornia" ? "#84cc16" : "#a3e635"} opacity={0.7} />
                    <ellipse cx="0" cy="-8" rx="6" ry="4" fill="#22c55e" opacity={0.6} />
                    {isDead && <text x="0" y="-20" textAnchor="middle" fontSize="6" fill="#dc2626">💀</text>}
                  </motion.g>
                )}
              </g>

              {/* === Soil Cross-section === */}
              <g transform="translate(10, 140)">
                <rect x="0" y="0" width="180" height="80" rx="4" fill="#451a03" stroke="#78350f" strokeWidth="0.5" />

                {/* Salt layer */}
                <rect x="5" y={60 - (currentECe / 80) * 45} width="170" height={(currentECe / 80) * 45}
                  fill="#fef3c7" opacity={0.5} rx="2" />
                <text x="90" y={55 - (currentECe / 80) * 45} textAnchor="middle" fontSize="5" fill="#fef3c7" fontWeight="bold">
                  {currentECe > 2 ? `ECe ≈ ${currentECe.toFixed(1)} dS/m` : ""}
                </text>

                {/* Roots */}
                {!isDead && [...Array(5)].map((_, i) => (
                  <path key={`root-${i}`} d={`M${30 + i * 30},0 Q${25 + i * 30},15 ${35 + i * 28},30 Q${30 + i * 32},45 ${32 + i * 30},55`}
                    stroke="#d4d4d4" strokeWidth="1" fill="none" opacity={plantHealth > 30 ? 0.7 : 0.2} />
                ))}

                {/* Water table */}
                <rect x="5" y="70" width="170" height="8" rx="2" fill="#1d4ed8" opacity="0.3" />
                <text x="90" y="76" textAnchor="middle" fontSize="5" fill="var(--svg-ink)">
                  {leaching ? "💧 ماء غسيل 15%" : "⚠ بلا غسيل (تراكم الأملاح)"}
                </text>
              </g>
            </svg>
          </div>

          <div className="flex-1 space-y-3">
            <div className="bg-orange-50 dark:bg-orange-900/30 rounded-2xl p-4 border border-orange-200 dark:border-orange-500/30">
              <div className="flex items-center gap-2 mb-3">
                <TreePine size={16} className="text-orange-700 dark:text-orange-400" />
                <span className="text-sm font-bold text-orange-800 dark:text-orange-200">اختيار النبات</span>
              </div>
              <div className="flex gap-2">
                {(Object.keys(CROPS) as PlantType[]).map((key) => (
                  <button key={key} onClick={() => setPlantType(key)} aria-pressed={plantType === key}
                    className={cn("flex-1 py-2.5 rounded-xl font-bold text-[11px] transition-all active:scale-[0.97]", plantType === key ? "bg-orange-700 text-white shadow-lg shadow-orange-900/30 dark:bg-orange-700" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                    {CROPS[key].label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-orange-800 dark:text-orange-200 mt-2 leading-relaxed">{crop.note}</p>
            </div>

            <Slider label="ملوحة ماء الري (ECw)" aria-label="ملوحة ماء الري" value={waterSalinity} min={1} max={60} unit="dS/m"
              color={relativeYield > 70 ? "emerald" : relativeYield > 30 ? "amber" : "rose"}
              onChange={(e) => setWaterSalinity(Number(e.target.value))} />

            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-2xl p-4 border border-blue-200 dark:border-blue-500/30">
              <div className="flex items-center gap-2 mb-3">
                <ToggleLeft size={16} className="text-blue-700 dark:text-blue-400" />
                <span className="text-sm font-bold text-blue-800 dark:text-blue-200">إضافة ماء غسيل (Leaching Fraction)</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setLeaching(false)} aria-pressed={!leaching}
                  className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", !leaching ? "bg-rose-700 text-white shadow-lg shadow-rose-900/30" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                  بدون غسيل (0%)
                </button>
                <button onClick={() => setLeaching(true)} aria-pressed={leaching}
                  className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", leaching ? "bg-blue-700 text-white shadow-lg shadow-blue-900/30 dark:bg-blue-700" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                  💧 غسيل +15%
                </button>
              </div>
              <p className="text-[11px] text-blue-800 dark:text-blue-200 mt-2 leading-relaxed">
                معامل الغسيل المطلوب = ECw ÷ (5×ECe − ECw). للحفاظ على عتبة {crop.short} (ECe {crop.threshold} dS/m):
                {" "}{requiredText}
              </p>
            </div>

            <div className="flex gap-2">
              <button onClick={toggleRun} disabled={isRunning || isDead}
                className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", isRunning || isDead ? "bg-slate-300 dark:bg-slate-600 text-slate-600 dark:text-slate-300 cursor-not-allowed" : "bg-orange-700 hover:bg-orange-800 dark:bg-orange-700 dark:hover:bg-orange-800 text-white shadow-lg shadow-orange-900/30")}>
                {isRunning ? "⏳ جاري..." : "▶ تشغيل المحاكاة"}
              </button>
              <button onClick={resetSim}
                className="flex-1 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2">
                <RefreshCw size={16} /> إعادة ضبط
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-orange-700 dark:text-orange-300">ملوحة الجذور ECe</div>
                <div className={cn("text-lg font-black font-mono", currentECe > crop.threshold * 2 ? "text-rose-700 dark:text-rose-400" : currentECe > crop.threshold ? "text-amber-700 dark:text-amber-400" : "text-emerald-700 dark:text-emerald-400")}>{currentECe.toFixed(1)} dS/m</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-orange-700 dark:text-orange-300">الغلة النسبية</div>
                <div className={cn("text-lg font-black font-mono", plantHealth > 60 ? "text-emerald-700 dark:text-emerald-400" : plantHealth > 20 ? "text-amber-700 dark:text-amber-400" : "text-rose-700 dark:text-rose-400")}>{Math.max(0, plantHealth).toFixed(0)}%</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-orange-700 dark:text-orange-300">الزمن</div>
                <div className="text-lg font-black font-mono text-cyan-700 dark:text-cyan-400">{timeElapsed} شهر</div>
              </div>
            </div>

            <motion.div key={`biosaline-${plantType}-${leaching}-${timeElapsed}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {isDead ? (
                <Alert type="danger" title="🚨 الغلة انهارت — الزراعة غير مجدية">
                  {plantType === "tomato"
                    ? `الطماطم عتبتها ~2.5 dS/m وتخسر ~10% من الغلة لكل dS/m إضافي؛ عند ECe ≈ ${currentECe.toFixed(1)} dS/m انخفضت الغلة إلى الصفر تقريباً. (عند ECe 5 dS/m تخسر نحو 25% فقط ولا تموت.)`
                    : `${crop.short} وصلت ملوحة منطقة الجذور إلى ${currentECe.toFixed(1)} dS/m — فوق قدرتها على إنتاج غلة مجدية.`}
                  {" "}الغسيل لا يخفّض ECe إلى الصفر؛ وفق المعادلة تبقى ECe ≥ نحو 0.4×ECw (حتى عند غسيل 100%)، وعند LF{"<"}25% تبقى ECe أعلى من ECw. اختر نباتاً يناسب EC الماء أو حسّن جودته.
                </Alert>
              ) : needsLeaching || insufficientLeaching ? (
                <Alert type="warning" title="⚠ الملوحة تتراكم في منطقة الجذور">
                  ECe الآن {currentECe.toFixed(1)} dS/m مقابل عتبة {crop.threshold} dS/m. معامل الغسيل المطلوب
                  {" "}{requiredLF === null ? `غير ممكن (الحد الأدنى النظري ECe ≈ ${minAchievableECe.toFixed(1)} dS/m)` : `≈ ${requiredLF.toFixed(0)}%`}؛
                  {" "}{insufficientLeaching ? "الغسيل 15% غير كافٍ لهذه الملوحة والتحميل الملحي سيستمر." : "بدون غسيل (0% تصريف) تتراكم الأملاح في منطقة الجذور."}
                  {" "}أضف الماء الزائد فقط إذا كانت التربة تصرف جيداً وتوجد قناة تصريف.
                </Alert>
              ) : plantHealth > 60 && timeElapsed > 3 ? (
                <Alert type="success" title="✅ إنتاج جيد ضمن حدود الملوحة">
                  {crop.short} تعطي نحو {plantHealth.toFixed(0)}% من غلتها عند ECe ≈ {currentECe.toFixed(1)} dS/m (ECw {waterSalinity}).
                  {leaching ? " ماء الغسيل يطرد الملح من منطقة الجذور — التراكم تحت السيطرة." : ""}
                  {" "}هذا نموذج تعليمي مبسّط؛ النتائج الميدانية تعتمد على نوع التربة والصرف ونوع النبات.
                </Alert>
              ) : (
                <Alert type="info" title={`🌱 ${timeElapsed > 0 ? "جاري مراقبة الملوحة..." : "اضبط وابدأ"}`}>
                  {timeElapsed === 0
                    ? "اختر النبات، اضبط ملوحة ماء الري (ECw)، وقرر تفعيل الغسيل ثم شغّل المحاكاة. راقب ملوحة منطقة الجذور (ECe) والغلة النسبية."
                    : `بعد ${timeElapsed} شهراً: ECe ≈ ${currentECe.toFixed(1)} dS/m، الغلة النسبية ${Math.max(0, plantHealth).toFixed(0)}%.`}
                </Alert>
              )}
            </motion.div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              نموذج توضيحي: منحنى FAO-29 الخطي للغلة مقابل ECe (عتبة/انحدار تقريبيان)، وECe حالة شبه مستقرة تقريبية مشتقة من ECw ومعامل الغسيل.
              ECe ≠ ECw؛ والغسيل يحتاج صرفاً سليماً وإدارة ماء الصرف المالح.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
