import { useState, useMemo } from "react";
import {
  Scissors,
  Apple,
  Leaf,
  Scale,
  RotateCcw,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

// قاعدة التفاح: نحو 40-50 ورقة لكل ثمرة واحدة (قيمة وسطية 45 ورقة/ثمرة)
const SUGAR_PER_LEAF = 5;
const MIN_LEAVES_PER_FRUIT = 40;
const MAX_LEAVES_PER_FRUIT = 50;
const TARGET_LEAVES_PER_FRUIT = 45;
const FRUIT_MIN_NEED = SUGAR_PER_LEAF * MIN_LEAVES_PER_FRUIT; // الحد الأدنى للاحتياج (200 وحدة)

export const SourceSinkBalance = () => {
  const [leafCount, setLeafCount] = useState(450);
  const [fruitCount, setFruitCount] = useState(10);

  // === ميزانية الكربون (نسبية تعليمية) ===
  // كل ورقة تنتج SUGAR_PER_LEAF وحدات سكر نسبية
  // كل ثمرة تحتاج على الأقل 40 ورقة × 5 = FRUIT_MIN_NEED وحدة (القاعدة 40-50 ورقة/ثمرة)
  const totalSugar = leafCount * SUGAR_PER_LEAF; // source
  const requiredSugar = fruitCount * FRUIT_MIN_NEED; // sink (الحد الأدنى)
  const sugarPerFruit = fruitCount > 0 ? totalSugar / fruitCount : 0;
  const leavesPerFruit = fruitCount > 0 ? leafCount / fruitCount : 0;

  const isDeficit = totalSugar < requiredSugar;
  const isExcess = leavesPerFruit > MAX_LEAVES_PER_FRUIT;
  const surplus = totalSugar - requiredSugar;

  // حجم الثمرة ولونها (مؤشر نسبي حسب الأوراق المتاحة للثمرة)
  const fruitScale = Math.max(0.55, Math.min(1.3, leavesPerFruit / TARGET_LEAVES_PER_FRUIT));
  const fruitColor =
    leavesPerFruit < 30
      ? "#fde047"
      : leavesPerFruit < MIN_LEAVES_PER_FRUIT
        ? "#f97316"
        : "#dc2626";

  // مواضع ثابتة للأوراق والثمار (لا عشوائية تتغير مع كل إعادة رسم)
  const leafPositions = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const angle = (i / 30) * Math.PI * 2;
        const r = 30 + ((i * 7) % 20);
        return { cx: Math.cos(angle) * r, cy: Math.sin(angle) * r - 10 };
      }),
    [],
  );
  const fruitPositions = useMemo(
    () =>
      Array.from({ length: 15 }, (_, i) => {
        const angle = (i / 15) * Math.PI * 2 + 0.5;
        const r = 25 + ((i * 5) % 15);
        return { cx: Math.cos(angle) * r, cy: Math.sin(angle) * r + 10 };
      }),
    [],
  );

  const visibleLeaves = Math.min(30, Math.max(1, Math.round(leafCount / 15)));
  const ratioWidth = Math.min(180, Math.max(0, (leavesPerFruit / MAX_LEAVES_PER_FRUIT) * 180));

  const thinFruits = () => {
    setFruitCount((prev) => Math.max(1, prev - 2));
  };

  const reset = () => {
    setLeafCount(450);
    setFruitCount(10);
  };

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-emerald-200 dark:border-emerald-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        {/* ===== الهيدر ===== */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-2xl shadow-lg shadow-emerald-200/50">
              <Scale className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">ميزانية الكربون (Source-Sink)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">قاعدة التفاح: 40-50 ورقة لكل ثمرة</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              isDeficit
                ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/40 dark:border-red-700/60 dark:text-red-300"
                : isExcess
                  ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/40 dark:border-amber-700/60 dark:text-amber-300"
                  : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/40 dark:border-emerald-700/60 dark:text-emerald-300"
            )}
            animate={isDeficit ? { scale: [1, 1.03, 1] } : {}}
            transition={isDeficit ? { duration: 1.5, repeat: Infinity } : undefined}
          >
            {isDeficit ? "⚠ عجز كربوني" : isExcess ? "🍃 فائض أوراق" : "✅ توازن"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative">
            <svg
              viewBox="0 0 200 280"
              className="w-full h-full"
              role="img"
              aria-label={`رسم توضيحي لميزان الكربون: ${leafCount} ورقة و${fruitCount} ثمرة، بمعدل ${leavesPerFruit.toFixed(1)} ورقة لكل ثمرة`}
            >
              <title>ميزان بين مصدر الأوراق ومصرف الثمار</title>
              <defs>
                <radialGradient id="skyGradSrc" cx="50%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#f0fdf4" />
                  <stop offset="100%" stopColor="#d1fae5" />
                </radialGradient>
                <filter id="glowFruit">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="200" height="280" fill="url(#skyGradSrc)" rx="8" />

              {/* === الميزان (Scale) === */}
              <g transform="translate(100, 245)">
                {/* قاعدة الميزان */}
                <rect x="-4" y="-5" width="8" height="10" fill="#475569" rx="2" />
                <path d="M-60,0 L60,0" stroke="#475569" strokeWidth="4" strokeLinecap="round" />

                {/* كفة اليسار (المصدر = الأوراق) */}
                <path
                  d={isDeficit ? "M-60,0 Q-70,30 -90,0" : "M-60,0 Q-70,-10 -90,0"}
                  stroke="#475569"
                  strokeWidth="3"
                  fill="none"
                />
                <motion.g
                  animate={{ x: isDeficit ? -30 : -10, y: isDeficit ? 25 : -5 }}
                  transition={{ type: "spring", stiffness: 60 }}
                >
                  <Leaf size={14} className="text-emerald-500" x="-105" y="-10" />
                </motion.g>

                {/* كفة اليمين (المصرف = الثمار) */}
                <path
                  d={isDeficit ? "M60,0 Q70,-30 90,0" : "M60,0 Q70,10 90,0"}
                  stroke="#475569"
                  strokeWidth="3"
                  fill="none"
                />
                <motion.g
                  animate={{ x: isDeficit ? 30 : 10, y: isDeficit ? -25 : 5 }}
                  transition={{ type: "spring", stiffness: 60 }}
                >
                  <Apple size={14} className="text-red-500" x="95" y="-10" />
                </motion.g>
              </g>

              {/* === الشجرة (فوق) === */}
              {/* الجذع */}
              <rect x="90" y="130" width="20" height="70" fill="#78350f" rx="3" />

              {/* تاج الشجرة (الأوراق) */}
              <g transform="translate(100, 100)">
                {Array.from({ length: visibleLeaves }).map((_, i) => (
                  <circle
                    key={`leaf-${i}`}
                    cx={leafPositions[i].cx}
                    cy={leafPositions[i].cy}
                    r="8"
                    fill="#22c55e"
                    opacity="0.7"
                  />
                ))}

                {/* الثمار على الشجرة */}
                {Array.from({ length: Math.min(fruitCount, 15) }).map((_, i) => (
                  <circle
                    key={`fruit-${i}`}
                    cx={fruitPositions[i].cx}
                    cy={fruitPositions[i].cy}
                    r={isDeficit ? 4 : 6 * fruitScale}
                    fill={isDeficit ? "#fde047" : fruitColor}
                    filter="url(#glowFruit)"
                  />
                ))}
              </g>

              {/* مؤشر النسبة */}
              <g transform="translate(10, 260)">
                <rect x="0" y="0" width="180" height="6" rx="3" fill="#e2e8f0" />
                <rect
                  x="0" y="0" width={ratioWidth} height="6" rx="3"
                  fill={isDeficit ? "#ef4444" : isExcess ? "#f59e0b" : "#22c55e"}
                />
              </g>

              {/* تسميات */}
              <text x="30" y="230" fontSize="10" fill="#16a34a" fontWeight="bold" textAnchor="middle">مصدر</text>
              <text x="170" y="230" fontSize="10" fill="#dc2626" fontWeight="bold" textAnchor="middle">مصرف</text>
            </svg>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Slider
                label="عدد الأوراق (المصدر)"
                value={leafCount}
                min={50}
                max={600}
                step={10}
                unit="ورقة"
                color="emerald"
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setLeafCount(Number.isFinite(v) ? Math.min(600, Math.max(50, v)) : 450);
                }}
              />
              <Slider
                label="عدد الثمار (المصرف)"
                value={fruitCount}
                min={1}
                max={25}
                unit="ثمرة"
                color="rose"
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setFruitCount(Number.isFinite(v) ? Math.min(25, Math.max(1, Math.round(v))) : 10);
                }}
              />
            </div>

            {/* الميزانية الرقمية */}
            <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-600 dark:text-slate-400 font-bold">أوراق لكل ثمرة</span>
                <span className={cn("font-mono font-black text-2xl", isDeficit ? "text-red-600 dark:text-red-400" : isExcess ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400")}>
                  {leavesPerFruit.toFixed(1)}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden relative">
                <motion.div
                  className={`h-full rounded-full ${isDeficit ? "bg-red-500" : isExcess ? "bg-amber-500" : "bg-emerald-500"}`}
                  animate={{ width: `${Math.min((leavesPerFruit / MAX_LEAVES_PER_FRUIT) * 100, 100)}%` }}
                  transition={{ type: "spring", stiffness: 60 }}
                />
                <div className="absolute top-0 bottom-0 border-l border-dashed border-slate-700/50" style={{ left: `${(MIN_LEAVES_PER_FRUIT / MAX_LEAVES_PER_FRUIT) * 100}%` }} />
              </div>
              <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                <span>0</span>
                <span>القاعدة: {MIN_LEAVES_PER_FRUIT}-{MAX_LEAVES_PER_FRUIT} ورقة/ثمرة</span>
                <span>{MAX_LEAVES_PER_FRUIT}+</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mt-2">
                <span>محتاج (حد أدنى): {requiredSugar}</span>
                <span>متاح: {totalSugar}</span>
                <span>{isDeficit ? `عجز: ${-surplus}` : `فائض: ${surplus}`}</span>
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                سكر متاح/ثمرة: {sugarPerFruit.toFixed(0)} وحدة نسبية (مؤشر تعليمي، وليس قياس Brix مباشراً)
              </div>
            </div>

            {/* زر الخف السريع */}
            <button
              onClick={thinFruits}
              className="w-full py-3 bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-bold transition-all active:scale-[0.97] shadow-lg flex items-center justify-center gap-2"
            >
              <Scissors size={18} /> خف الثمار (أزل 2)
            </button>
            <button
              onClick={reset}
              className="w-full py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} /> إعادة الضبط
            </button>

            {/* التشخيص */}
            <motion.div
              key={`ss-${leafCount}-${fruitCount}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isDeficit ? (
                <Alert type="danger" title="🚨 عجز كربوني — خفّف الثمار">
                  {leafCount} ورقة تنتج {totalSugar} وحدة، والحد الأدنى لـ{fruitCount} ثمرة هو {requiredSugar} وحدة
                  (40 ورقة/ثمرة). النسبة الحالية {leavesPerFruit.toFixed(1)} ورقة/ثمرة — أقل من 40.
                  الاحتياجات تتجاوز الإنتاج؛ الثمار أصغر وأقل سكراً/لوناً.
                  استخدم المقص لخف الثمار — إزالة ثمرتين ترفع النسبة إلى {((leafCount) / Math.max(fruitCount - 2, 1)).toFixed(1)} ورقة/ثمرة.
                </Alert>
              ) : isExcess ? (
                <Alert type="warning" title="🍃 فائض أوراق — أكثر من 50 ورقة/ثمرة">
                  النسبة {leavesPerFruit.toFixed(1)} ورقة/ثمرة، أعلى من نطاق 40-50 للتفاح.
                  الفائض قد يوجّه إلى النمو الخضري؛ الثمار لن تصبح «عملاقة» تلقائياً لأن الحجم له حدود وراثية
                  ويتأثر بالماء والكالسيوم والحمل. قد تحتاج خفاً أخف في العام القادم.
                </Alert>
              ) : (
                <Alert type="success" title="✅ توازن ضمن قاعدة 40-50 ورقة/ثمرة">
                  {leafCount} ورقة و{fruitCount} ثمرة = {leavesPerFruit.toFixed(1)} ورقة/ثمرة.
                  هذا ضمن قاعدة التفاح (40-50 ورقة/ثمرة) ويمنح نحو {sugarPerFruit.toFixed(0)} وحدة سكر نسبية لكل ثمرة.
                  تذكّر أن المؤشر تعليمي: الاستجابة الفعلية تتأثر بالصنف والضوء والماء والحمل وبمصادر/مصارف أخرى (النمو الخضري والجذور).
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
