import { useState, useMemo } from "react";
import { Sun, Cloud, Wind, Gauge, Thermometer } from "lucide-react";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";
import { SEA_SPECIES_TEMPS, SEA_WEATHER } from "../science/constants";

const speciesOptions = SEA_SPECIES_TEMPS;

const trendOptions = [
  { id: "stable", label: "مستقر" },
  { id: "rising", label: "صاعد" },
  { id: "falling", label: "هابط" },
];

// A deep low below this value represents severe/stormy weather, not a fishing window.
const EXTREME_LOW_HPA = 980;

export const SolunarWeatherSim = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [pressure, setPressure] = useState(1013);
  const [pressureTrend, setPressureTrend] = useState("stable");
  const [cloudCover, setCloudCover] = useState(30);
  const [wind, setWind] = useState(12);
  const [waterTemp, setWaterTemp] = useState(21);
  const [species, setSpecies] = useState("bass");
  const [solunarRating, setSolunarRating] = useState(50);

  const selectedSpecies = speciesOptions.find((s) => s.id === species) ?? speciesOptions[0];
  const isExtremeLow = pressure < EXTREME_LOW_HPA;
  const isStormWind = wind >= SEA_WEATHER.stormWindKmh;

  const fishingScore = useMemo(() => {
    let score = 0;

    // الضغط: الاتجاه أهم من الرقم، مع منع مكافأة المنخفضات الشديدة/العواصف
    if (!isExtremeLow) {
      if (pressure >= SEA_WEATHER.stablePressureMinHpa && pressure <= SEA_WEATHER.stablePressureMaxHpa) {
        score += 22;
      } else if (pressure > SEA_WEATHER.stablePressureMaxHpa && pressure < SEA_WEATHER.highPressureHpa) {
        score += 15;
      } else if (pressure >= SEA_WEATHER.highPressureHpa) {
        score += 8;
      } else {
        score += 10;
      }

      if (pressureTrend === "falling") score += 8;
      else if (pressureTrend === "rising") score += 5;
      else score += 3;
    }

    // الرياح: نسيم خفيف إلى معتدل أفضل من السكون التام
    if (wind < 5) score += 10;
    else if (wind <= 20) score += 30;
    else if (wind < SEA_WEATHER.stormWindKmh) score += 15;
    else score -= 30; // عاصفة (30+ كم/س حسب الفصل): خصم قوي — الصيد غير آمن/غير مناسب

    // حرارة الماء حسب النوع المختار
    if (waterTemp >= selectedSpecies.min && waterTemp <= selectedSpecies.max) score += 20;
    else if (waterTemp >= selectedSpecies.min - 4 && waterTemp <= selectedSpecies.max + 4) score += 10;
    else score += 3;

    // سولونار: فرضية ميدانية، وزنها أقل من الضغط والرياح والمد
    score += (solunarRating / 100) * 10;

    // الغطاء السحابي: سحب جزئية غالباً ملائمة، والكثيف قد يطيل النشاط لكنه ليس قاعدة مؤكدة
    if (cloudCover >= 15 && cloudCover <= 75) score += 10;
    else score += 5;

    const rounded = Math.round(score);
    if (isExtremeLow) return Math.max(0, Math.min(rounded, 25));
    // سقف صريح للرياح العاصفة: يبقى التقييم أقل من 50 حتى مع بقية العوامل المثالية
    return isStormWind ? Math.max(0, Math.min(rounded, 45)) : Math.max(0, rounded);
  }, [pressure, pressureTrend, cloudCover, wind, waterTemp, selectedSpecies, solunarRating, isExtremeLow, isStormWind]);

  const getCondition = () => {
    if (isExtremeLow) return { type: "danger" as const, title: "❌ منخفض شديد — طقس عاصف", msg: `الضغط ${pressure} hPa أقل من ${EXTREME_LOW_HPA} hPa، وهي قراءة منخفض عاصف/شديد لا مجرد هبوط ما قبل جبهة. السلامة أولاً: أجّل الرحلة حتى تعود القراءة إلى نطاق طبيعي. التقييم مقيّد بحد أقصى 25 مهما كانت بقية العوامل.` };
    if (isStormWind) return { type: "danger" as const, title: "❌ رياح عاصفة — غير مناسب للصيد", msg: `سرعة الرياح ${wind} كم/ساعة تبلغ أو تتجاوز حد العاصفة (${SEA_WEATHER.stormWindKmh} كم/ساعة). الأمواج مرتفعة والسلامة أولاً: أجّل الرحلة أو ابق في القناة المحمية. التقييم مقيّد بأقل من 50 مهما كانت بقية العوامل.` };
    if (fishingScore >= 80) return { type: "success" as const, title: "🌊 ظروف واعدة — انطلق!", msg: "ضغط مناسب، رياح معتدلة، وحرارة قريبة من نطاق النوع. النموذج تقريبي وليس تنبؤاً مؤكداً؛ راقب المد والطقس المحلي." };
    if (fishingScore >= 60) return { type: "info" as const, title: "👍 ظروف جيدة", msg: "الظروف مناسبة للصيد. تحقق من توقيت المد والجزر لاختيار أفضل نافذة." };
    if (fishingScore >= 40) return { type: "warning" as const, title: "⚠️ ظروف متوسطة", msg: "الصيد ممكن لكنه قد يكون صعباً. ركز على النقاط العميقة واستخدم طعماً طبيعياً." };
    return { type: "danger" as const, title: "❌ ظروف صعبة", msg: "الرياح القوية أو نمط الضغط/الحرارة غير الملائم قد يقلل النشاط. فكر في تأجيل الرحلة أو الصيد في القنوات العميقة المحمية." };
  };

  const condition = getCondition();

  const waveAmplitude = (wind / 50) * 10;
  const wavePath = `M0,90 Q30,${90 - waveAmplitude} 60,90 T120,90 T180,90 T240,90 L240,160 L0,160 Z`;
  const sunOpacity = Math.max(0.2, 1 - cloudCover / 100);
  const cloudCount = Math.round((cloudCover / 100) * 6);
  const skyTop = isDark
    ? (cloudCover > 65 ? "#334155" : cloudCover > 30 ? "#1e3a5f" : "#0c4a6e")
    : (cloudCover > 65 ? "#9ca3af" : cloudCover > 30 ? "#b0c4de" : "#87CEEB");
  const skyBottom = isDark ? "#1e293b" : "#e0f0ff";
  const seaTop = isDark ? "#1d4ed8" : "#3b82f6";
  const seaBottom = isDark ? "#0f172a" : "#1e3a5f";
  const cloudFill = isDark ? "#94a3b8" : "#d1d5db";
  const cloudFillLight = isDark ? "#cbd5e1" : "#e5e7eb";
  const windStroke = isDark ? "#94a3b8" : "#94a3b8";
  const captionFill = isDark ? "#e0f2fe" : "#e0f2fe";
  const captionStroke = isDark ? "#0f172a" : "#1e3a8a";

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-blue-200 dark:border-blue-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-cyan-200/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl shadow-lg shadow-blue-200/50">
              <Cloud className="text-white" size={22} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">محطة الطقس والصيد — Solunar Weather</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">حساب الظروف المثالية للصيد</p>
            </div>
          </div>
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              condition.type === "success" ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300" :
              condition.type === "danger" ? "bg-rose-50 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300" :
              condition.type === "warning" ? "bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300" :
              "bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
            )}>
            التقييم: {fishingScore}/100
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 shrink-0 space-y-2">
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-2">
              <svg
                viewBox="0 0 240 160"
                className="w-full h-full"
                role="img"
                aria-label={`رسم توضيحي للطقس: ${cloudCover}% غطاء سحابي، رياح ${wind} كم/ساعة، ${wind >= SEA_WEATHER.stormWindKmh ? "بحر هائج" : wind > 15 ? "بحر متوسط" : "بحر هادئ"}`}
              >
                <title>حالة البحر والسماء حسب الرياح والغطاء السحابي</title>
                <defs>
                  <linearGradient id="solunarSkyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={skyTop} />
                    <stop offset="100%" stopColor={skyBottom} />
                  </linearGradient>
                  <linearGradient id="solunarSeaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={seaTop} stopOpacity="0.6" />
                    <stop offset="100%" stopColor={seaBottom} />
                  </linearGradient>
                </defs>

                <rect width="240" height="160" fill="url(#solunarSkyGrad)" rx="8" />

                <circle cx={180} cy={35} r={18} fill="#fbbf24" opacity={sunOpacity} className="animate-pulse" />
                <circle cx={180} cy={35} r={22} fill="#fde68a" opacity={sunOpacity * 0.3} />

                {Array.from({ length: cloudCount }).map((_, i) => (
                  <g key={i}>
                    <ellipse cx={30 + i * 50} cy={25 + i * 8} rx={15} ry={8} fill={cloudFill} opacity={0.7} />
                    <ellipse cx={25 + i * 50} cy={23 + i * 8} rx={10} ry={6} fill={cloudFillLight} opacity={0.6} />
                  </g>
                ))}

                {wind > 15 && Array.from({ length: 3 }).map((_, i) => (
                  <line
                    key={i}
                    x1={10} y1={50 + i * 20}
                    x2={60} y2={48 + i * 20}
                    stroke={windStroke}
                    strokeWidth={1}
                    strokeDasharray="4 4"
                  />
                ))}

                <path
                  d={wavePath}
                  fill="url(#solunarSeaGrad)"
                  stroke={isDark ? "#60a5fa" : "#2563eb"}
                  strokeWidth="2"
                />
                <rect x="0" y="92" width="240" height="68" fill="url(#solunarSeaGrad)" />

                {Array.from({ length: 3 }).map((_, i) => (
                  <text key={i} x={40 + i * 70} y={110 + i * 12} fontSize="10">🐟</text>
                ))}

                <text
                  x="120"
                  y="148"
                  fontSize="6"
                  textAnchor="middle"
                  fill={captionFill}
                  stroke={captionStroke}
                  strokeWidth="0.8"
                  paintOrder="stroke"
                >
                  {wind >= SEA_WEATHER.stormWindKmh ? "بحر هائج" : wind > 15 ? "بحر متوسط" : "بحر هادئ"}
                </text>
              </svg>
            </div>

            <div className={cn(
              "p-3 rounded-xl text-center font-bold text-lg border-2",
              isExtremeLow ? "bg-rose-50 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300" :
              isStormWind ? "bg-rose-50 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300" :
              fishingScore >= 80 ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300" :
              fishingScore >= 60 ? "bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300" :
              fishingScore >= 40 ? "bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300" :
              "bg-rose-50 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300"
            )}>
              {isExtremeLow ? "❌ منخفض شديد — غير مناسب" :
               isStormWind ? "❌ رياح عاصفة — غير مناسب" :
               fishingScore >= 80 ? "🏆 رحلة مثالية!" :
               fishingScore >= 60 ? "✅ وقت مناسب" :
               fishingScore >= 40 ? "⚠️ صيد متوسط" :
               "❌ بحر صعب"}
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <Slider label="الضغط الجوي (hPa)" aria-label="الضغط الجوي بالهكتوباسكال" value={pressure} min={950} max={1050} unit="hPa" color="blue" onChange={(e) => setPressure(Number(e.target.value))} />

            <div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">اتجاه الضغط</div>
              <div className="grid grid-cols-3 gap-2">
                {trendOptions.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => setPressureTrend(t.id)}
                    aria-pressed={pressureTrend === t.id}
                    className={cn(
                      "p-2 rounded-xl text-xs font-bold border-2 transition-all",
                      pressureTrend === t.id
                        ? "bg-blue-50 dark:bg-blue-900/40 border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-200"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-blue-50/50 dark:hover:bg-slate-700"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <Slider label="سرعة الرياح (km/h)" aria-label="سرعة الرياح بالكيلومتر في الساعة" value={wind} min={0} max={50} unit="km/h" color="amber" onChange={(e) => setWind(Number(e.target.value))} />

            <div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">نوع السمك المستهدف</div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {speciesOptions.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => setSpecies(s.id)}
                    aria-pressed={species === s.id}
                    className={cn(
                      "p-2 rounded-xl text-xs font-bold border-2 transition-all",
                      species === s.id
                        ? "bg-blue-50 dark:bg-blue-900/40 border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-200"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-blue-50/50 dark:hover:bg-slate-700"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <Slider label={`حرارة الماء (°C) — نطاق ${selectedSpecies.label}: ${selectedSpecies.min}–${selectedSpecies.max}°C`} aria-label={`حرارة الماء لنوع ${selectedSpecies.label}`} value={waterTemp} min={10} max={35} unit="°C" color="rose" onChange={(e) => setWaterTemp(Number(e.target.value))} />
            <Slider label="الغطاء السحابي (%)" aria-label="نسبة الغطاء السحابي" value={cloudCover} min={0} max={100} unit="%" color="blue" onChange={(e) => setCloudCover(Number(e.target.value))} />
            <Slider label="نشاط سولونار (تقدير تقليدي %)" aria-label="تقدير نشاط سولونار" value={solunarRating} min={0} max={100} unit="%" color="purple" onChange={(e) => setSolunarRating(Number(e.target.value))} />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Alert type={condition.type} title={condition.title}>{condition.msg}</Alert>
          <Alert type="info" title="📊 تفاصيل التقييم">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-center text-slate-700 dark:text-slate-300">
                <Gauge size={16} className="inline text-blue-500" aria-hidden="true" />
                <span className="block text-xs mt-1">
                  الضغط: {isExtremeLow ? "منخفض شديد" : pressure > SEA_WEATHER.highPressureHpa ? "مرتفع" : pressure >= SEA_WEATHER.stablePressureMinHpa ? "متوسط" : "منخفض"} / {pressureTrend === "falling" ? "هابط" : pressureTrend === "rising" ? "صاعد" : "مستقر"}
                </span>
              </div>
              <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-center text-slate-700 dark:text-slate-300">
                <Wind size={16} className="inline text-amber-500" aria-hidden="true" />
                <span className="block text-xs mt-1">الرياح: {wind < 5 ? "سكون" : wind <= 20 ? "نسيم مناسب" : wind < SEA_WEATHER.stormWindKmh ? "قوية" : "عاصفة"}</span>
              </div>
              <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-center text-slate-700 dark:text-slate-300">
                <Thermometer size={16} className="inline text-rose-500" aria-hidden="true" />
                <span className="block text-xs mt-1">الماء: {waterTemp >= selectedSpecies.min && waterTemp <= selectedSpecies.max ? "ضمن نطاق النوع" : "خارج النطاق المفضّل"}</span>
              </div>
              <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-center text-slate-700 dark:text-slate-300">
                <Sun size={16} className="inline text-purple-500" aria-hidden="true" />
                <span className="block text-xs mt-1">سولونار: {solunarRating > 70 ? "قوي" : solunarRating > 40 ? "متوسط" : "ضعيف"} (فرضية)</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
              ملاحظة: التقييم مؤشر تعليمي تقريبي مبني على أنماط ميدانية، وليس تنبؤاً مؤكداً. اتجاه الضغط والغطاء السحابي مُدخلان مستقلان؛ فالسحب ليست نتيجة قراءة البارومتر. المنخفض الشديد (أقل من {EXTREME_LOW_HPA} hPa) يُعدّ طقساً عاصفاً غير آمن ولا يُكافأ. سولونار فرضية تحتاج اختباراً محلياً.
            </p>
          </Alert>
        </div>
      </div>
    </div>
  );
};
