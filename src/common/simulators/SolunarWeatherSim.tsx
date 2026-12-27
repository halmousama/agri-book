import { useState, useMemo } from "react";
import { Sun, Cloud, Wind, Gauge, Thermometer } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

// نطاقات حرارية تقريبية للأنواع الشائعة في المتوسط التونسي (للتوضيح لا للتنبؤ الدقيق)
const speciesOptions = [
  { id: "bass", label: "قاروص", min: 18, max: 24 },
  { id: "amberjack", label: "كنعد", min: 24, max: 30 },
  { id: "bream", label: "ورقة/دنيس", min: 18, max: 26 },
  { id: "mullet", label: "بوري", min: 15, max: 28 },
  { id: "tuna", label: "تونة", min: 18, max: 28 },
];

const trendOptions = [
  { id: "stable", label: "مستقر" },
  { id: "rising", label: "صاعد" },
  { id: "falling", label: "هابط" },
];

export const SolunarWeatherSim = () => {
  const [pressure, setPressure] = useState(1013);
  const [pressureTrend, setPressureTrend] = useState("stable");
  const [cloudCover, setCloudCover] = useState(30);
  const [wind, setWind] = useState(12);
  const [waterTemp, setWaterTemp] = useState(21);
  const [species, setSpecies] = useState("bass");
  const [solunarRating, setSolunarRating] = useState(50);

  const selectedSpecies = speciesOptions.find((s) => s.id === species) ?? speciesOptions[0];
  const isStormWind = wind >= 30;

  const fishingScore = useMemo(() => {
    let score = 0;

    // الضغط: الاتجاه أهم من الرقم (نمط ميداني تقريبي)
    if (pressureTrend === "falling" && pressure <= 1010) score += 30;
    else if (pressure >= 1010 && pressure <= 1020 && pressureTrend !== "falling") score += 25;
    else if (pressure >= 1010 && pressure <= 1020) score += 20;
    else if (pressure > 1022) score += 10;
    else if (pressure < 1010) score += 10;
    else score += 15;

    // الرياح: نسيم خفيف إلى معتدل أفضل من السكون التام
    if (wind < 5) score += 10;
    else if (wind <= 20) score += 30;
    else if (wind < 30) score += 15;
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
    // سقف صريح للرياح العاصفة: يبقى التقييم أقل من 50 حتى مع بقية العوامل المثالية
    return wind >= 30 ? Math.max(0, Math.min(rounded, 45)) : Math.max(0, rounded);
  }, [pressure, pressureTrend, cloudCover, wind, waterTemp, selectedSpecies, solunarRating]);

  const getCondition = () => {
    if (isStormWind) return { type: "danger" as const, title: "❌ رياح عاصفة — غير مناسب للصيد", msg: `سرعة الرياح ${wind} كم/ساعة تبلغ أو تتجاوز حد العاصفة (30 كم/ساعة). الأمواج مرتفعة والسلامة أولاً: أجّل الرحلة أو ابق في القناة المحمية. التقييم مقيّد بأقل من 50 مهما كانت بقية العوامل.` };
    if (fishingScore >= 80) return { type: "success" as const, title: "🌊 ظروف واعدة — انطلق!", msg: "ضغط مناسب، رياح معتدلة، وحرارة قريبة من نطاق النوع. النموذج تقريبي وليس تنبؤاً مؤكداً؛ راقب المد والطقس المحلي." };
    if (fishingScore >= 60) return { type: "info" as const, title: "👍 ظروف جيدة", msg: "الظروف مناسبة للصيد. تحقق من توقيت المد والجزر لاختيار أفضل نافذة." };
    if (fishingScore >= 40) return { type: "warning" as const, title: "⚠️ ظروف متوسطة", msg: "الصيد ممكن لكنه قد يكون صعباً. ركز على النقاط العميقة واستخدم طعماً طبيعياً." };
    return { type: "danger" as const, title: "❌ ظروف صعبة", msg: "الرياح القوية أو نمط الضغط/الحرارة غير الملائم قد يقلل النشاط. فكر في تأجيل الرحلة أو الصيد في القنوات العميقة المحمية." };
  };

  const condition = getCondition();

  const waveHeight = (wind / 50) * 40;
  const sunOpacity = Math.max(0.2, 1 - cloudCover / 100);
  const cloudCount = Math.round((cloudCover / 100) * 6);
  const skyTop = cloudCover > 65 ? "#9ca3af" : cloudCover > 30 ? "#b0c4de" : "#87CEEB";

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
              <Cloud className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">محطة الطقس والصيد — Solunar Weather</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">حساب الظروف المثالية للصيد</p>
            </div>
          </div>
          <div className={cn(
            "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
            condition.type === "success" ? "bg-emerald-50 border-emerald-300 text-emerald-700" :
            condition.type === "danger" ? "bg-rose-50 border-rose-300 text-rose-700" :
            condition.type === "warning" ? "bg-amber-50 border-amber-300 text-amber-700" :
            "bg-blue-50 border-blue-300 text-blue-700"
          )}>
            التقييم: {fishingScore}/100
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 shrink-0 space-y-2">
            <div className="overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-md p-2">
              <svg viewBox="0 0 240 160" className="w-full h-full">
                <defs>
                  <linearGradient id="skyGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={skyTop} />
                    <stop offset="100%" stopColor="#e0f0ff" />
                  </linearGradient>
                  <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#1e3a5f" />
                  </linearGradient>
                </defs>

                <rect width="240" height="160" fill="url(#skyGrad2)" rx="8" />

                <motion.circle
                  cx={180} cy={35} r={18}
                  fill="#fbbf24"
                  opacity={sunOpacity}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
                <motion.circle
                  cx={180} cy={35} r={22}
                  fill="#fde68a"
                  opacity={sunOpacity * 0.3}
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />

                {Array.from({ length: cloudCount }).map((_, i) => (
                  <motion.g key={i} animate={{ x: [0, 5, 0] }} transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.8 }}>
                    <ellipse cx={30 + i * 50} cy={25 + i * 8} rx={15} ry={8} fill="#d1d5db" opacity={0.7} />
                    <ellipse cx={25 + i * 50} cy={23 + i * 8} rx={10} ry={6} fill="#e5e7eb" opacity={0.6} />
                  </motion.g>
                ))}

                {wind > 15 && Array.from({ length: 3 }).map((_, i) => (
                  <motion.line
                    key={i}
                    x1={10} y1={50 + i * 20}
                    x2={60} y2={48 + i * 20}
                    stroke="#94a3b8"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    animate={{ x1: [10, 5], x2: [60, 55] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.3 }}
                  />
                ))}

                <motion.path
                  d={`M0,${90 - waveHeight / 2} Q30,${80 - waveHeight} 60,${90 - waveHeight / 2} T120,${90 - waveHeight / 2} T180,${90 - waveHeight / 2} T240,${90 - waveHeight / 2}`}
                  fill="url(#seaGrad)"
                  stroke="#2563eb"
                  strokeWidth="2"
                  animate={{ d: [
                    `M0,${90 - waveHeight / 2} Q30,${80 - waveHeight} 60,${90 - waveHeight / 2} T120,${90 - waveHeight / 2} T180,${90 - waveHeight / 2} T240,${90 - waveHeight / 2}`,
                    `M0,${92 - waveHeight / 2} Q30,${82 - waveHeight} 60,${92 - waveHeight / 2} T120,${92 - waveHeight / 2} T180,${92 - waveHeight / 2} T240,${92 - waveHeight / 2}`,
                  ]}}
                  transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }}
                />

                <rect x="0" y="92" width="240" height="68" fill="url(#seaGrad)" />

                {Array.from({ length: 3 }).map((_, i) => (
                  <motion.g key={i} animate={{ y: [0, -2, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}>
                    <text x={40 + i * 70} y={110 + i * 12} fontSize="10">🐟</text>
                  </motion.g>
                ))}

                <text x="120" y="148" fontSize="6" textAnchor="middle" fill="#93c5fd">
                  {wind >= 30 ? "بحر هائج" : wind > 15 ? "بحر متوسط" : "بحر هادئ"}
                </text>
              </svg>
            </div>

            <div className={cn(
              "p-3 rounded-xl text-center font-bold text-lg border-2",
              isStormWind ? "bg-rose-50 border-rose-300 text-rose-700" :
              fishingScore >= 80 ? "bg-emerald-50 border-emerald-300 text-emerald-700" :
              fishingScore >= 60 ? "bg-blue-50 border-blue-300 text-blue-700" :
              fishingScore >= 40 ? "bg-amber-50 border-amber-300 text-amber-700" :
              "bg-rose-50 border-rose-300 text-rose-700"
            )}>
              {isStormWind ? "❌ رياح عاصفة — غير مناسب" :
               fishingScore >= 80 ? "🏆 رحلة مثالية!" :
               fishingScore >= 60 ? "✅ وقت مناسب" :
               fishingScore >= 40 ? "⚠️ صيد متوسط" :
               "❌ بحر صعب"}
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <Slider label="الضغط الجوي (hPa)" value={pressure} min={950} max={1050} unit="hPa" color="blue" onChange={(e) => setPressure(Number(e.target.value))} />

            <div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">اتجاه الضغط</div>
              <div className="grid grid-cols-3 gap-2">
                {trendOptions.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setPressureTrend(t.id)}
                    className={cn(
                      "p-2 rounded-xl text-xs font-bold border-2 transition-all",
                      pressureTrend === t.id
                        ? "bg-blue-50 border-blue-400 text-blue-700"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-blue-50/50"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <Slider label="سرعة الرياح (km/h)" value={wind} min={0} max={50} unit="km/h" color="amber" onChange={(e) => setWind(Number(e.target.value))} />

            <div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">نوع السمك المستهدف</div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {speciesOptions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSpecies(s.id)}
                    className={cn(
                      "p-2 rounded-xl text-xs font-bold border-2 transition-all",
                      species === s.id
                        ? "bg-blue-50 border-blue-400 text-blue-700"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-blue-50/50"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <Slider label={`حرارة الماء (°C) — نطاق ${selectedSpecies.label}: ${selectedSpecies.min}–${selectedSpecies.max}°C`} value={waterTemp} min={10} max={35} unit="°C" color="rose" onChange={(e) => setWaterTemp(Number(e.target.value))} />
            <Slider label="الغطاء السحابي (%)" value={cloudCover} min={0} max={100} unit="%" color="blue" onChange={(e) => setCloudCover(Number(e.target.value))} />
            <Slider label="نشاط سولونار (تقدير تقليدي %)" value={solunarRating} min={0} max={100} unit="%" color="purple" onChange={(e) => setSolunarRating(Number(e.target.value))} />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Alert type={condition.type} title={condition.title}>{condition.msg}</Alert>
          <Alert type="info" title="📊 تفاصيل التقييم">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-center">
                <Gauge size={16} className="inline text-blue-500" />
                <span className="block text-xs mt-1">الضغط: {pressure > 1022 ? "مرتفع" : pressure >= 1010 ? "متوسط" : "منخفض"} / {pressureTrend === "falling" ? "هابط" : pressureTrend === "rising" ? "صاعد" : "مستقر"}</span>
              </div>
              <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-center">
                <Wind size={16} className="inline text-amber-500" />
                <span className="block text-xs mt-1">الرياح: {wind < 5 ? "سكون" : wind <= 20 ? "نسيم مناسب" : wind < 30 ? "قوية" : "عاصفة"}</span>
              </div>
              <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-center">
                <Thermometer size={16} className="inline text-rose-500" />
                <span className="block text-xs mt-1">الماء: {waterTemp >= selectedSpecies.min && waterTemp <= selectedSpecies.max ? "ضمن نطاق النوع" : "خارج النطاق المفضّل"}</span>
              </div>
              <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-center">
                <Sun size={16} className="inline text-purple-500" />
                <span className="block text-xs mt-1">سولونار: {solunarRating > 70 ? "قوي" : solunarRating > 40 ? "متوسط" : "ضعيف"} (فرضية)</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              ملاحظة: التقييم مؤشر تعليمي تقريبي مبني على أنماط ميدانية، وليس تنبؤاً مؤكداً. اتجاه الضغط والغطاء السحابي مُدخلان مستقلان؛ فالسحب ليست نتيجة قراءة البارومتر. سولونار فرضية تحتاج اختباراً محلياً.
            </p>
          </Alert>
        </div>
      </div>
    </div>
  );
};
