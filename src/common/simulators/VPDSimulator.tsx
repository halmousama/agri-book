import { useState } from "react";
import { Wind, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { VPD } from "../science/constants.ts";
import { classifyVpd, vpdKpa } from "../science/models.ts";

export const VPDSimulator = () => {
  const [temperature, setTemperature] = useState(28);
  const [humidity, setHumidity] = useState(50);

  // === الفيزياء الحقيقية لـ VPD ===
  const vpd = vpdKpa(temperature, humidity);
  const vpdClass = classifyVpd(vpd);

  const isVeryLow = vpdClass === "veryLow";
  const isLow = vpd < VPD.low;
  const isOptimal = vpdClass === "optimal";
  const isWarning = vpdClass === "warning";
  const isCritical = vpdClass === "critical";

  // مؤشر نسبي تقديري: ينخفض تدريجياً عند VPD المنخفض أو المرتفع جداً
  let photosynthesisEff = 100;
  if (vpd < VPD.optimalMin) {
    photosynthesisEff = 60 + (vpd / VPD.optimalMin) * 40;
  } else if (vpd > VPD.optimalMax) {
    photosynthesisEff = Math.max(20, 100 - (vpd - VPD.optimalMax) * 25);
  }

  const stomataClosed = isCritical;
  const gaugePercent = Math.min(100, Math.max(0, (vpd / VPD.scaleMax) * 100));

  const reset = () => {
    setTemperature(28);
    setHumidity(50);
  };

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-cyan-200 dark:border-cyan-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-200/10 dark:bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-teal-200/10 dark:bg-teal-500/5 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        {/* ===== الهيدر ===== */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-2xl shadow-lg shadow-cyan-200/50">
              <Wind className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">عجز الضغط البخاري — VPD</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">محرك النتح: الفرق بين رطوبة الورقة والهواء</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-4 py-1.5 rounded-xl font-mono font-black text-lg border-2",
              isCritical
                ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/40 dark:border-red-700/60 dark:text-red-300"
                : isOptimal
                  ? "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/40 dark:border-emerald-700/60 dark:text-emerald-300"
                  : "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/40 dark:border-amber-700/60 dark:text-amber-300"
            )}
            animate={isCritical ? { scale: [1, 1.03, 1] } : {}}
            transition={isCritical ? { duration: 1.5, repeat: Infinity } : undefined}
          >
            {vpd.toFixed(2)} kPa
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative">
            <svg
              viewBox="0 0 200 300"
              className="w-full h-full"
              role="img"
              aria-label={`رسم توضيحي لنبتة في الدفيئة عند VPD ${vpd.toFixed(2)} كيلوباسكال`}
            >
              <title>أثر عجز الضغط البخاري على النبات والثغور</title>
              <defs>
                <linearGradient id="vpdSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ecfeff" />
                  <stop offset="100%" stopColor="#f0fdf4" />
                </linearGradient>
                <filter id="stomataGlowVPD">
                  <feGaussianBlur stdDeviation="1.5" />
                </filter>
              </defs>

              <rect width="200" height="300" fill="url(#vpdSky)" rx="8" />

              {/* سقف الدفيئة */}
              <rect x="15" y="10" width="170" height="6" rx="3" fill="#cbd5e1" opacity="0.6" />
              <text x="100" y="8" textAnchor="middle" fontSize="8" fill="#475569">الدفيئة</text>

              {/* أصيص التربة */}
              <rect x="40" y="220" width="120" height="50" rx="8" fill="#78350f" opacity="0.8" />

              {/* الساق */}
              <path d="M100,220 L100,100" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" />

              {/* الأوراق (تذبل عند VPD مرتفع) */}
              <motion.g
                animate={{ rotate: isCritical ? -25 : isWarning ? -10 : 0, scale: isCritical ? 0.7 : 1 }}
                style={{ originX: "100px", originY: "200px" }}
                transition={{ type: "spring", stiffness: 50 }}
              >
                <path d="M100,160 Q150,130 160,170 Q130,190 100,180" fill={stomataClosed ? "#fde047" : "#22c55e"} />
                <path d="M100,130 Q50,100 40,140 Q70,160 100,150" fill={stomataClosed ? "#fde047" : "#22c55e"} />
                <path d="M100,100 Q130,60 100,30 Q70,60 100,100" fill={stomataClosed ? "#fde047" : "#22c55e"} />
              </motion.g>

              {/* الثغور (Stomata) */}
              <g transform="translate(100, 100)">
                <path
                  d={stomataClosed ? "M-8,0 L8,0" : "M-12,-6 L12,-6"}
                  stroke={stomataClosed ? "#dc2626" : "#16a34a"}
                  strokeWidth="3"
                />
                <path
                  d={stomataClosed ? "M-8,0 Q-14,0 -8,0 M8,0 Q14,0 8,0" : "M-12,-6 Q-18,-12 -12,-6 M12,-6 Q18,-12 12,-6"}
                  fill="#22d3ee"
                />
              </g>

              {/* بخار الماء في الأجواء المثلى */}
              {isOptimal && (
                <g opacity="0.3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <motion.circle
                      key={`vapor-${i}`}
                      cx={60 + i * 20}
                      cy={40 + Math.sin(i) * 10}
                      r="3"
                      fill="#67e8f9"
                      animate={{ y: [0, -20], opacity: [0.3, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    />
                  ))}
                </g>
              )}

              {/* مؤشر VPD */}
              <g transform="translate(10, 274)">
                <rect x="0" y="0" width="180" height="6" rx="3" fill="#e2e8f0" />
                <rect
                  x="0" y="0" width={Math.max(0, Math.min(180, gaugePercent * 1.8))} height="6" rx="3"
                  fill={isCritical ? "#ef4444" : isWarning ? "#f59e0b" : isOptimal ? "#22c55e" : "#3b82f6"}
                />
              </g>

              <text x="100" y="294" textAnchor="middle" fontSize="9" fontWeight="bold" fill={stomataClosed ? "#dc2626" : isLow ? "#2563eb" : "#16a34a"}>
                {stomataClosed ? "⚠ الثغور تضيق/تغلق جزئياً" : isLow ? "🌫 VPD منخفض — نتح محدود" : isWarning ? "⚠ طلب ماء مرتفع" : "🌿 ثغور مفتوحة"}
              </text>
            </svg>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="درجة الحرارة"
              value={temperature}
              min={10}
              max={45}
              unit="°C"
              color={temperature > 35 ? "rose" : temperature > 28 ? "amber" : "blue"}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTemperature(Number.isFinite(v) ? Math.min(45, Math.max(10, v)) : 28);
              }}
            />
            <Slider
              label="الرطوبة النسبية (RH)"
              value={humidity}
              min={10}
              max={100}
              unit="%"
              color={humidity < 30 ? "rose" : humidity < 50 ? "amber" : "blue"}
              onChange={(e) => {
                const v = Number(e.target.value);
                setHumidity(Number.isFinite(v) ? Math.min(100, Math.max(10, v)) : 50);
              }}
            />

            <button
              onClick={reset}
              className="w-full py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} /> إعادة الضبط
            </button>

            {/* مقياس VPD البصري */}
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">VPD (kPa)</span>
                <div className="flex gap-2 text-[10px] font-bold" dir="ltr">
                  <span className="text-blue-700 dark:text-blue-300">منخفض</span>
                  <span className="text-emerald-700 dark:text-emerald-300">مثالي</span>
                  <span className="text-amber-700 dark:text-amber-300">تحذير</span>
                  <span className="text-red-700 dark:text-red-300">خطر</span>
                </div>
              </div>
              <div className="w-full h-4 rounded-full bg-gradient-to-r from-blue-400 via-emerald-400 via-amber-400 to-red-500 relative" dir="ltr">
                <div
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full border-2 border-slate-400 shadow-md transition-[left] duration-300 ease-out"
                  style={{ left: `${gaugePercent}%` }}
                />
                <div className="absolute top-0 bottom-0 border-l-2 border-dashed border-white" style={{ left: `${(VPD.optimalMin / VPD.scaleMax) * 100}%` }} />
                <div className="absolute top-0 bottom-0 border-r-2 border-dashed border-white" style={{ left: `${(VPD.optimalMax / VPD.scaleMax) * 100}%` }} />
              </div>
              <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400 mt-1" dir="ltr">
                <span>0 kPa</span>
                <span className="text-emerald-700 dark:text-emerald-300 font-bold">0.8-1.2</span>
                <span>3 kPa</span>
              </div>
            </div>

            {/* التشخيص */}
            <motion.div
              key={`vpd-${vpd.toFixed(1)}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isCritical ? (
                <Alert type="danger" title={`🚨 إجهاد جوي: VPD مرتفع جداً (${vpd.toFixed(2)} kPa)`}>
                  الطلب على الماء {vpd.toFixed(2)} kPa. تضيق الثغور غالباً أو تغلق جزئياً/كلياً
                  لحماية النبات من الجفاف، فينخفض التمثيل الضوئي (مؤشر نسبي {Math.round(photosynthesisEff)}%)
                  والامتصاص بشدة — لكن التوقف ليس تاماً دائماً. قلّل الحرارة بالإظلال/التبريد أو ارفع الرطوبة بالتغيم، وزد الري بحذر.
                </Alert>
              ) : isWarning ? (
                <Alert type="warning" title={`⚠ VPD مرتفع (${vpd.toFixed(2)} kPa) — طلب ماء عالٍ`}>
                  الجو يمتص رطوبة النبات بمعدل مرتفع ({vpd.toFixed(2)} kPa). قد تبدأ الثغور بالضيق تدريجياً
                  ويزداد الإجهاد إن لم يكف الري؛ التمثيل الضوئي النسبي {Math.round(photosynthesisEff)}%. راقب المحصول والماء.
                </Alert>
              ) : isOptimal ? (
                <Alert type="success" title={`✅ نطاق مرجعي مناسب (${vpd.toFixed(2)} kPa)`}>
                  VPD بين 0.8 و 1.2 kPa — نطاق مرجعي شائع لمعظم الخضروات الورقية في الدفيئات، مع نتح متوازن
                  وامتصاص جيد (مؤشر نسبي {Math.round(photosynthesisEff)}%). يختلف الأمثل حسب المحصول والمرحلة وشدة الضوء.
                </Alert>
              ) : isVeryLow ? (
                <Alert type="info" title={`ℹ VPD منخفض جداً (${vpd.toFixed(2)} kPa) — هواء شبه مشبع`}>
                  الرطوبة عالية جداً. يقلّ النتح ويتقلص نقل الكالسيوم وبعض العناصر مع الماء، وقد يضعف الامتصاص
                  لكنه لا يتوقف تماماً. خطر الأمراض الفطرية مرتفع. هوِّ إذا كان الهواء الخارجي أكثر جفافاً، أو ارفع الحرارة قليلاً.
                </Alert>
              ) : (
                <Alert type="info" title={`ℹ VPD منخفض (${vpd.toFixed(2)} kPa) — تحت النطاق المرجعي`}>
                  الرطوبة مرتفعة نسبياً فيقلّ النتح ({Math.round(photosynthesisEff)}% مؤشر نسبي).
                  ليس «انعداماً» للنتح أو الامتصاص، لكنه قد يزيد خطر الأمراض الفطرية ويقلل نقل الكالسيوم.
                  حسّن التهوية/الحركة الهوائية إن كان الهواء الخارجي أكثر جفافاً.
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
