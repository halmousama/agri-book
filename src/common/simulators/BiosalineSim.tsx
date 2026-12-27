import { useState, useCallback, useEffect, useRef } from "react";
import { Droplets, TreePine, RefreshCw, ToggleLeft } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

type PlantType = "tomato" | "quinoa" | "salicornia";

// FAO-29 style linear yield response: Yr = 100 - slope × (ECe - threshold)
const CROPS: Record<PlantType, { label: string; short: string; threshold: number; slope: number; note: string }> = {
  tomato: {
    label: "🍅 طماطم (متوسطة التحمل)",
    short: "طماطم",
    threshold: 2.5,
    slope: 9.9,
    note: "عتبة 2.5 dS/m وخسارة نحو 10% لكل dS/m فوقها؛ نصف الغلة عند ~7.5 وغير مجدية فوق ~10–12. لا تموت عند 5 dS/m.",
  },
  quinoa: {
    label: "🌾 كينوا (متحملة)",
    short: "كينوا",
    threshold: 8,
    slope: 5.2,
    note: "عتبة ~8 dS/m (FAO-29)؛ تتحمل الملوحة أعلى لكن الغلة تنخفض تدريجياً حتى الصفر.",
  },
  salicornia: {
    label: "🌿 ساليكورنيا (ملحية)",
    short: "ساليكورنيا",
    threshold: 25,
    slope: 1.5,
    note: "نبات ملحي يتحمل ملوحة تقارب ماء البحر (~50–55 dS/m)؛ العتبات هنا تقريبية تعليمية.",
  },
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const BiosalineSim = () => {
  const [plantType, setPlantType] = useState<PlantType>("tomato");
  const [leaching, setLeaching] = useState(false);
  const [waterSalinity, setWaterSalinity] = useState(5);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const elapsedRef = useRef(0);

  const crop = CROPS[plantType];
  const appliedLF = leaching ? 15 : 2; // % of applied water (2% = minimal drainage)

  // FAO-29: LF = ECw / (5·ECe − ECw)  →  steady-state ECe = ECw·(1/LF + 1)/5
  const steadyECe = Math.min(80, waterSalinity * (1 / (appliedLF / 100) + 1) / 5);
  const currentECe = Math.min(80, waterSalinity + (steadyECe - waterSalinity) * (1 - Math.exp(-timeElapsed / 4)));

  const relativeYield = clamp(0, 100, 100 - crop.slope * Math.max(0, currentECe - crop.threshold));
  const plantHealth = relativeYield;
  const isDead = plantHealth <= 5;

  // LF required just to keep root-zone ECe at the crop threshold
  const lfDenominator = 5 * crop.threshold - waterSalinity;
  const requiredLF = lfDenominator > 0 ? (waterSalinity / lfDenominator) * 100 : null;
  const leachingSufficient = requiredLF !== null && appliedLF >= requiredLF;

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
              <p className="text-xs text-slate-500 dark:text-zinc-400">منحنى FAO-29 مبسّط: EC ماء الري × معامل الغسيل → ملوحة منطقة الجذور</p>
            </div>
          </div>
          <div className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2", isDead ? "bg-rose-50 dark:bg-rose-900/40 border-rose-400/50 text-rose-600 dark:text-rose-300" : plantHealth > 60 ? "bg-emerald-50 dark:bg-emerald-900/40 border-emerald-400/50 text-emerald-600 dark:text-emerald-300" : "bg-amber-50 dark:bg-amber-900/40 border-amber-400/50 text-amber-600 dark:text-amber-300")}>
            {isDead ? "نبات غير قابل للاستمرار ❌" : plantHealth > 60 ? "إنتاج جيد ✅" : "تحت الإجهاد"}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center relative [--svg-bg:#f1f5f9] dark:[--svg-bg:#1e293b]">
            <svg viewBox="0 0 200 280" className="w-full h-full">
              <rect width="200" height="280" fill="var(--svg-bg)" rx="8" />

              {/* === Plant === */}
              <g transform="translate(100, 100)">
                {plantType === "tomato" ? (
                  <motion.g animate={{ scale: isDead ? 0.3 : [1, 1.01, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                    <rect x="-1" y="0" width="2" height={30 + plantHealth * 0.2} fill="#78350f" />
                    <ellipse cx="0" cy={-10} rx={plantHealth > 50 ? 15 : 8} ry={plantHealth > 50 ? 10 : 5}
                      fill={isDead ? "#78716c" : plantHealth > 50 ? "#22c55e" : "#f59e0b"} opacity={0.8} />
                    {isDead && <text x="0" y="-15" textAnchor="middle" fontSize="6" fill="#ef4444">💀</text>}
                  </motion.g>
                ) : (
                  <motion.g animate={{ scale: isDead ? 0.5 : [1, 1.005, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                    <rect x="-1" y="0" width="2" height={40} fill="#78350f" />
                    <ellipse cx="-8" cy={-12} rx={10} ry={6} fill={plantType === "salicornia" ? "#65a30d" : "#84cc16"} opacity={0.7} />
                    <ellipse cx="5" cy={-15} rx={8} ry={5} fill={plantType === "salicornia" ? "#84cc16" : "#a3e635"} opacity={0.7} />
                    <ellipse cx="0" cy={-8} rx={6} ry={4} fill="#22c55e" opacity={0.6} />
                    {isDead && <text x="0" y="-20" textAnchor="middle" fontSize="6" fill="#ef4444">💀</text>}
                  </motion.g>
                )}
              </g>

              {/* === Soil Cross-section === */}
              <g transform="translate(10, 140)">
                <rect x="0" y="0" width="180" height="80" rx="4" fill="#451a03" stroke="#78350f" strokeWidth="0.5" />

                {/* Salt layer */}
                <motion.rect x="5" y={60 - (currentECe / 80) * 45} width="170" height={(currentECe / 80) * 45}
                  fill="#fef3c7" opacity={0.5} rx="2"
                  animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 2, repeat: Infinity }} />
                <text x="90" y={55 - (currentECe / 80) * 45} textAnchor="middle" fontSize="4.5" fill="#fef3c7">
                  {currentECe > 2 ? `ECe ≈ ${currentECe.toFixed(1)} dS/m` : ""}
                </text>

                {/* Roots */}
                {!isDead && [...Array(5)].map((_, i) => (
                  <motion.path key={`root-${i}`} d={`M${30 + i * 30},0 Q${25 + i * 30},15 ${35 + i * 28},30 Q${30 + i * 32},45 ${32 + i * 30},55`}
                    stroke="#d4d4d4" strokeWidth="1" fill="none" opacity={plantHealth > 30 ? 0.7 : 0.2} />
                ))}

                {/* Water table */}
                <rect x="5" y="70" width="170" height="8" rx="2" fill="#1d4ed8" opacity="0.3" />
                <text x="90" y="76" textAnchor="middle" fontSize="5" fill="#60a5fa">
                  {leaching ? "💧 ماء غسيل 15%" : "⚠ ماء ري بلا غسيل كافٍ"}
                </text>
              </g>
            </svg>
          </div>

          <div className="flex-1 space-y-3">
            <div className="bg-orange-50 dark:bg-orange-900/30 rounded-2xl p-4 border border-orange-200 dark:border-orange-500/20">
              <div className="flex items-center gap-2 mb-3">
                <TreePine size={16} className="text-orange-600 dark:text-orange-400" />
                <span className="text-sm font-bold text-orange-700 dark:text-orange-200">اختيار النبات</span>
              </div>
              <div className="flex gap-2">
                {(Object.keys(CROPS) as PlantType[]).map((key) => (
                  <button key={key} onClick={() => setPlantType(key)}
                    className={cn("flex-1 py-2.5 rounded-xl font-bold text-[11px] transition-all active:scale-[0.97]", plantType === key ? "bg-orange-600 text-white shadow-lg shadow-orange-900/30" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-zinc-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                    {CROPS[key].label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-orange-800/80 dark:text-orange-200/80 mt-2 leading-relaxed">{crop.note}</p>
            </div>

            <Slider label="ملوحة ماء الري (ECw)" value={waterSalinity} min={1} max={60} unit="dS/m"
              color={relativeYield > 70 ? "emerald" : relativeYield > 30 ? "amber" : "rose"}
              onChange={(e) => setWaterSalinity(Number(e.target.value))} />

            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-2xl p-4 border border-blue-200 dark:border-blue-500/20">
              <div className="flex items-center gap-2 mb-3">
                <ToggleLeft size={16} className="text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-bold text-blue-700 dark:text-blue-200">إضافة ماء غسيل (Leaching Fraction)</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setLeaching(false)}
                  className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", !leaching ? "bg-rose-600 text-white shadow-lg shadow-rose-900/30" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-zinc-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                  بدون غسيل
                </button>
                <button onClick={() => setLeaching(true)}
                  className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", leaching ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-zinc-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                  💧 غسيل +15%
                </button>
              </div>
              <p className="text-[11px] text-blue-800/80 dark:text-blue-200/80 mt-2 leading-relaxed">
                معامل الغسيل المطلوب = ECw ÷ (5×ECe − ECw). للحفاظ على عتبة {crop.short}:
                {" "}
                {requiredLF === null ? "غير ممكن (ماء الري أعلى من قدرة المحصول على التحمل)" : `${requiredLF.toFixed(0)}%`}
                {requiredLF !== null && (leachingSufficient ? " — الغسيل الحالي كافٍ." : ` — 15% ${leaching ? "غير كافٍ" : "غير مفعّل"}.`)}
              </p>
            </div>

            <div className="flex gap-2">
              <button onClick={toggleRun} disabled={isRunning || isDead}
                className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", isRunning || isDead ? "bg-slate-300 dark:bg-slate-600 text-slate-400 cursor-not-allowed" : "bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-900/30")}>
                {isRunning ? "⏳ جاري..." : "▶ تشغيل المحاكاة"}
              </button>
              <button onClick={resetSim}
                className="flex-1 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2">
                <RefreshCw size={16} /> إعادة ضبط
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-orange-600 dark:text-orange-300">ملوحة الجذور ECe</div>
                <div className={cn("text-lg font-black font-mono", currentECe > crop.threshold * 2 ? "text-rose-400" : currentECe > crop.threshold ? "text-amber-400" : "text-emerald-400")}>{currentECe.toFixed(1)} dS/m</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-orange-600 dark:text-orange-300">الغلة النسبية</div>
                <div className={cn("text-lg font-black font-mono", plantHealth > 60 ? "text-emerald-400" : plantHealth > 20 ? "text-amber-400" : "text-rose-400")}>{Math.max(0, plantHealth).toFixed(0)}%</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-orange-600 dark:text-orange-300">الزمن</div>
                <div className="text-lg font-black font-mono text-cyan-400">{timeElapsed} شهر</div>
              </div>
            </div>

            <motion.div key={`biosaline-${plantType}-${leaching}-${timeElapsed}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {isDead ? (
                <Alert type="danger" title="🚨 الغلة انهارت — الزراعة غير مجدية">
                  {plantType === "tomato"
                    ? `الطماطم عتبتها ~2.5 dS/m وتخسر ~10% من الغلة لكل dS/m إضافي؛ عند ECe ≈ ${currentECe.toFixed(1)} dS/m انخفضت الغلة إلى الصفر. (عند EC 5 dS/m تخسر نحو 25% فقط ولا تموت.)`
                    : `${crop.short} وصلت ملوحة منطقة الجذور إلى ${currentECe.toFixed(1)} dS/m — فوق قدرتها على إنتاج غلة مجدية.`}
                  {" "}الغسل لا يخفض الملوحة تحت ملوحة ماء الري نفسه؛ يجب اختيار نبات يناسب EC الماء أو تحسين جودته.
                </Alert>
              ) : needsLeaching || insufficientLeaching ? (
                <Alert type="warning" title="⚠ الملوحة تتراكم في منطقة الجذور">
                  ECe الآن {currentECe.toFixed(1)} dS/m مقابل عتبة {crop.threshold} dS/m. معامل الغسيل المطلوب
                  {" "}{requiredLF === null ? "غير ممكن بهذه الملوحة" : `≈ ${requiredLF.toFixed(0)}%`}؛
                  {" "}{insufficientLeaching ? "الغسيل 15% غير كافٍ لهذه الملوحة والتحميل الملحي سيستمر." : "بدون غسيل تتراكم الأملاح حتى تقترب ملوحة الجذور من ملوحة الماء."}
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

            <p className="text-[11px] text-slate-400 dark:text-zinc-500 leading-relaxed">
              نموذج توضيحي: منحنى FAO-29 الخطي للغلة مقابل ECe (عتبة/انحدار تقريبيان)، وECe حالة شبه مستقرة تقريبية مشتقة من ECw ومعامل الغسيل.
              ECe ≠ ECw؛ والغسيل يحتاج صرفاً سليماً وإدارة ماء الصرف المالح.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
