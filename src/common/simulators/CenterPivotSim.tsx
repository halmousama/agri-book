import { useState, useCallback } from "react";
import { RotateCcw, Droplets, RefreshCw, Play } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

type NozzleMode = "uniform" | "graduated";

const DEFAULT_SPEED = 50;

export const CenterPivotSim = () => {
  const [rotationSpeed, setRotationSpeed] = useState(DEFAULT_SPEED);
  const [nozzleMode, setNozzleMode] = useState<NozzleMode>("uniform");
  const [isAutoRotating, setIsAutoRotating] = useState(true);

  // Derived values
  // Depth per pass (mm; 1 mm = 1 L/m²): slower rotation = more water, realistic 5–24 mm.
  const targetDepth = 5 + (100 - rotationSpeed) * 0.2;
  // Radial application ratio relative to target depth.
  // Uniform nozzles put too much in the small center area and too little at the edge;
  // graduated nozzles match ring area and give an even depth.
  const ratioAt = (r: number) => (nozzleMode === "uniform" ? 1.6 - 1.25 * r : 1);
  const centerDepth = targetDepth * ratioAt(0);
  const edgeDepth = targetDepth * ratioAt(1);

  const isCenterWaterlogged = nozzleMode === "uniform" && centerDepth > 30;
  const isEdgeDry = nozzleMode === "uniform" && edgeDepth < targetDepth * 0.6;
  const isEvenCoverage = nozzleMode === "graduated";

  const getFieldColor = (ratio: number) => {
    if (ratio >= 1.25) return "var(--pv-flood)";
    if (ratio >= 1.05) return "var(--pv-blue)";
    if (ratio >= 0.75) return "var(--pv-green)";
    if (ratio >= 0.5) return "var(--pv-amber)";
    return "var(--pv-arid)";
  };

  const rings = Array.from({ length: 12 }).map((_, i) => {
    const r = (i + 1) / 12;
    const radius = 40 + r * 55;
    return { radius, color: getFieldColor(ratioAt(r)), index: i };
  });

  // Approximate Christiansen-like uniformity from radial deviations.
  const ringRatios = Array.from({ length: 12 }, (_, i) => ratioAt((i + 0.5) / 12));
  const meanRatio = ringRatios.reduce((a, b) => a + b, 0) / ringRatios.length;
  const meanAbsDev = ringRatios.reduce((s, r) => s + Math.abs(r - meanRatio), 0) / ringRatios.length;
  const uniformityCu = Math.round((1 - meanAbsDev / meanRatio) * 100);

  const toggleRotation = useCallback(() => setIsAutoRotating((r) => !r), []);
  const resetSim = useCallback(() => {
    setRotationSpeed(DEFAULT_SPEED);
    setNozzleMode("uniform");
    setIsAutoRotating(true);
  }, []);
  const rotationDuration = Math.max(3, 20 - rotationSpeed / 7);

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-sky-200 dark:border-sky-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        {/* ===== الهيدر ===== */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-sky-400 to-blue-500 rounded-2xl shadow-lg shadow-sky-200/50">
              <RefreshCw className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">الري المحوري — Center Pivot</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">نظام الرش المحوري الذكي لتوزيع المياه</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              nozzleMode === "graduated"
                ? "bg-purple-50 border-purple-300 text-purple-700 dark:bg-purple-950/40 dark:border-purple-700 dark:text-purple-300"
                : "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-300"
            )}
          >
            {nozzleMode === "graduated" ? "رشاشات متدرجة ✅" : "رشاشات متساوية"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== Visual Lab ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative [--pv-bg:#f0f9ff] dark:[--pv-bg:#0f172a] [--pv-field:#fef3c7] dark:[--pv-field:#1e293b] [--pv-legend-bg:#ffffff] dark:[--pv-legend-bg:#1e293b] [--pv-flood:#1e3a8a] dark:[--pv-flood:#93c5fd] [--pv-blue:#3b82f6] dark:[--pv-blue:#60a5fa] [--pv-green:#16a34a] dark:[--pv-green:#4ade80] [--pv-amber:#d97706] dark:[--pv-amber:#fbbf24] [--pv-arid:#92400e] dark:[--pv-arid:#d97706]">
            <svg viewBox="0 0 200 280" className="w-full h-full" role="img" aria-label={`حقل دائري للري المحوري: المركز ${centerDepth.toFixed(1)} مم، الأطراف ${edgeDepth.toFixed(1)} مم، معامل الانتظام ${uniformityCu}%`}>
              <title>مخطط علوي للحقل الدائري وذراع الري المحوري وتوزيع عمق المياه</title>
              <defs>
                <radialGradient id="fieldGrad" cx="50%" cy="46%" r="44%">
                  <stop offset="0%" stopColor="var(--pv-field)" />
                  <stop offset="100%" stopColor="var(--pv-amber)" stopOpacity="0.3" />
                </radialGradient>
              </defs>

              <rect width="200" height="280" fill="var(--pv-bg)" rx="8" />

              {/* === Circular Field (top-down) === */}
              <g transform="translate(100, 130)">
                <circle cx="0" cy="0" r="85" fill="var(--pv-field)" stroke="var(--pv-blue)" strokeOpacity="0.35" strokeWidth="1" />

                {rings.map((ring) => (
                  <circle key={ring.index} cx="0" cy="0" r={ring.radius} fill="none" stroke={ring.color}
                    strokeWidth={ring.index === 0 ? 85 : 6} opacity={ring.index === 0 ? 0.35 : 0.6} />
                ))}

                <circle cx="0" cy="0" r={45} fill={nozzleMode === "uniform" && isCenterWaterlogged ? "var(--pv-flood)" : "var(--pv-blue)"} opacity="0.25" />

                {nozzleMode === "uniform" && isEdgeDry && (
                  <circle cx="0" cy="0" r="85" fill="none" stroke="var(--pv-arid)" strokeWidth="3" strokeDasharray="4 4" opacity="0.5" />
                )}

                {/* === Pivot Arm === */}
                <motion.g
                  animate={{ rotate: isAutoRotating ? 360 : 0 }}
                  transition={{ duration: rotationDuration, repeat: isAutoRotating ? Infinity : 0, ease: "linear" }}
                  style={{ transformOrigin: "0px 0px" }}
                >
                  <line x1="0" y1="0" x2="85" y2="0" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
                  {[20, 40, 60].map((dist) => (
                    <line key={`truss-${dist}`} x1={dist} y1="0" x2={dist + 8} y2="-3" stroke="#94a3b8" strokeWidth="1" />
                  ))}

                  {[15, 30, 45, 60, 75].map((dist) => (
                    <g key={`sprinkler-${dist}`}>
                      <circle cx={dist} cy="0" r="3" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
                      <motion.path d={`M${dist},-3 Q${dist + 4},-8 ${dist + 2},-12`} stroke="#60a5fa" strokeWidth="1" fill="none"
                        initial={{ opacity: 0.35 }}
                        animate={{ opacity: [0.2, 0.6, 0.2] }} transition={{ duration: 0.8, repeat: Infinity, delay: dist * 0.1 }} />
                      <motion.path d={`M${dist},3 Q${dist + 4},8 ${dist + 2},12`} stroke="#60a5fa" strokeWidth="1" fill="none"
                        initial={{ opacity: 0.35 }}
                        animate={{ opacity: [0.2, 0.6, 0.2] }} transition={{ duration: 0.8, repeat: Infinity, delay: dist * 0.15 }} />
                    </g>
                  ))}

                  <circle cx="85" cy="0" r="5" fill="#0ea5e9" stroke="#0284c7" strokeWidth="1.5" />
                  <motion.path d="M85,-5 Q95,-15 90,-25" stroke="#60a5fa" strokeWidth="2" fill="none"
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 0.6, repeat: Infinity }} />
                </motion.g>

                <circle cx="0" cy="0" r="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
                <circle cx="0" cy="0" r="2" fill="#38bdf8" />

                <motion.path d="M0,-12 L-4,-6 L4,-6 Z" fill="#94a3b8"
                  animate={{ rotate: isAutoRotating ? 360 : 0 }}
                  transition={{ duration: rotationDuration, repeat: isAutoRotating ? Infinity : 0, ease: "linear" }}
                  style={{ transformOrigin: "0px -12px" }} />
              </g>

              {/* === Legend === */}
              <g transform="translate(15, 235)">
                <rect x="0" y="0" width="170" height="35" rx="6" fill="var(--pv-legend-bg)" opacity="0.85" stroke="var(--pv-blue)" strokeOpacity="0.2" />
                <circle cx="15" cy="15" r="4" fill="var(--pv-flood)" /><text x="23" y="18" fontSize="7" className="fill-sky-800 dark:fill-sky-300">غمر</text>
                <circle cx="55" cy="15" r="4" fill="var(--pv-green)" /><text x="63" y="18" fontSize="7" className="fill-green-800 dark:fill-green-300">مثالي</text>
                <circle cx="100" cy="15" r="4" fill="var(--pv-amber)" /><text x="108" y="18" fontSize="7" className="fill-amber-800 dark:fill-amber-300">جاف</text>
                <circle cx="140" cy="15" r="4" fill="var(--pv-arid)" /><text x="148" y="18" fontSize="7" className="fill-amber-900 dark:fill-amber-400">قاحل</text>
              </g>

              <text x="100" y="220" textAnchor="middle" fontSize="8" className="fill-slate-700 dark:fill-slate-200" fontWeight="bold">
                💧 مياه مصروفة: {targetDepth.toFixed(1)} مم/تمريرة (≈ L/m²)
              </text>
            </svg>
          </div>

          {/* ===== Dashboard Controls ===== */}
          <div className="flex-1 space-y-3">
            <div className="bg-purple-50 dark:bg-purple-950/40 rounded-2xl p-4 border border-purple-200 dark:border-purple-800/60">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-purple-800 dark:text-purple-200 flex items-center gap-2">
                  <Droplets size={16} /> نوع الرشاشات
                </span>
              </div>
              <div className="flex gap-2">
                <button type="button" aria-pressed={nozzleMode === "uniform"} onClick={() => setNozzleMode("uniform")}
                  className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]",
                    nozzleMode === "uniform" ? "bg-purple-700 text-white shadow-lg shadow-purple-200" : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-700")}>
                  رشاشات متساوية
                </button>
                <button type="button" aria-pressed={nozzleMode === "graduated"} onClick={() => setNozzleMode("graduated")}
                  className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]",
                    nozzleMode === "graduated" ? "bg-purple-700 text-white shadow-lg shadow-purple-200" : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-700")}>
                  رشاشات متدرجة
                </button>
              </div>
            </div>

            <Slider label="سرعة الدوران" aria-label="سرعة دوران ذراع الري المحوري" value={rotationSpeed} min={5} max={100} unit="%"
              color={rotationSpeed >= 70 ? "emerald" : rotationSpeed >= 40 ? "amber" : "rose"}
              onChange={(e) => setRotationSpeed(Number(e.target.value))} />

            <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 font-medium -mt-2">
              <span>⬅ بطيء (ري غزير)</span>
              <span className="text-purple-700 dark:text-purple-300">⬅ متوسط</span>
              <span>سريع (ري خفيف) ➡</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button type="button" aria-pressed={isAutoRotating} onClick={toggleRotation}
                className={cn("py-3 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2",
                  isAutoRotating ? "bg-rose-700 hover:bg-rose-800 text-white shadow-lg shadow-rose-200" : "bg-emerald-700 hover:bg-emerald-800 text-white shadow-lg shadow-emerald-200")}>
                {isAutoRotating ? <RotateCcw size={18} /> : <Play size={18} />}
                {isAutoRotating ? "إيقاف" : "تشغيل"}
              </button>
              <button type="button" onClick={resetSim}
                className="py-3 bg-slate-700 hover:bg-slate-600 text-white dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2">
                <RefreshCw size={18} /> إعادة الضبط
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className={cn("rounded-xl p-3 border", isCenterWaterlogged ? "bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800/60" : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60")}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">المركز (مم)</div>
                <div className={cn("text-lg font-black font-mono", isCenterWaterlogged ? "text-blue-700 dark:text-blue-400" : "text-emerald-700 dark:text-emerald-400")}>{centerDepth.toFixed(1)}</div>
              </div>
              <div className={cn("rounded-xl p-3 border", isEvenCoverage ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60" : "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800/60")}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">الأطراف (مم)</div>
                <div className={cn("text-lg font-black font-mono", isEvenCoverage ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400")}>{edgeDepth.toFixed(1)}</div>
              </div>
              <div className={cn("rounded-xl p-3 border", isEvenCoverage ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60" : "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800/60")}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">السرعة</div>
                <div className="text-lg font-black font-mono text-purple-700 dark:text-purple-300">{rotationSpeed}%</div>
              </div>
            </div>

            {/* Diagnosis */}
            <motion.div key={`pivot-${nozzleMode}-${rotationSpeed}-${isAutoRotating}`}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
              {isCenterWaterlogged ? (
                <Alert type="danger" title="🚨 غمر في المركز — تصريف زائد!">
                  الرشاشات المتساوية توزع الماء بشكل متساوٍ على طول الذراع، لكن المساحة عند المركز أصغر بكثير!
                  النتيجة: المركز {centerDepth.toFixed(1)} مم/تمريرة (المعدل المستهدف {targetDepth.toFixed(1)} مم)
                  والأطراف {edgeDepth.toFixed(1)} مم فقط. الفاقد من الماء بالتبخر والبزل كبير. الحل: استخدم رشاشات متدرجة.
                </Alert>
              ) : isEdgeDry ? (
                <Alert type="warning" title="⚠ أطراف جافة — توزيع غير متساوٍ">
                  المركز يتلقى {centerDepth.toFixed(1)} مم/تمريرة مقابل {edgeDepth.toFixed(1)} مم للأطراف
                  (المعدل المستهدف {targetDepth.toFixed(1)} مم). الرشاشات المتساوية تسبب فائضاً في الوسط وعجزاً في الأطراف.
                  معامل الانتظام التقريبي CU = {uniformityCu}%. المحصول في الأطراف سيعاني من الإجهاد المائي.
                </Alert>
              ) : (
                <Alert type="success" title="✅ توزيع متساوٍ للمياه!">
                  الرشاشات المتدرجة تعوض الفرق — فتحات أكبر عند الأطراف وأصغر عند المركز
                  (تدفق كل متر ∝ نصف القطر).
                  المحصول بالكامل يحصل على نحو {targetDepth.toFixed(1)} مم/تمريرة (≈ L/m²) بانتظام،
                  ومعامل الانتظام التقريبي CU = {uniformityCu}%. سرعة الدوران تحدد الكمية الكلية: الأبطأ = تمريرة أعمق.
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
