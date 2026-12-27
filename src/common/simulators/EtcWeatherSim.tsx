import { useState } from "react";
import { Gauge, Droplets, RotateCcw, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

type CropKey = "leafy" | "tomato" | "wheat" | "olive";

const CROPS: Record<CropKey, { label: string; kc: number }> = {
  leafy: { label: "خضروات ورقية", kc: 0.95 },
  tomato: { label: "طماطم مثمرة", kc: 1.15 },
  wheat: { label: "قمح", kc: 1.05 },
  olive: { label: "زيتون", kc: 0.65 },
};

// قيم توضيحية لميزانية المياه: 1 مم على هكتار = 10 م³ = 10,000 لتر
const TAW_MM = 100; // إجمالي الماء المتاح في منطقة الجذور (مم)
const MAD_PERCENT = 50; // نسبة الاستنفاد المسموحة من الماء المتاح

export const EtcWeatherSim = () => {
  const [temperature, setTemperature] = useState(28);
  const [humidity, setHumidity] = useState(50);
  const [windSpeed, setWindSpeed] = useState(3);
  const [sunIntensity, setSunIntensity] = useState(70);
  const [rainfall, setRainfall] = useState(0);
  const [crop, setCrop] = useState<CropKey>("tomato");
  const [soilWater, setSoilWater] = useState(TAW_MM);
  const [day, setDay] = useState(0);
  const [irrigatedToday, setIrrigatedToday] = useState(false);
  const [lastIrrigation, setLastIrrigation] = useState(0);
  const [lastDrainage, setLastDrainage] = useState(0);

  // === ETo تقديري من المناخ (شكل مبسط لمعادلة Penman-Monteith/Hargreaves) ===
  // الإشعاع (%) والحرارة والرطوبة والرياح؛ القيم إرشادية للتعليم
  const eto =
    Math.round(
      (sunIntensity / 100) *
        (1.2 + 0.06 * temperature) *
        (1 + 0.12 * windSpeed) *
        (1 + ((100 - humidity) / 100) * 0.8) *
        10,
    ) / 10;
  const kc = CROPS[crop].kc;
  const etc = Math.round(eto * kc * 10) / 10;

  // 1 مم على هكتار = 10,000 لتر
  const waterDemand = Math.round(etc * 10000);
  const rainEffective = Math.round(Math.min(rainfall, 60) * 0.8 * 10) / 10;

  const soilMoisturePct = Math.round((soilWater / TAW_MM) * 100);
  const thresholdMm = (TAW_MM * MAD_PERCENT) / 100;
  const needsWater = soilWater <= thresholdMm;
  const isDry = soilWater < TAW_MM * 0.3;
  const isFull = soilMoisturePct >= 95;

  const soilColor = isDry ? "#d6d3d1" : isFull ? "#1e3a5f" : "#78350f";

  const advanceDay = () => {
    // ميزانية الماء اليومية: مخزون + مطر فعّال − ETc، مع صرف ما يزيد على السعة الحقلية
    let next = soilWater + rainEffective - etc;
    let drainage = 0;
    if (next > TAW_MM) {
      drainage = next - TAW_MM;
      next = TAW_MM;
    }
    next = Math.max(0, next);

    setSoilWater(Math.round(next * 10) / 10);
    setDay((d) => d + 1);
    setIrrigatedToday(false);
    setLastIrrigation(0);
    setLastDrainage(Math.round(drainage * 10) / 10);
  };

  const irrigate = () => {
    // المتحكم يفتح المحبس عند بلوغ MAD ويعيد الملء إلى السعة الحقلية
    if (!needsWater) return;
    const amount = TAW_MM - soilWater;
    setSoilWater(TAW_MM);
    setIrrigatedToday(true);
    setLastIrrigation(Math.round(amount * 10) / 10);
    setLastDrainage(0);
  };

  const reset = () => {
    setSoilWater(TAW_MM);
    setDay(0);
    setIrrigatedToday(false);
    setLastIrrigation(0);
    setLastDrainage(0);
  };

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-sky-200 dark:border-sky-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-sky-400 to-blue-500 rounded-2xl shadow-lg shadow-sky-200/50">
              <Gauge className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">محطة التبخر-نتح (ETo → ETc)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ETo من الجو ثم ETc = Kc × ETo مع ميزانية ماء التربة
              </p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2 font-mono",
              etc > 8
                ? "bg-red-50 border-red-300 text-red-700"
                : etc > 5
                  ? "bg-amber-50 border-amber-300 text-amber-700"
                  : "bg-emerald-50 border-emerald-300 text-emerald-700",
            )}
          >
            ETc {etc} mm/يوم
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <div className="absolute inset-3 rounded-2xl overflow-hidden border-4 border-slate-200 dark:border-slate-700 shadow-inner bg-gradient-to-b from-sky-100 to-sky-50">
              {/* Sun */}
              <motion.div
                className="absolute top-4 left-6 w-10 h-10 bg-yellow-400 rounded-full shadow-xl z-10"
                animate={{
                  scale: 0.5 + sunIntensity / 100,
                  opacity: 0.3 + sunIntensity / 100,
                }}
              />

              {/* Wind lines */}
              {windSpeed > 2 &&
                Array.from({ length: Math.min(Math.floor(windSpeed), 6) }).map((_, i) => (
                  <motion.div
                    key={`wind-${i}`}
                    className="absolute h-0.5 bg-sky-300 rounded-full"
                    style={{ width: 20 + i * 5, top: 20 + i * 12, right: 10 }}
                    animate={{ x: [0, -60], opacity: [0.6, 0] }}
                    transition={{
                      duration: 1.5 - i * 0.1,
                      repeat: Infinity,
                      delay: i * 0.15,
                      ease: "linear",
                    }}
                  />
                ))}

              {/* Rain */}
              {rainfall > 0 &&
                Array.from({ length: Math.min(Math.ceil(rainfall / 5), 8) }).map((_, i) => (
                  <motion.div
                    key={`rain-${i}`}
                    className="absolute w-0.5 h-3 bg-blue-400 rounded-full"
                    style={{ left: 25 + i * 18 }}
                    animate={{ y: [30, 150], opacity: [0.7, 0] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.1, ease: "linear" }}
                  />
                ))}

              <svg viewBox="0 0 200 280" className="absolute bottom-0 w-full h-full">
                <defs>
                  <filter id="waterGlow">
                    <feGaussianBlur stdDeviation="1.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Weather station pole */}
                <rect x="95" y="100" width="10" height="150" fill="#94a3b8" rx="2" />
                <circle cx="100" cy="100" r="8" fill="#f59e0b" stroke="white" strokeWidth="2" filter="url(#waterGlow)" />
                <g transform="translate(100, 85)">
                  <motion.g
                    animate={{ rotate: 360 * windSpeed }}
                    transition={{ duration: 2 / Math.max(0.5, windSpeed), repeat: Infinity, ease: "linear" }}
                  >
                    <path d="M0,0 L-15,-8 M0,0 L0,-16 M0,0 L15,-8" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
                  </motion.g>
                </g>
                <rect x="80" y="115" width="40" height="15" rx="2" fill="#1e293b" />

                {/* Soil */}
                <path d="M0,200 L200,200 L200,280 L0,280 Z" fill={soilColor} />
                <motion.rect
                  x="0"
                  y={200 + (100 - soilMoisturePct) * 0.8}
                  width="200"
                  height={soilMoisturePct * 0.8}
                  fill="#3b82f6"
                  opacity="0.4"
                />

                {/* Roots */}
                <path d="M100,200 Q80,230 90,260 M100,200 Q120,240 110,270 M100,200 L100,270" stroke="#d97706" strokeWidth="3" fill="none" opacity="0.7" />

                {/* Plant */}
                <rect x="95" y="160" width="10" height="40" fill="#16a34a" rx="2" />
                <path d="M100,170 Q70,140 60,160 Q80,180 100,170" fill="#22c55e" />
                <path d="M100,160 Q130,130 140,150 Q120,170 100,160" fill="#22c55e" />

                {/* Drip irrigation */}
                {irrigatedToday &&
                  Array.from({ length: 3 }).map((_, i) => (
                    <motion.circle
                      key={`drip-${i}`}
                      cx={90 + i * 10}
                      cy={195}
                      r="3"
                      fill="#3b82f6"
                      animate={{ y: [0, 15], opacity: [0.8, 0] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}

                {/* Water demand bar */}
                <g transform="translate(10, 255)">
                  <rect x="0" y="0" width="180" height="8" rx="4" fill="#e2e8f0" />
                  <motion.rect
                    x="0" y="0" height="8" rx="4"
                    fill={etc > 8 ? "#ef4444" : etc > 5 ? "#f59e0b" : "#22c55e"}
                    animate={{ width: `${Math.min((etc / 12) * 180, 180)}px` }}
                    transition={{ type: "spring", stiffness: 40 }}
                  />
                </g>
              </svg>

              {irrigatedToday && (
                <motion.div
                  className="absolute bottom-2 left-2 right-2 bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-1 rounded-lg text-center border border-blue-200 z-10"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  💧 المحبس مفتوح — أُضيف {lastIrrigation} مم بعد بلوغ MAD
                </motion.div>
              )}
            </div>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="flex-1 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Slider
                label="درجة الحرارة"
                value={temperature}
                min={10}
                max={45}
                unit="°C"
                color={temperature > 35 ? "rose" : temperature > 30 ? "amber" : "blue"}
                onChange={(e) => setTemperature(Number(e.target.value))}
              />
              <Slider
                label="الرطوبة النسبية"
                value={humidity}
                min={15}
                max={95}
                unit="%"
                color={humidity < 30 ? "rose" : humidity < 50 ? "amber" : "blue"}
                onChange={(e) => setHumidity(Number(e.target.value))}
              />
              <Slider
                label="سرعة الرياح"
                value={windSpeed}
                min={0}
                max={12}
                step={0.5}
                unit="m/s"
                color={windSpeed > 8 ? "rose" : windSpeed > 5 ? "amber" : "blue"}
                onChange={(e) => setWindSpeed(Number(e.target.value))}
              />
              <Slider
                label="الإشعاع الشمسي"
                value={sunIntensity}
                min={0}
                max={100}
                unit="%"
                color={sunIntensity > 80 ? "amber" : "blue"}
                onChange={(e) => setSunIntensity(Number(e.target.value))}
              />
            </div>

            <Slider
              label="مطر اليوم (فعّال بعد الخصم)"
              value={rainfall}
              min={0}
              max={40}
              step={1}
              unit="mm"
              color="blue"
              onChange={(e) => setRainfall(Number(e.target.value))}
            />

            <div>
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                المحصول (Kc)
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.keys(CROPS) as CropKey[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCrop(c)}
                    className={cn(
                      "py-1.5 rounded-lg text-[10px] font-bold transition-all",
                      crop === c
                        ? "bg-emerald-600 text-white shadow"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700",
                    )}
                  >
                    {CROPS[c].label} ({CROPS[c].kc})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">ETo المرجعي</div>
                <div className="text-lg font-black font-mono text-sky-600 dark:text-sky-400">{eto} mm</div>
                <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Kc = {kc} ← ETc = {etc} مم
                </div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">الاحتياج المائي (ETc)</div>
                <div className="text-xl font-black font-mono text-slate-800 dark:text-white">
                  {waterDemand.toLocaleString()} <span className="text-[10px] text-slate-500">لتر/هكتار/يوم</span>
                </div>
                <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">
                  = {etc} مم (1 مم على هكتار = 10,000 لتر)
                </div>
              </div>
            </div>

            <div className={cn(
              "p-3 rounded-xl border",
              isDry ? "bg-red-50 border-red-200" : isFull ? "bg-blue-50 border-blue-200" : "bg-emerald-50 border-emerald-200",
            )}>
              <div className="flex items-center justify-between mb-1">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <Droplets size={12} /> ماء التربة المتاح ({soilWater} / {TAW_MM} مم)
                </div>
                <div className={cn("text-sm font-black font-mono", isDry ? "text-red-600" : "text-emerald-600")}>
                  {soilMoisturePct}%
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden relative">
                <motion.div
                  className={cn("h-full rounded-full", isDry ? "bg-red-500" : isFull ? "bg-blue-500" : "bg-emerald-500")}
                  animate={{ width: `${soilMoisturePct}%` }}
                  transition={{ type: "spring", stiffness: 40 }}
                />
                <div className="absolute top-0 bottom-0 border-r border-dashed border-slate-500" style={{ left: `${MAD_PERCENT}%` }} />
              </div>
              <div className="flex justify-between text-[9px] text-slate-500 mt-1">
                <span>0 (ذبول)</span>
                <span>MAD {MAD_PERCENT}% (عتبة الري)</span>
                <span>سعة حقلية</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={advanceDay}
                className="py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] shadow-md flex items-center justify-center gap-1.5"
              >
                <Plus size={15} /> أضف يوماً (24 ساعة)
              </button>
              <button
                onClick={irrigate}
                disabled={!needsWater}
                className={cn(
                  "py-2.5 rounded-xl font-bold text-xs transition-all active:scale-[0.97] shadow-md flex items-center justify-center gap-1.5",
                  needsWater
                    ? "bg-blue-600 hover:bg-blue-500 text-white"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed",
                )}
              >
                <Droplets size={15} /> افتح المحبس (ري)
              </button>
            </div>
            <button
              onClick={reset}
              className="w-full py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} /> إعادة الضبط
            </button>

            <motion.div
              key={`${day}-${etc}-${soilMoisturePct}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {irrigatedToday ? (
                <Alert type="info" title={`💧 المحبس فُتح تلقائياً — اليوم ${day}`}>
                  وصل مخزون التربة إلى عتبة الاستنفاد المسموح (MAD = {MAD_PERCENT}% من الماء المتاح)،
                  فأُضيف {lastIrrigation} مم ({Math.round(lastIrrigation * 10000).toLocaleString()} لتر/هكتار)
                  لإعادة الملء نحو السعة الحقلية. ETc اليوم {etc} مم = {waterDemand.toLocaleString()} لتر/هكتار
                  {rainEffective > 0 ? `، مع مطر فعّال ${rainEffective} مم` : ""}
                  {lastDrainage > 0 ? `، وصرف زائد ${lastDrainage} مم` : ""}.
                </Alert>
              ) : isDry ? (
                <Alert type="danger" title="🚨 خطر جفاف — المخزون منخفض جداً">
                  رطوبة التربة {soilMoisturePct}% فقط من الماء المتاح. ETc {etc} مم/يوم عند {temperature}°C
                  ورطوبة {humidity}% ورياح {windSpeed} m/s. اروِ فوراً لحماية النبات.
                </Alert>
              ) : needsWater ? (
                <Alert type="warning" title="⚠ المخزون عند/تحت عتبة الري (MAD)">
                  رطوبة التربة {soilMoisturePct}% من الماء المتاح — أقل من عتبة {MAD_PERCENT}%.
                  ETc اليوم {etc} مم ({waterDemand.toLocaleString()} لتر/هكتار). اضغط «أضف يوماً» ليرى النظام فتح المحبس وإعادة الملء.
                  تذكّر أن صافي ماء الري = ETc − المطر الفعال مع كسر الغسيل، وتقسيمه على كفاءة الري.
                </Alert>
              ) : (
                <Alert type="success" title="✅ المخزون المائي كافٍ">
                  {day === 0 ? "التربة عند السعة الحقلية." : `بعد ${day} يوم، مخزون التربة ${soilMoisturePct}% من الماء المتاح.`}
                  {" "}ETo = {eto} مم و ETc = {etc} مم/يوم (Kc = {kc} لمحصول {CROPS[crop].label}) = {waterDemand.toLocaleString()} لتر/هكتار/يوم.
                  {rainEffective > 0 ? ` المطر الفعال ${rainEffective} مم يغطي جزءاً من الطلب.` : ""}
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
