import { useState, useEffect } from "react";
import { Satellite, Eye, SprayCan, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

type ViewMode = "rgb" | "ndvi";
type TreeStatus = "healthy" | "warning" | "danger";

export const DroneNdviSim = () => {
  const [viewMode, setViewMode] = useState<ViewMode>("rgb");
  const [scanSpeed, setScanSpeed] = useState(50);
  const [neglectDays, setNeglectDays] = useState(0);
  const [isSprayed, setIsSprayed] = useState(false);
  const [daysSinceSpray, setDaysSinceSpray] = useState(0);
  const [sprayRadius, setSprayRadius] = useState(1);
  const [spraySeverity, setSpraySeverity] = useState<TreeStatus>("warning");
  const [scanProgress, setScanProgress] = useState(0);

  const rows = 5;
  const cols = 6;
  const totalTrees = rows * cols;

  const infectionIndex = 4;
  const infRow = Math.floor(infectionIndex / cols);
  const infCol = infectionIndex % cols;
  const distFromInfection = (index: number) =>
    Math.abs(Math.floor(index / cols) - infRow) + Math.abs(index % cols - infCol);

  // Treatment needs several days: during recovery NDVI rises gradually and symptoms fade.
  const recovering = isSprayed && daysSinceSpray < 7;
  const effectiveNeglect = recovering ? 0 : neglectDays;
  const hasEarlyWarning = effectiveNeglect >= 2 && effectiveNeglect < 5;
  const hasSpread = effectiveNeglect >= 5;
  const spreadRadius = Math.max(0, effectiveNeglect - 4);

  const initialNdvi = spraySeverity === "danger" ? 0.25 : 0.55;
  const ndviValue = recovering
    ? initialNdvi + (0.78 - initialNdvi) * (daysSinceSpray / 7)
    : hasSpread
      ? 0.25
      : hasEarlyWarning
        ? 0.55
        : 0.78;

  const getStatusLabel = () => {
    if (recovering) return { text: `يتعافى (يوم ${daysSinceSpray})`, color: "text-sky-700 dark:text-sky-400" };
    if (hasSpread) return { text: "خطر — منتشر", color: "text-red-700 dark:text-red-400" };
    if (hasEarlyWarning) return { text: "إنذار مبكر", color: "text-amber-700 dark:text-amber-400" };
    return { text: "صحي", color: "text-emerald-700 dark:text-emerald-400" };
  };

  const status = getStatusLabel();

  useEffect(() => {
    // Scan line is only shown/needed in NDVI mode.
    if (viewMode !== "ndvi") return;
    const timer = setInterval(() => {
      setScanProgress((prev) => (prev >= 100 ? 0 : prev + 1));
    }, Math.max(20, 100 - scanSpeed));
    return () => clearInterval(timer);
  }, [scanSpeed, viewMode]);

  useEffect(() => {
    if (!isSprayed || daysSinceSpray >= 7) return;
    const timer = setInterval(() => {
      setDaysSinceSpray((d) => Math.min(7, d + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [isSprayed, daysSinceSpray]);

  const getTreeStatus = (index: number): TreeStatus => {
    if (recovering) {
      const wasAffected = distFromInfection(index) <= sprayRadius;
      if (!wasAffected || daysSinceSpray >= 7) return "healthy";
      if (daysSinceSpray >= 2) return "warning";
      return spraySeverity;
    }
    if (hasSpread) {
      const d = distFromInfection(index);
      if (d <= spreadRadius) return "danger";
      if (d === spreadRadius + 1) return "warning";
      return "healthy";
    }
    if (hasEarlyWarning) {
      const d = distFromInfection(index);
      if (d <= 1) return "warning";
      return "healthy";
    }
    return "healthy";
  };

  const statusColor: Record<TreeStatus, string> = {
    healthy: "#22c55e",
    warning: "#f59e0b",
    danger: "#dc2626",
  };

  const getTreeColor = (index: number) => {
    if (viewMode === "rgb") return "#22c55e";
    return statusColor[getTreeStatus(index)];
  };

  const getTreeOpacity = (index: number) => {
    if (viewMode === "rgb") return 1;
    const treeStatus = getTreeStatus(index);
    if (treeStatus === "healthy") {
      return recovering || hasSpread || hasEarlyWarning ? 0.35 : 0.5;
    }
    return 1;
  };

  const affectedTrees = Array.from({ length: totalTrees }, (_, i) => i).filter(
    (i) => getTreeStatus(i) !== "healthy"
  ).length;

  const handleSpray = () => {
    setIsSprayed(true);
    setDaysSinceSpray(0);
    setSprayRadius(Math.max(1, spreadRadius));
    setSpraySeverity(hasSpread ? "danger" : "warning");
    setNeglectDays(0);
  };

  const resetSim = () => {
    setIsSprayed(false);
    setDaysSinceSpray(0);
    setSprayRadius(1);
    setSpraySeverity("warning");
    setNeglectDays(0);
    setViewMode("rgb");
  };

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-purple-200 dark:border-purple-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-purple-400 to-violet-500 rounded-2xl shadow-lg shadow-purple-200/50">
              <Satellite className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">المسح الجوي بالدرون (NDVI)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">كشف الآفات والأمراض مبكراً بتقنية التصوير الطيفي</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              viewMode === "ndvi"
                ? "bg-purple-50 border-purple-300 text-purple-700 dark:bg-purple-950/40 dark:border-purple-700 dark:text-purple-300"
                : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-300"
            )}
          >
            {viewMode === "rgb" ? "👁 رؤية مرئية" : "🛰 تصوير متعدد الأطياف NDVI"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <div
              className="absolute inset-3 rounded-2xl overflow-hidden border-4 border-slate-200 dark:border-slate-700 shadow-inner bg-gradient-to-b from-slate-900 to-slate-800"
            >
              <div
                className="absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
                  backgroundSize: "12px 12px",
                }}
              />

              <svg viewBox="0 0 200 280" className="absolute bottom-0 w-full h-full" role="img" aria-label={`حقل ${totalTrees} شجرة: NDVI ${ndviValue.toFixed(2)}، ${affectedTrees} شجرة متأثرة، ${viewMode === "ndvi" ? "وضع NDVI" : "وضع RGB"}`}>
                <title>خريطة الحقل من الدرون: أشجار صحية أو مصابة حسب NDVI</title>
                <defs>
                  <linearGradient id="ndviGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#dc2626" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#22c55e" />
                  </linearGradient>
                  <filter id="ndviGlow">
                    <feGaussianBlur stdDeviation="1.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Drone */}
                <motion.g
                  animate={{ x: [10, 160, 10] }}
                  transition={{
                    duration: Math.max(2, 8 - scanSpeed / 15),
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <rect x="85" y="5" width="30" height="12" rx="4" fill="#475569" />
                  <line x1="88" y1="11" x2="70" y2="2" stroke="#64748b" strokeWidth="2" />
                  <line x1="112" y1="11" x2="130" y2="2" stroke="#64748b" strokeWidth="2" />
                  <motion.ellipse
                    cx="70" cy="0" rx="8" ry="3" fill="#94a3b8" opacity="0.6"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.3, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "70px 0px" }}
                  />
                  <motion.ellipse
                    cx="130" cy="0" rx="8" ry="3" fill="#94a3b8" opacity="0.6"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 0.3, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "130px 0px" }}
                  />
                  <rect x="95" y="17" width="10" height="6" rx="2" fill="#1e293b" />
                  <circle cx="100" cy="8" r="2" fill={viewMode === "ndvi" ? "#a855f7" : "#22c55e"} filter="url(#ndviGlow)" />
                </motion.g>

                {/* Scan Line */}
                {viewMode === "ndvi" && (
                  <motion.line
                    x1="0"
                    y1={25 + (scanProgress / 100) * 220}
                    x2="200"
                    y2={25 + (scanProgress / 100) * 220}
                    stroke="#a855f7"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.6"
                  />
                )}

                {/* Field Grid */}
                {Array.from({ length: rows }).map((_, row) =>
                  Array.from({ length: cols }).map((_, col) => {
                    const index = row * cols + col;
                    const x = 15 + col * 30;
                    const y = 35 + row * 45;
                    const color = getTreeColor(index);
                    const opacity = getTreeOpacity(index);
                    const treeStatus = getTreeStatus(index);

                    return (
                      <g key={`tree-${row}-${col}`}>
                        <ellipse cx={x} cy={y + 8} rx="6" ry="3" fill="black" opacity="0.15" />
                        <rect x={x - 2} y={y - 2} width="4" height="8" fill="#78350f" rx="1" />
                        <circle cx={x} cy={y - 8} r="9" fill={color} opacity={opacity} filter={viewMode === "ndvi" ? "url(#ndviGlow)" : undefined} />

                        {viewMode === "ndvi" && index === infectionIndex && treeStatus !== "healthy" && (
                          <motion.circle
                            cx={x} cy={y - 8} r="12"
                            fill="none"
                            stroke={treeStatus === "danger" ? "#dc2626" : "#f59e0b"}
                            strokeWidth="2" opacity="0.5"
                            style={{ originX: `${x}px`, originY: `${y - 8}px` }}
                            animate={{ scale: [1, 1.33, 1], opacity: [0.5, 0.2, 0.5] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          />
                        )}
                        {hasSpread && treeStatus === "danger" && index === infectionIndex && (
                          <motion.path
                            d={`M${x - 4},${y - 4} Q${x},${y + 4} ${x + 4},${y - 4}`}
                            stroke="#78350f" strokeWidth="1" fill="none"
                            animate={{ opacity: [0.6, 0.3, 0.6] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          />
                        )}
                      </g>
                    );
                  })
                )}

                {viewMode === "ndvi" && (
                  <g transform="translate(10, 260)">
                    <rect x="0" y="0" width="180" height="8" rx="4" fill="url(#ndviGradient)" />
                    <text x="0" y="16" fontSize="6" fill="#dc2626">0.0</text>
                    <text x="85" y="16" fontSize="6" fill="#f59e0b">0.5</text>
                    <text x="175" y="16" fontSize="6" fill="#22c55e">1.0</text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <div className="bg-purple-50 dark:bg-purple-950/40 rounded-xl p-3 border border-purple-200 dark:border-purple-800/60">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-purple-800 dark:text-purple-200 flex items-center gap-1.5">
                  <Eye size={14} /> وضع المسح
                </span>
                <span className="text-xs font-bold text-purple-700 dark:text-purple-300">
                  {viewMode === "rgb" ? "RGB" : "NDVI"}
                </span>
              </div>
              <button
                type="button"
                aria-pressed={viewMode === "ndvi"}
                onClick={() => setViewMode((v) => (v === "rgb" ? "ndvi" : "rgb"))}
                className={cn(
                  "w-full py-2 rounded-xl font-bold text-sm transition-all active:scale-[0.97]",
                  viewMode === "ndvi"
                    ? "bg-purple-700 text-white shadow-lg shadow-purple-200"
                    : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-700"
                )}
              >
                {viewMode === "rgb" ? "🔄 تحويل إلى NDVI" : "🔄 تحويل إلى RGB"}
              </button>
            </div>

            <Slider
              label="سرعة المسح"
              aria-label="سرعة مسح الدرون"
              value={scanSpeed}
              min={5}
              max={100}
              unit="%"
              color="purple"
              onChange={(e) => setScanSpeed(Number(e.target.value))}
            />

            <Slider
              label="مدة الإهمال (أيام)"
              aria-label="مدة إهمال الحقل بالأيام"
              value={neglectDays}
              min={0}
              max={10}
              unit="ي"
              color={neglectDays >= 5 ? "rose" : neglectDays >= 2 ? "amber" : "emerald"}
              onChange={(e) => setNeglectDays(Number(e.target.value))}
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleSpray}
                disabled={recovering || (!hasEarlyWarning && !hasSpread)}
                className={cn(
                  "py-2.5 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-sm shadow-md",
                  recovering
                    ? "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 cursor-not-allowed"
                    : hasEarlyWarning || hasSpread
                      ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600 cursor-not-allowed"
                )}
              >
                <SprayCan size={16} />
                {recovering ? "✓ جاري التعافي" : "رش المنطقة المصابة"}
              </button>
              <button
                onClick={resetSim}
                className="py-2.5 bg-slate-700 hover:bg-slate-600 text-white dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600 rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 text-sm"
              >
                <RotateCcw size={16} /> إعادة
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-purple-50 dark:bg-purple-950/40 rounded-xl p-3 border border-purple-200 dark:border-purple-800/60">
                <div className="text-[10px] font-bold text-purple-700 dark:text-purple-300">NDVI</div>
                <div className="text-xl font-black font-mono text-purple-700 dark:text-purple-300">{ndviValue.toFixed(2)}</div>
                <div className="w-full h-1.5 bg-purple-200 dark:bg-purple-900 rounded-full mt-1 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-purple-600"
                    initial={{ width: `${Math.min(Math.max(ndviValue, 0), 1) * 100}%` }}
                    animate={{ width: `${Math.min(Math.max(ndviValue, 0), 1) * 100}%` }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  />
                </div>
              </div>
              <div className={cn(
                "rounded-xl p-3 border",
                hasSpread
                  ? "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
                  : hasEarlyWarning
                    ? "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800/60"
                    : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60"
              )}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">الحالة</div>
                <div className={cn("text-lg font-black", status.color)}>{status.text}</div>
              </div>
            </div>

            <motion.div
              key={`${viewMode}-${ndviValue.toFixed(2)}-${isSprayed}-${daysSinceSpray}-${affectedTrees}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              aria-live="polite"
            >
              {recovering ? (
                <Alert type={daysSinceSpray < 3 ? "warning" : "info"} title="💧 الرش بدأ — التعافي تدريجي">
                  NDVI الحالي {ndviValue.toFixed(2)} (من {initialNdvi.toFixed(2)} نحو 0.78). الورقة المصابة لا تشفى فوراً؛
                  يحتاج التعافي أياماً إلى أسابيع. المنطقة المتأثرة: {affectedTrees} من {totalTrees} شجرة.
                  استمر بالرصد بعد انتهاء أثر الرش — قد تعود الإصابة إن أُهمل الحقل من جديد.
                </Alert>
              ) : hasSpread ? (
                <Alert type="danger" title="🚨 خطر انتشار المرض!">
                  NDVI {ndviValue.toFixed(2)} — التأثير ظاهر في {affectedTrees} شجرة من {totalTrees}. المساحات الحمراء تدل على موت الأنسجة.
                  NDVI وحده لا يساوي نسبة فقد المحصول (تلك تقدير توضيحي يحتاج معايرة ميدانية). الرش الفوري ضروري لعزل البقعة ومنع خسارة الحقل.
                </Alert>
              ) : hasEarlyWarning ? (
                <Alert type="warning" title="⚠ إنذار مبكر — بقعة ساخنة">
                  NDVI {ndviValue.toFixed(2)} — تم اكتشاف بقعة صفراء (إجهاد مائي أو بداية إصابة) في {affectedTrees} شجرة.
                  الكشف المبكر بالدرون يساعد على التدخل؛ افحص المنطقة ورشها قبل أن تتحول للأحمر — نافذة {5 - effectiveNeglect} أيام للتدخل.
                </Alert>
              ) : isSprayed && daysSinceSpray >= 7 ? (
                <Alert type="success" title="✓ اكتمل التعافي">
                  NDVI {ndviValue.toFixed(2)} — المنطقة الخضراء تعافت بعد نحو أسبوع من الرش. استمر في الرصد الدوري؛
                  الوقاية خير من العلاج.
                </Alert>
              ) : (
                <Alert type="info" title="✅ الحقل سليم">
                  NDVI {ndviValue.toFixed(2)} — كل الأشجار خضراء ومتجانسة. كثافة الكلوروفيل ممتازة. استمر في الرصد الدوري. تذكر: الدرون يرى ما لا تراه العين المجردة — NDVI يكشف الإجهاد قبل أن تراه بالعين.
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
