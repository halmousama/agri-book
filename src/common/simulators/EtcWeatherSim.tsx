import { useState, useRef } from "react";
import { Gauge, Droplets, RotateCcw, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { CROPS_KC, WATER, type CropKey } from "../science/constants.ts";
import { clamp, etcMm, mmToLitersPerHa } from "../science/models.ts";

// مرجع معايرة تعليمي: عند (28°م، رطوبة 50%، رياح 3 m/s، شمس 70%) ≈ 5.7 مم/يوم،
// وعند الظروف القصوى فقط يصل السقف 12 مم/يوم (خارج نطاق FAO-56 المبسط).
const ETO_CAP_MM = 12;
const ETO_REFERENCE_MM = 5.7;
const ETO_SUN_REFERENCE = 0.25 + 0.75 * 0.7; // 0.775

export const EtcWeatherSim = () => {
  const [temperature, setTemperature] = useState(28);
  const [humidity, setHumidity] = useState(50);
  const [windSpeed, setWindSpeed] = useState(3);
  const [sunIntensity, setSunIntensity] = useState(70);
  const [rainfall, setRainfall] = useState(0);
  const [crop, setCrop] = useState<CropKey>("tomato");
  const [soilWater, setSoilWater] = useState<number>(WATER.tawMm);
  const soilWaterRef = useRef<number>(WATER.tawMm);
  const [day, setDay] = useState(0);
  const [irrigatedToday, setIrrigatedToday] = useState(false);
  const [lastIrrigation, setLastIrrigation] = useState(0);
  const [lastDrainage, setLastDrainage] = useState(0);

  // === ETo تقديري من المناخ (شكل مبسط نسبياً حول ظروف مرجعية) ===
  // الإشعاع (%) والحرارة والرطوبة والرياح؛ كل عامل مُعاير ليكون 1.0 عند المرجع
  // (28°م، 50% رطوبة، 3 m/s، 70% شمس) → ETo ≈ 5.7 مم/يوم، والقص عند 12 للحالات القصوى فقط.
  const etoRaw =
    ETO_REFERENCE_MM *
    ((0.25 + 0.75 * (sunIntensity / 100)) / ETO_SUN_REFERENCE) *
    (0.65 + 0.0125 * temperature) *
    (0.88 + 0.04 * windSpeed) *
    ((1 + 0.45 * ((100 - humidity) / 100)) / 1.225);
  const eto = Math.round(Math.min(ETO_CAP_MM, Math.max(0, etoRaw)) * 10) / 10;
  const isExtremeEto = etoRaw > ETO_CAP_MM;
  const kc = CROPS_KC[crop].kc;
  const etc = Math.round(etcMm(eto, kc) * 10) / 10;

  const waterDemand = Math.round(mmToLitersPerHa(etc));
  const rainEffective = Math.round(Math.min(rainfall, 60) * 0.8 * 10) / 10;

  const soilMoisturePct = Math.round((soilWater / WATER.tawMm) * 100);
  const thresholdMm = (WATER.tawMm * WATER.madPercent) / 100;
  const isDry = soilWater < WATER.tawMm * 0.3;
  const isFull = soilMoisturePct >= 95;

  const soilColor = isDry ? "#d6d3d1" : isFull ? "#1e3a5f" : "#78350f";

  const advanceDay = () => {
    // ميزانية الماء اليومية: مخزون + مطر فعّال − ETc، مع صرف ما يزيد على السعة الحقلية.
    let next = soilWaterRef.current + rainEffective - etc;
    let drainage = 0;
    if (next > WATER.tawMm) {
      drainage = next - WATER.tawMm;
      next = WATER.tawMm;
    }
    next = Math.max(0, next);

    // المتحكم يفتح المحبس تلقائياً عند بلوغ/هبوط المخزون تحت عتبة MAD ويعيد الملء للسعة الحقلية.
    let irrigation = 0;
    let didIrrigate = false;
    if (next <= thresholdMm) {
      irrigation = Math.max(0, WATER.tawMm - next);
      next = WATER.tawMm;
      didIrrigate = true;
    }

    const roundedNext = Math.round(next * 10) / 10;
    soilWaterRef.current = roundedNext;
    setSoilWater(roundedNext);
    setDay((d) => d + 1);
    setIrrigatedToday(didIrrigate);
    setLastIrrigation(Math.round(irrigation * 10) / 10);
    setLastDrainage(Math.round(drainage * 10) / 10);
  };

  const irrigate = () => {
    // ري يدوي اختياري (تجاوز المتحكم): يعيد الملء إلى السعة الحقلية إذا لم يكن ممتلئاً.
    if (soilWaterRef.current >= WATER.tawMm) return;
    const amount = WATER.tawMm - soilWaterRef.current;
    soilWaterRef.current = WATER.tawMm;
    setSoilWater(WATER.tawMm);
    setIrrigatedToday(true);
    setLastIrrigation(Math.round(amount * 10) / 10);
    setLastDrainage(0);
  };

  const reset = () => {
    setTemperature(28);
    setHumidity(50);
    setWindSpeed(3);
    setSunIntensity(70);
    setRainfall(0);
    setCrop("tomato");
    soilWaterRef.current = WATER.tawMm;
    setSoilWater(WATER.tawMm);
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
              <p className="text-xs text-slate-600 dark:text-slate-400">
                ETo من الجو ثم ETc = Kc × ETo مع ميزانية ماء التربة
              </p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2 font-mono",
              etc > 8
                ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/40 dark:border-red-700/60 dark:text-red-300"
                : etc > 5
                  ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/40 dark:border-amber-700/60 dark:text-amber-300"
                  : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/40 dark:border-emerald-700/60 dark:text-emerald-300",
            )}
          >
            ETc {etc} mm/يوم
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-3 flex items-center justify-center relative">
            <div className="absolute inset-3 rounded-2xl overflow-hidden border-4 border-slate-200 dark:border-slate-700 shadow-inner bg-gradient-to-b from-sky-100 to-sky-50 dark:from-sky-950 dark:to-slate-900">
              {/* Sun */}
              <motion.div
                className="absolute top-4 left-6 w-7 h-7 bg-yellow-400 rounded-full shadow-xl z-10"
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

              <svg
                viewBox="0 0 200 280"
                className="absolute bottom-0 w-full h-full"
                role="img"
                aria-label={`رسم توضيحي لمحطة أرصاد: حرارة ${temperature} درجة ورطوبة ${humidity}% ومطر ${rainfall} مم وماء تربة ${soilMoisturePct}%`}
              >
                <title>محطة الأرصاد وميزانية ماء التربة مع محبس الري التلقائي</title>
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
                <rect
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
                  <rect
                    x="0" y="0" width={Math.max(0, Math.min(180, (etc / 12) * 180))} height="8" rx="4"
                    fill={etc > 8 ? "#ef4444" : etc > 5 ? "#f59e0b" : "#22c55e"}
                  />
                </g>
              </svg>

              {irrigatedToday && (
                <motion.div
                  className="absolute bottom-2 left-2 right-2 bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-100 text-[10px] font-bold px-2 py-1 rounded-lg text-center border border-blue-200 dark:border-blue-700/60 z-10"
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
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setTemperature(Number.isFinite(v) ? clamp(v, 10, 45) : 28);
                }}
              />
              <Slider
                label="الرطوبة النسبية"
                value={humidity}
                min={15}
                max={95}
                unit="%"
                color={humidity < 30 ? "rose" : humidity < 50 ? "amber" : "blue"}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setHumidity(Number.isFinite(v) ? clamp(v, 15, 95) : 50);
                }}
              />
              <Slider
                label="سرعة الرياح"
                value={windSpeed}
                min={0}
                max={12}
                step={0.5}
                unit="m/s"
                color={windSpeed > 8 ? "rose" : windSpeed > 5 ? "amber" : "blue"}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setWindSpeed(Number.isFinite(v) ? clamp(v, 0, 12) : 3);
                }}
              />
              <Slider
                label="الإشعاع الشمسي"
                value={sunIntensity}
                min={0}
                max={100}
                unit="%"
                color={sunIntensity > 80 ? "amber" : "blue"}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setSunIntensity(Number.isFinite(v) ? clamp(v, 0, 100) : 70);
                }}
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
              onChange={(e) => {
                const v = Number(e.target.value);
                setRainfall(Number.isFinite(v) ? clamp(v, 0, 40) : 0);
              }}
            />

            <div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                المحصول (Kc)
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.keys(CROPS_KC) as CropKey[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCrop(c)}
                    className={cn(
                      "py-1.5 rounded-lg text-[10px] font-bold transition-all",
                      crop === c
                        ? "bg-emerald-700 text-white shadow"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700",
                    )}
                  >
                    {CROPS_KC[c].label} ({CROPS_KC[c].kc})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-600 dark:text-slate-400 font-bold">ETo المرجعي</div>
                <div className="text-lg font-black font-mono text-sky-700 dark:text-sky-400">{eto} mm</div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Kc = {kc} ← ETc = {etc} مم{isExtremeEto ? " (ETo عند سقف النموذج)" : ""}
                </div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-600 dark:text-slate-400 font-bold">الاحتياج المائي (ETc)</div>
                <div className="text-xl font-black font-mono text-slate-800 dark:text-white">
                  {waterDemand.toLocaleString()} <span className="text-[10px] text-slate-600 dark:text-slate-400">لتر/هكتار/يوم</span>
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5">
                  = {etc} مم (1 مم على هكتار = 10,000 لتر)
                </div>
              </div>
            </div>

            <div className={cn(
              "p-3 rounded-xl border",
              isDry
                ? "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
                : isFull
                  ? "bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800/60"
                  : "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60",
            )}>
              <div className="flex items-center justify-between mb-1">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <Droplets size={12} /> ماء التربة المتاح ({soilWater} / {WATER.tawMm} مم)
                </div>
                <div className={cn("text-sm font-black font-mono", isDry ? "text-red-700 dark:text-red-300" : "text-emerald-700 dark:text-emerald-300")}>
                  {soilMoisturePct}%
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1 overflow-hidden relative">
                <motion.div
                  className={cn("h-full rounded-full", isDry ? "bg-red-500" : isFull ? "bg-blue-500" : "bg-emerald-500")}
                  animate={{ width: `${soilMoisturePct}%` }}
                  transition={{ type: "spring", stiffness: 40 }}
                />
                <div className="absolute top-0 bottom-0 border-r border-dashed border-slate-600 dark:border-slate-300" style={{ left: `${WATER.madPercent}%` }} />
              </div>
              <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                <span>0 (ذبول)</span>
                <span>MAD {WATER.madPercent}% (عتبة الري)</span>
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
                disabled={soilWater >= WATER.tawMm}
                className={cn(
                  "py-2.5 rounded-xl font-bold text-xs transition-all active:scale-[0.97] shadow-md flex items-center justify-center gap-1.5",
                  soilWater < WATER.tawMm
                    ? "bg-blue-700 hover:bg-blue-800 text-white"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-not-allowed",
                )}
              >
                <Droplets size={15} /> افتح المحبس يدوياً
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
                  وصل مخزون التربة إلى عتبة الاستنفاد المسموح (MAD = {WATER.madPercent}% من الماء المتاح)،
                  فأُضيف {lastIrrigation} مم ({Math.round(mmToLitersPerHa(lastIrrigation)).toLocaleString()} لتر/هكتار)
                  لإعادة الملء نحو السعة الحقلية. ETc اليوم {etc} مم = {waterDemand.toLocaleString()} لتر/هكتار
                  {rainEffective > 0 ? `، مع مطر فعّال ${rainEffective} مم` : ""}
                  {lastDrainage > 0 ? `، وصرف زائد ${lastDrainage} مم` : ""}.
                  {isExtremeEto ? " ⚠ مدخلات مناخية قصوى: تم تحديد ETo بسقف 12 مم/يوم؛ التركيبات القصوى خارج نطاق FAO-56 التقريبي." : ""}
                </Alert>
              ) : isDry ? (
                <Alert type="danger" title="🚨 خطر جفاف — المخزون منخفض جداً">
                  رطوبة التربة {soilMoisturePct}% فقط من الماء المتاح. ETc {etc} مم/يوم عند {temperature}°C
                  ورطوبة {humidity}% ورياح {windSpeed} m/s. اروِ فوراً لحماية النبات.
                </Alert>
              ) : (
                <Alert type="success" title="✅ المخزون المائي كافٍ">
                  {day === 0 ? "التربة عند السعة الحقلية." : `بعد ${day} يوم، مخزون التربة ${soilMoisturePct}% من الماء المتاح.`}
                  {" "}ETo = {eto} مم و ETc = {etc} مم/يوم (Kc = {kc} لمحصول {CROPS_KC[crop].label}) = {waterDemand.toLocaleString()} لتر/هكتار/يوم.
                  {rainEffective > 0 ? ` المطر الفعال ${rainEffective} مم يغطي جزءاً من الطلب.` : ""}
                  {" "}عند كل يوم تُطرح ETc (ويُضاف المطر الفعّال)؛ إذا هبط المخزون إلى عتبة MAD ({WATER.madPercent}% = {thresholdMm} مم) يفتح النظام المحبس تلقائياً ويعيد الملء للسعة الحقلية.
                  {isExtremeEto ? " ⚠ مدخلات مناخية قصوى: تم تحديد ETo بسقف 12 مم/يوم (خارج نطاق FAO-56 التقريبي)." : ""}
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
