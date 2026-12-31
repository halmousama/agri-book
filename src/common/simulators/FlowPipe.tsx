import { useState } from "react";
import { Pipette, Gauge, Droplets } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

const FLOW_RATE_L_S = 5; // تدفق ثابت 5 لتر/ث = 0.005 م³/ث
const HAZEN_C = 140; // أنابيب بلاستيكية (PVC/PE)
const MAX_HEAD_LOSS_DISPLAY = 1000; // حد عرض منطقي (م/100م) خارج نطاق المعادلة الموثوق

const formatHeadLoss = (h: number) => {
  if (!Number.isFinite(h)) return MAX_HEAD_LOSS_DISPLAY.toLocaleString("en-US");
  const clamped = Math.min(h, MAX_HEAD_LOSS_DISPLAY);
  return clamped >= 100
    ? Math.round(clamped).toLocaleString("en-US")
    : clamped.toFixed(1);
};

export const FlowPipe = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [width, setWidth] = useState(50);

  // معادلة الاستمرارية: Q = A × v  ⇒  v = Q / A، حيث A = π d² / 4
  const diameterM = width / 1000;
  const areaM2 = (Math.PI * diameterM * diameterM) / 4;
  const areaMm2 = areaM2 * 1e6;
  const flowRate = FLOW_RATE_L_S;
  const velocity = (FLOW_RATE_L_S / 1000) / areaM2; // م/ث

  // فقد الضغط بالاحتكاك (Hazen–Williams) لكل 100 م — يتزايد بشدة مع صغر القطر (~1/d^4.87)
  const flowM3S = FLOW_RATE_L_S / 1000;
  const headLossPer100m =
    (10.67 * Math.pow(flowM3S, 1.852)) /
    (Math.pow(HAZEN_C, 1.852) * Math.pow(diameterM, 4.87)) *
    100;

  const isFast = velocity > 2.5;
  const isSlow = velocity < 0.8;
  const headLossOutOfRange =
    !Number.isFinite(headLossPer100m) || headLossPer100m > MAX_HEAD_LOSS_DISPLAY;
  const animDuration = Math.max(0.4, 3 / Math.max(velocity, 0.3));

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-cyan-200 dark:border-cyan-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-2xl shadow-lg shadow-cyan-200/50">
              <Pipette className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">مختبر الجريان (الأنابيب)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">علاقة قطر الأنبوب بسرعة التدفق وحجم الجريان</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              isFast
                ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300"
                : isSlow
                  ? "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300"
                  : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-700 dark:text-emerald-300"
            )}
          >
            {isFast ? "🚀 سرعة عالية — احتكاك شديد" : isSlow ? "🐢 سرعة منخفضة — أنبوب واسع (فقد ضغط أقل)" : "✓ سرعة ضمن النطاق التصميمي"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <div className="absolute inset-3 rounded-2xl overflow-hidden border-4 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-inner">
              <svg viewBox="0 0 400 200" className="w-full h-full" role="img" aria-label="رسم يوضح تدفق الماء وسرعة الجريان داخل أنبوب متغير القطر">
                <defs>
                  <linearGradient id="pipeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#94a3b8" />
                    <stop offset="50%" stopColor={isDark ? "#475569" : "#cbd5e1"} />
                    <stop offset="100%" stopColor="#94a3b8" />
                  </linearGradient>
                  <linearGradient id="waterGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.6" />
                    <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.6" />
                  </linearGradient>
                  <filter id="flowGlow">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Pipe body */}
                <path
                  d={`M0,25 L100,25 L150,${75 - width / 2} L250,${75 - width / 2} L300,25 L400,25 L400,125 L300,125 L250,${75 + width / 2} L150,${75 + width / 2} L100,125 L0,125 Z`}
                  fill="url(#pipeGrad)"
                  opacity="0.3"
                />

                {/* Pipe borders */}
                <path
                  d={`M0,25 L100,25 L150,${75 - width / 2} L250,${75 - width / 2} L300,25 L400,25`}
                  stroke="#475569" strokeWidth="4" fill="none"
                />
                <path
                  d={`M0,125 L100,125 L150,${75 + width / 2} L250,${75 + width / 2} L300,125 L400,125`}
                  stroke="#475569" strokeWidth="4" fill="none"
                />

                {/* Water in pipe */}
                <path
                  d={`M0,50 L100,50 L150,${75 - width / 4} L250,${75 - width / 4} L300,50 L400,50 L400,100 L300,100 L250,${75 + width / 4} L150,${75 + width / 4} L100,100 L0,100 Z`}
                  fill="url(#waterGrad)"
                  opacity="0.4"
                />

                {/* Flow particles */}
                <AnimatePresence>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <motion.circle
                      key={`particle-${i}`}
                      r={3 + (i % 3)}
                      fill={i % 2 === 0 ? "#0ea5e9" : "#06b6d4"}
                      filter="url(#flowGlow)"
                      initial={{ x: 20, y: 75 }}
                      animate={{
                        x: [20, 120, 200, 280, 380],
                        y: (() => {
                          const mid = (75 - width / 4 + 75 + width / 4) / 2;
                          return [mid, mid, 75, mid, mid];
                        })(),
                      }}
                      transition={{
                        duration: animDuration + i * 0.15,
                        repeat: Infinity,
                        delay: i * 0.12,
                        ease: "linear",
                      }}
                    />
                  ))}
                </AnimatePresence>

                {/* Velocity arrow */}
                <g transform="translate(200, 160)">
                  <motion.g animate={{ x: isFast ? [-5, 5, -5] : [0] }} transition={{ duration: 0.5, repeat: isFast ? Infinity : 0 }}>
                    <polygon points="0,-8 10,0 0,8" fill="#0ea5e9" />
                    <text x="15" y="4" fontSize="10" fontWeight="bold" fill={isDark ? "#e2e8f0" : "#0f172a"}>السرعة: {velocity.toFixed(1)} م/ث</text>
                  </motion.g>
                </g>

                {/* Width scale indicator */}
                <g transform="translate(150, 175)">
                  <line x1="0" y1="0" x2="100" y2="0" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 2" />
                  <text x="50" y="14" textAnchor="middle" fontSize="8" fill={isDark ? "#94a3b8" : "#64748b"}>قطر: {width} mm</text>
                </g>
              </svg>
            </div>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="قطر الأنبوب (الوسط)"
              value={width}
              min={10}
              max={100}
              unit="mm"
              color={isFast ? "rose" : isSlow ? "blue" : "emerald"}
              onChange={(e) => setWidth(Number(e.target.value))}
            />

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-cyan-50 rounded-xl p-3 border border-cyan-200 dark:bg-cyan-900/30 dark:border-cyan-800">
                <div className="text-[10px] font-bold text-cyan-800 flex items-center gap-1.5 dark:text-cyan-200">
                  <Gauge size={12} /> سرعة التدفق
                </div>
                <div className={cn("text-xl font-black font-mono", isFast ? "text-red-700 dark:text-red-300" : "text-cyan-700 dark:text-cyan-300")}>
                  {velocity.toFixed(1)} م/ث
                </div>
                <div className="w-full h-1.5 bg-cyan-200 rounded-full mt-1 overflow-hidden dark:bg-cyan-900/40">
                  <motion.div
                    className={cn("h-full rounded-full", isFast ? "bg-red-500" : "bg-cyan-500")}
                    animate={{ width: `${Math.min(100, (velocity / 3) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 40 }}
                  />
                </div>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 border border-blue-200 dark:bg-blue-900/30 dark:border-blue-800">
                <div className="text-[10px] font-bold text-blue-800 flex items-center gap-1.5 dark:text-blue-200">
                  <Droplets size={12} /> التدفق (ثابت) ومساحة المقطع
                </div>
                <div className="text-xl font-black font-mono text-blue-700 dark:text-blue-300">{flowRate} L/s</div>
                <div className="text-[10px] font-bold text-blue-700 mt-0.5 dark:text-blue-300">
                  A = πd²/4 = {areaMm2.toFixed(0)} مم²
                </div>
                <div className="w-full h-1.5 bg-blue-200 rounded-full mt-1 overflow-hidden dark:bg-blue-900/40">
                  <motion.div
                    className="h-full rounded-full bg-blue-500"
                    animate={{ width: `${Math.min(100, (areaMm2 / 7854) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 40 }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white rounded-xl p-3 border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">فقد الضغط بالاحتكاك</div>
                <div className={cn("text-lg font-black font-mono", isFast ? "text-red-700 dark:text-red-300" : "text-slate-700 dark:text-slate-200")}>
                  {headLossOutOfRange ? "> " : "≈ "}{formatHeadLoss(headLossPer100m)} م / 100 م
                  {headLossOutOfRange && <span className="block text-[10px] font-bold text-red-700 dark:text-red-300">خارج نطاق العرض الموثوق</span>}
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">النطاق التصميمي لسرعة الري</div>
                <div className="text-lg font-black font-mono text-emerald-700 dark:text-emerald-300">0.8–2.5 م/ث</div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-cyan-700 to-blue-700 text-white p-4 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold opacity-90">معادلة الاستمرارية Q = A × v:</span>
                <span className="text-sm font-black">{isFast ? "قطر أصغر ← مساحة أقل ← سرعة أعلى" : isSlow ? "قطر أكبر ← مساحة أكبر ← سرعة أقل" : "توازن بين المساحة والسرعة"}</span>
              </div>
              <p className="text-[10px] mt-1 opacity-90">وبرنولي: حيث تزيد السرعة ينخفض الضغط الساكن.</p>
            </div>

            <motion.div
              key={`flow-${width}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isFast ? (
                <Alert type="warning" title="🚀 سرعة عالية — فقد ضغط واحتكاك شديدان">
                  القطر {width} مم عند تدفق ثابت {flowRate} لتر/ث يعطي سرعة {velocity.toFixed(1)} م/ث، لأن مساحة المقطع A = πd²/4 = {areaMm2.toFixed(0)} مم² صغيرة (معادلة الاستمرارية Q = A×v).
                  الاحتكاك {headLossOutOfRange ? "يتجاوز" : "يفقد نحو"} {formatHeadLoss(headLossPer100m)} م من الضغط لكل 100 م — السرعات فوق 2.5 م/ث تسبب تآكلاً ومطرقة مائية. مناسب للرشّ القصير فقط.
                </Alert>
              ) : isSlow ? (
                <Alert type="info" title="🐢 سرعة منخفضة — أنبوب واسع">
                  القطر {width} مم يعطي مساحة مقطع {areaMm2.toFixed(0)} مم² وسرعة {velocity.toFixed(1)} م/ث فقط. التدفق نفسه ثابت ({flowRate} لتر/ث)؛ الأنبوب الأوسع لا يزيد حجم التدفق إذا كان المصدر ثابتاً، لكنه يقلل فقد الضغط إلى نحو {formatHeadLoss(headLossPer100m)} م/100 م ويحمي من الترسيب. ممتاز للخطوط الرئيسية.
                </Alert>
              ) : (
                <Alert type="success" title="✅ سرعة ضمن النطاق التصميمي">
                  القطر {width} مم عند {flowRate} لتر/ث يعطي سرعة {velocity.toFixed(1)} م/ث (A = {areaMm2.toFixed(0)} مم²)، وفقد ضغط نحو {formatHeadLoss(headLossPer100m)} م لكل 100 م. هذا نطاق جيد لشبكات الري (0.8–2.5 م/ث) — سرعة كافية مع احتكاك مقبول.
                </Alert>
              )}
            </motion.div>

            {headLossOutOfRange && (
              <Alert type="danger" title="⚠️ خارج النطاق الموثوق لمعادلة هازن–ويليامز">
                القطر {width} مم عند تدفق {flowRate} لتر/ث يعطي سرعة {velocity.toFixed(1)} م/ث (نحو {Math.round(velocity * 3.6)} كم/س) وفقد ضغط هائل يتجاوز {MAX_HEAD_LOSS_DISPLAY.toLocaleString("en-US")} م لكل 100 م. القيم المعروضة مقيّدة عند حد العرض؛ هذا القطر خارج النطاق العملي للأنابيب، استخدم قطراً أكبر (عادة 5 سم أو أكثر للخطوط الرئيسية) لتبقى السرعة ضمن 0.8–2.5 م/ث.
              </Alert>
            )}

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs text-slate-500 text-center dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-400">
              💡 الاستمرارية: Q = A × v. لتدفق ثابت، تضييق الأنبوب يرفع السرعة ويخفض الضغط؛ وفقد الضغط بالاحتكاك يتزايد بشدة مع صغر القطر (~1/d⁴·⁸⁷). برنولي يفسر انخفاض الضغط مقابل زيادة السرعة.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
