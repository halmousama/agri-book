import { useState } from "react";
import { Fish, Map } from "lucide-react";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

const terrainZones = [
  { label: "شاطئ رملي", depth: 0.16, fish: 0 },
  { label: "حاجز صخري/مرجاني", depth: 0.36, fish: 2 },
  { label: "جرف محلي (Drop-off)", depth: 0.62, fish: 3 },
  { label: "حفرة عميقة", depth: 0.86, fish: 4 },
];

export const BathymetrySim = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [tideLevel, setTideLevel] = useState(50);
  const [activeZone, setActiveZone] = useState(1);

  const tideHeight = 20 + (tideLevel / 100) * 25;
  const waterSurface = 100 - tideHeight;

  // Keep zone markers and fish inside the water column: below the surface and above the seabed.
  const getFishDepth = (zoneIdx: number) => {
    const top = waterSurface + 8;
    const bottom = 136;
    return top + terrainZones[zoneIdx].depth * (bottom - top);
  };

  const getDiagnosis = () => {
    const z = terrainZones[activeZone];
    if (tideLevel < 25) return { type: "warning" as const, title: "مد منخفض — الجزر", msg: "الأسماك تبتعد عن الشاطئ. ركز على الحفر والقنوات العميقة. ملاحظة ميدانية: يذكر صيادون أن الحبار والقرنيط ينشطان في الجزر." };
    if (tideLevel > 75) return { type: "success" as const, title: "مد مرتفع — قرب الذروة", msg: "المد العالي يغمر مناطق جديدة تجلب الطعام. لكن التيار يهدأ مؤقتاً عند ذروة المد (Slack)، فالأفضل عادة منتصف مراحل الحركة. جرّب قرب الشواطئ والصخور." };
    if (z.fish >= 3) return { type: "info" as const, title: `منطقة واعدة: ${z.label}`, msg: "المنحدرات والحفر العميقة ملاذ الأسماك الكبيرة. هذه النقاط تستحق التركيز في هذا الوقت." };
    return { type: "info" as const, title: `منطقة: ${z.label}`, msg: "المنطقة معتدلة. السمك موجود لكنه ليس في ذروة نشاطه. جرب تغيير العمق أو الطعم." };
  };

  const diag = getDiagnosis();
  const activeZoneData = terrainZones[activeZone];

  const skyTop = isDark ? "#0f2742" : "#87CEEB";
  const skyBottom = isDark ? "#1e3a5f" : "#b0e0ff";
  const waveStroke = isDark ? "#93c5fd" : "#3b82f6";
  const terrainTop = isDark ? "#5b3a24" : "#8B4513";
  const terrainBottom = isDark ? "#3f2a1a" : "#654321";
  const zoneLabelFill = isDark ? "#e2e8f0" : "#f8fafc";
  const zoneLabelStroke = isDark ? "#0f172a" : "#1e293b";
  const titleFill = isDark ? "#cbd5e1" : "#475569";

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
              <Map className="text-white" size={22} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">مختبر التضاريس البحرية — Bathymetry</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">حركة المد تغير وجه قاع البحر</p>
            </div>
          </div>
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              diag.type === "success" ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300" :
              diag.type === "warning" ? "bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300" :
              "bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
            )}>
            {tideLevel < 25 ? "🌊 جزر" : tideLevel > 75 ? "🌊 مد عالي" : "🌊 مد متوسط"}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 shrink-0 space-y-2">
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-2">
              <svg
                viewBox="0 0 300 200"
                className="w-full h-full"
                role="img"
                aria-label={`مقطع عرضي لقاع البحر عند منسوب مد ${tideLevel}%، المنطقة المختارة: ${activeZoneData.label}`}
              >
                <title>مقطع عرضي لقاع البحر يوضح عمق الماء والمناطق البحرية والأسماك</title>
                <defs>
                  <linearGradient id="bathySkyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={skyTop} />
                    <stop offset="100%" stopColor={skyBottom} />
                  </linearGradient>
                  <linearGradient id="bathyWaterGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                <rect width="300" height="200" fill="url(#bathySkyGrad)" rx="8" />

                <path
                  d={`M0,${waterSurface} Q25,${waterSurface - 6} 50,${waterSurface} T100,${waterSurface} T150,${waterSurface} T200,${waterSurface} T250,${waterSurface} T300,${waterSurface}`}
                  fill="none"
                  stroke={waveStroke}
                  strokeWidth="3"
                />

                <rect x="0" y={waterSurface} width="300" height={200 - waterSurface} fill="url(#bathyWaterGrad)" />

                <path d={`M0,150 Q40,140 60,155 Q80,170 100,148 Q120,130 140,165 Q160,185 180,155 Q200,130 220,175 Q240,190 260,145 Q280,135 300,160 L300,200 L0,200 Z`} fill={terrainTop} opacity="0.7" />
                <path d={`M0,160 Q40,150 60,165 Q80,178 100,158 Q120,142 140,175 Q160,192 180,165 Q200,145 220,182 Q240,195 260,155 Q280,146 300,168 L300,200 L0,200 Z`} fill={terrainBottom} opacity="0.5" />

                {terrainZones.map((zone, i) => {
                  const fx = 40 + i * 70;
                  const fy = getFishDepth(i);
                  const isTarget = activeZone === i;
                  return (
                    <g key={i}>
                      <circle
                        cx={fx}
                        cy={fy}
                        r={isTarget ? 8 : 5}
                        fill={isTarget ? "#fbbf24" : "#94a3b8"}
                        className={isTarget ? "animate-pulse" : undefined}
                      />
                      {zone.fish > 0 && Array.from({ length: zone.fish }).map((_, fi) => (
                        <text
                          key={fi}
                          x={fx - 12 + (fi % 2) * 24}
                          y={fy - 6 + Math.floor(fi / 2) * 11}
                          fontSize="10"
                          textAnchor="middle"
                        >
                          🐟
                        </text>
                      ))}
                      <text
                        x={fx}
                        y={194}
                        fontSize="6"
                        textAnchor="middle"
                        fill={zoneLabelFill}
                        stroke={zoneLabelStroke}
                        strokeWidth="2"
                        paintOrder="stroke"
                      >
                        {zone.label}
                      </text>
                    </g>
                  );
                })}

                <text x="150" y="14" fontSize="8" fill={titleFill} textAnchor="middle" fontWeight="bold">مقطع عرضي في قاع البحر</text>
              </svg>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            <Slider
              label="منسوب المد ( Tide Level )"
              aria-label="منسوب المد"
              value={tideLevel}
              min={0}
              max={100}
              unit="%"
              color="blue"
              onChange={(e) => setTideLevel(Number(e.target.value))}
            />

            <div className="grid grid-cols-2 gap-2">
              {terrainZones.map((zone, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setActiveZone(i)}
                  aria-pressed={activeZone === i}
                  className={cn(
                    "p-3 rounded-xl text-xs font-bold border-2 transition-all text-right",
                    activeZone === i
                      ? "bg-blue-50 dark:bg-blue-900/40 border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-200 shadow-md"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-blue-50/50 dark:hover:bg-slate-700"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Fish size={14} className={activeZone === i ? "text-blue-500" : "text-slate-600 dark:text-slate-400"} aria-hidden="true" />
                    <span>{zone.label}</span>
                  </div>
                  <span className="block mt-1 text-[10px] text-slate-600 dark:text-slate-400">
                    {zone.fish === 0 ? "لا أسماك" : zone.fish > 2 ? "🐟🐟🐟 نشاط عالي" : "🐟🐟 نشاط متوسط"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Alert type={diag.type} title={diag.title}>{diag.msg}</Alert>
          <Alert type="info" title="💡 نصيحة الخبير">
            تغيير منسوب المد قد يغيّر أماكن وقوف السمك ومسارات التيار بشكل ملحوظ. في المتوسط يبلغ المد عادة بضع عشرات من السنتيمترات، لكنه يزيد في مناطق مثل خليج قابس؛ ادرس خريطة الأعماق (Bathymetry) وجدول مد منطقتك قبل كل رحلة.
          </Alert>
        </div>
      </div>
    </div>
  );
};
