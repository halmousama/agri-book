import { useState } from "react";
import { CloudFog, Droplets } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

export const StateChange = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [heat, setHeat] = useState(20); // 0°C -> 100°C (عند الضغط الجوي القياسي)

  // عدد الجزيئات المتطايرة (البخار) يزداد مع الحرارة
  const steamCount = heat > 0 ? Math.floor((heat / 100) * 20) : 0;

  // لون الماء (أزرق بارد -> أحمر ساخن)
  const waterColor = heat >= 100 ? "#ef4444" : (heat >= 50 ? "#f59e0b" : "#3b82f6");

  // الماء النقي عند الضغط الجوي القياسي: يتجمد/ينصهر عند 0°م ويغلي عند 100°م
  const isFrozen = heat <= 0;
  const isBoiling = heat >= 100;
  const isEvaporating = heat > 0 && heat < 100; // التبخر يحدث في كل درجات الحرارة السائلة
  const isActiveEvaporation = isEvaporating && heat >= 30;
  const showCondensation = heat >= 30;

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-cyan-200 dark:border-cyan-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-blue-200/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        {/* ===== الهيدر ===== */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl shadow-lg shadow-cyan-200/50">
              <CloudFog className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">مختبر التبخر — حالات الماء</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">صلب ↔ سائل ↔ غاز — دورة الماء في الطبيعة</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              isBoiling
                ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300"
                : isEvaporating
                  ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/30 dark:border-amber-700 dark:text-amber-300"
                  : "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300"
            )}
            animate={isBoiling ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {isFrozen
              ? "❄ متجمد (صلب)"
              : isBoiling
                ? "♨ غليان (بخار)"
                : isActiveEvaporation
                  ? "💧 تبخر نشط"
                  : "🌊 سائل — تبخر بطيء"}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative">
            <svg viewBox="0 0 200 280" className="w-full h-full" role="img" aria-label="رسم يوضح حالات الماء صلبة وسائلة وغازية وتكثف البخار على السطح البارد">
              <defs>
                <linearGradient id="waterGradState" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={waterColor} stopOpacity="0.6" />
                  <stop offset="100%" stopColor={waterColor} stopOpacity="0.3" />
                </linearGradient>
                <filter id="steamBlur">
                  <feGaussianBlur stdDeviation="3" />
                </filter>
              </defs>

              <rect width="200" height="280" fill={isDark ? "#0f172a" : "#f8fafc"} rx="8" />

              {/* الغطاء الزجاجي (السقف) */}
              <rect x="20" y="10" width="160" height="8" rx="4" fill={isDark ? "#475569" : "#cbd5e1"} opacity="0.8" />
              <text x="100" y="8" textAnchor="middle" fontSize="7" fill={isDark ? "#94a3b8" : "#64748b"} fontWeight="bold">سقف بارد (تكثف)</text>

              {/* قطرات التكثف على السقف */}
              <AnimatePresence>
                {showCondensation && (
                  <g>
                    {[40, 80, 120, 160].map((x, i) => (
                      <motion.g key={`drop-${i}`}>
                        <Droplets
                          size={10}
                          x={x}
                          y={16}
                          className="text-blue-700 dark:text-blue-300"
                          style={{ animationDelay: `${i * 0.5}s` }}
                        />
                      </motion.g>
                    ))}
                  </g>
                )}
              </AnimatePresence>

              {/* بخار الماء (جزيئات متحركة) */}
              <AnimatePresence>
                {Array.from({ length: steamCount }).map((_, i) => {
                  const x = 40 + ((i * 53) % 120);
                  const riseTo = 60 + ((i * 29) % 40);
                  return (
                    <motion.circle
                      key={`steam-${i}`}
                      r="4"
                      fill="white"
                      opacity="0.5"
                      filter="url(#steamBlur)"
                      initial={{ x, y: 200, opacity: 0.4 }}
                      animate={{
                        y: [200, riseTo],
                        x,
                        opacity: [0.5, 0],
                      }}
                      transition={{
                        duration: 2 + (i % 5) * 0.4,
                        repeat: Infinity,
                        delay: (i % 4) * 0.5,
                        ease: "easeOut",
                      }}
                    />
                  );
                })}
              </AnimatePresence>

              {/* الماء السائل أو الجليد (القاع) */}
              {isFrozen ? (
                <g>
                  <rect x="34" y="196" width="132" height="78" rx="6" fill={isDark ? "#075985" : "#bae6fd"} stroke="#7dd3fc" strokeWidth="2" />
                  <path d="M50,215 L70,205 L90,215 L110,205 L130,215 L150,205" stroke={isDark ? "#0c4a6e" : "#e0f2fe"} strokeWidth="2" fill="none" />
                  <text x="100" y="240" textAnchor="middle" fontSize="10" fill={isDark ? "#7dd3fc" : "#0369a1"} fontWeight="bold">جليد صلب</text>
                </g>
              ) : (
                <>
                  <motion.rect
                    x="30"
                    y={200}
                    width="140"
                    height={80}
                    rx="6"
                    fill="url(#waterGradState)"
                    animate={{ fill: waterColor }}
                    transition={{ duration: 0.5 }}
                  />
                  <text x="100" y={240} textAnchor="middle" fontSize="10" fill="white" fontWeight="bold" opacity="0.8">
                    {isBoiling ? "بخار (غاز) — غليان" : "ماء سائل"}
                  </text>
                </>
              )}

              {/* فقاعات الغليان */}
              <AnimatePresence>
                {isBoiling && (
                  <g>
                    {[60, 90, 120, 150].map((x, i) => (
                      <motion.circle
                        key={`bub-${i}`}
                        cx={x}
                        cy={200}
                        r="3"
                        fill="white"
                        opacity="0.6"
                        animate={{ y: [0, -30, -50], opacity: [0.6, 0.3, 0] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </g>
                )}
              </AnimatePresence>

              {/* مصدر الحرارة (نار/شمس) في القاع */}
              <motion.rect
                x="60"
                y="258"
                width="80"
                height="8"
                rx="4"
                fill="#ef4444"
                opacity={heat / 100}
                animate={{ opacity: heat / 100 }}
                transition={{ duration: 0.3 }}
              />
              <motion.rect
                x="65"
                y="262"
                width="70"
                height="4"
                rx="2"
                fill="#f59e0b"
                opacity={heat > 50 ? (heat - 50) / 50 : 0}
                animate={{ opacity: heat > 50 ? (heat - 50) / 50 : 0 }}
              />

              {/* مؤشر الحالة */}
              <g transform="translate(10, 250)">
                <rect x="0" y="0" width="180" height="6" rx="3" fill={isDark ? "#334155" : "#e2e8f0"} />
                <rect
                  x="0" y="0" height="6" rx="3"
                  width={(heat / 100) * 180}
                  fill={isBoiling ? "#ef4444" : isActiveEvaporation ? "#f59e0b" : "#3b82f6"}
                />
                <text x="90" y="-4" textAnchor="middle" fontSize="6" fill={isDark ? "#94a3b8" : "#64748b"}>{heat}°C</text>
              </g>
            </svg>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <Slider
              label="الحرارة (الطاقة)"
              value={heat}
              min={0}
              max={100}
              unit="°C"
              color={heat >= 100 ? "rose" : heat >= 50 ? "amber" : "blue"}
              onChange={(e) => setHeat(Number(e.target.value))}
            />

            <div className="flex justify-between text-[10px] text-slate-400 font-medium -mt-2 px-1 dark:text-slate-400">
              <span className="text-blue-700 dark:text-blue-300">❄ 0°م تجمد</span>
              <span className="text-amber-700 dark:text-amber-300">☀ تبخر بينهما</span>
              <span className="text-red-700 dark:text-red-300">♨ 100°م غليان</span>
            </div>

            {/* التشخيص */}
            <motion.div
              key={`state-${heat}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isFrozen ? (
                <Alert type="info" title="❄ تجمد — ماء صلب (جليد)">
                  الحرارة {heat}°م: الماء في حالة صلبة. عند الضغط الجوي القياسي يتجمد الماء
                  النقي عند 0°م، وتثبت الحرارة أثناء التجمد/الانصهار رغم سحب الطاقة
                  (حرارة كامنة). في المزرعة، الصقيع يضر الأنسجة الرطبة ويجب تغطية المحاصيل
                  أو ري التربة قبل الليلة الباردة.
                </Alert>
              ) : isBoiling ? (
                <Alert type="danger" title="♨ غليان — تحول سريع إلى بخار!">
                  الحرارة {heat}°م (100°م عند الضغط الجوي القياسي). جزيئات الماء تكتسب طاقة
                  كافية لكسر الروابط وتتحرر كبخار متصاعد، وتثبت الحرارة عند 100°م أثناء
                  الغليان (حرارة كامنة). في الدفيئة، هذا يعني فقداناً سريعاً للمياه ورطوبة
                  عالية — احذر الأمراض الفطرية.
                </Alert>
              ) : isActiveEvaporation ? (
                <Alert type="warning" title="💧 تبخر نشط — دورة الماء">
                  الحرارة {heat}°م تدعم تبخراً سريعاً (دون الغليان). جزيئات الماء تكتسب
                  طاقة وتصعد كبخار. هذا نطاق مناسب للنتح في النباتات — الثغور مفتوحة والسحب
                  مستمر. عندما يلامس البخار السقف البارد، يتكثف قطرات ندى.
                </Alert>
              ) : (
                <Alert type="info" title="🌊 ماء سائل بارد — تبخر بطيء">
                  الحرارة {heat}°م. الماء سائل فوق 0°م وتحت 100°م. التبخر يحدث في كل درجات
                  الحرارة، لكنه أبطأ في البرد (جزيئات أقل طاقة). عند 0°م فقط يتجمد الماء،
                  وعند 100°م يغلي. في الجو البارد قد يتكون الندى صباحاً على الأوراق.
                </Alert>
              )}
            </motion.div>

            <div className="p-4 rounded-xl border text-sm bg-white shadow-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <p className="font-bold mb-1">💡 لاحظ:</p>
              <p>عندما يسخن الماء، يكتسب طاقة ويتبخر تدريجياً، وعند 100°م يغلي ويتحول
              لغاز خفي (بخار) ويطير للأعلى. عندما يلامس السطح البارد (السقف)، يفقد طاقته
              ويعود ماءً (قطرات). هذا هو سر الندى والمطر. درجتا 0°م و100°م مرتبطتان
              بالضغط الجوي القياسي؛ وفي المرتفعات يغلي الماء عند أقل من 100°م.</p>
              <p className="mt-2">عند 0°م (الانصهار/التجمد) وعند 100°م (الغليان/التكاثف) تثبت
              الحرارة رغم استمرار إضافة الطاقة؛ لأن الطاقة تُستهلك في تغيير الحالة (حرارة كامنة)
              لا في رفع الحرارة.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
