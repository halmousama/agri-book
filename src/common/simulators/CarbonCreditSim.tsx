import { useState, useCallback, useEffect, useRef } from "react";
import { Scale, Sprout, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Alert } from "../components/ui/Alert";

type Practice = "tillage" | "no_till" | "cover_crops";

const MAX_CYCLES = 8;
const FARM_AREA_HA = 100;
const INITIAL_SOC = 1.5; // % of soil mass in 0–30 cm
const PRICE_PER_TCO2E = 15; // illustrative voluntary-market price ($/tCO2e)

// ΔSOC percentage points per year (illustrative; all within ~0.2–1 tCO2e/ha/yr).
const SOC_DELTA: Record<Practice, number> = {
  tillage: -0.006,
  no_till: 0.003,
  cover_crops: 0.006,
};

// 0–30 cm soil mass ≈ 4,000 t/ha → 1% SOC ≈ 40 t C/ha; 1 t C = 44/12 t CO2e.
const SOC_PCT_TO_TCO2E = 40 * (44 / 12) * FARM_AREA_HA; // ≈ 14,667 tCO2e per 1% SOC over 100 ha

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const CarbonCreditSim = () => {
  const [practice, setPractice] = useState<Practice>("tillage");
  const [cycles, setCycles] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const cyclesRef = useRef(0);

  const deltaPerCycle = SOC_DELTA[practice];
  const soilCarbon = clamp(INITIAL_SOC + deltaPerCycle * cycles, 0.5, 5);
  const netCo2e = deltaPerCycle * cycles * SOC_PCT_TO_TCO2E; // >0 = removed from atmosphere
  const creditsSold = practice === "tillage" ? 0 : Math.max(0, netCo2e);
  const revenue = creditsSold * PRICE_PER_TCO2E;
  const soilActivity = Math.max(2, Math.round((soilCarbon - 1) * 30));
  const netTilt = clamp(netCo2e / 25, -25, 25);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      cyclesRef.current = Math.min(MAX_CYCLES, cyclesRef.current + 1);
      setCycles(cyclesRef.current);
      if (cyclesRef.current >= MAX_CYCLES) {
        clearInterval(interval);
        setIsActive(false);
      }
    }, 1200);
    return () => clearInterval(interval);
  }, [isActive]);

  const toggleRun = useCallback(() => {
    if (isActive) return;
    if (cycles >= MAX_CYCLES) {
      cyclesRef.current = 0;
      setCycles(0);
    }
    setIsActive(true);
  }, [isActive, cycles]);

  const choosePractice = useCallback((p: Practice) => {
    if (isActive) return;
    setPractice(p);
    cyclesRef.current = 0;
    setCycles(0);
  }, [isActive]);

  const resetSim = useCallback(() => {
    setIsActive(false);
    cyclesRef.current = 0;
    setCycles(0);
    setPractice("tillage");
  }, []);

  const annualRateHa = cycles > 0 ? netCo2e / cycles / FARM_AREA_HA : 0;

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-blue-200 dark:border-blue-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl shadow-lg shadow-emerald-500/30">
              <Scale className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">زراعة الكربون — أرصدة CO₂e</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">كل رصيد = 1 طن CO₂ مكافئ (tCO₂e) — وليس طن كربون خالص</p>
            </div>
          </div>
          <div className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2", creditsSold > 0 ? "bg-emerald-100 dark:bg-emerald-900/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200" : practice === "tillage" && cycles > 0 ? "bg-rose-100 dark:bg-rose-900/40 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200" : "bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200")}>
            {creditsSold > 0 ? `${creditsSold.toFixed(0)} tCO₂e مبيعة ✅` : practice === "tillage" && cycles > 0 ? "انبعاث كربون ❌" : "بانتظار الدورة"}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center relative [--svg-bg:#f1f5f9] dark:[--svg-bg:#1e293b] [--svg-ink:#334155] dark:[--svg-ink:#e2e8f0] [--svg-muted:#475569] dark:[--svg-muted:#cbd5e1] [--svg-good:#15803d] dark:[--svg-good:#86efac] [--svg-warn:#b45309] dark:[--svg-warn:#fbbf24] [--svg-bad:#b91c1c] dark:[--svg-bad:#fca5a5]">
            <svg viewBox="0 0 200 280" className="w-full h-full" role="img" aria-label="ميزان يقارن الكربون المخزّن في التربة بالانبعاثات">
              <title>ميزان الكربون: صافي الإزالة وكربون التربة العضوي</title>
              <rect width="200" height="280" fill="var(--svg-bg)" rx="8" />

              {/* === Balance Scale === */}
              <g transform="translate(100, 60)">
                <line x1="-60" y1="0" x2="60" y2="0" stroke="var(--svg-muted)" strokeWidth="2" />
                <line x1="0" y1="0" x2="0" y2="30" stroke="var(--svg-muted)" strokeWidth="2" />
                <polygon points="-5,30 5,30 8,40 -8,40" fill="var(--svg-muted)" />

                {/* Net CO2e removed/emitted */}
                <motion.g initial={{ rotate: netTilt }} animate={{ rotate: netTilt }} style={{ transformOrigin: "-60px 0px" }}>
                  <line x1="-60" y1="0" x2="-80" y2="40" stroke="var(--svg-muted)" strokeWidth="1.5" />
                  <rect x="-95" y="30" width="30" height="25" rx="4" fill={netCo2e < 0 ? "#ef4444" : netCo2e > 0 ? "#22c55e" : "#f59e0b"} opacity={0.7} />
                  <text x="-80" y="68" textAnchor="middle" fontSize="6" fill="var(--svg-ink)">صافي الإزالة</text>
                  <text x="-80" y="79" textAnchor="middle" fontSize="6.5" fill={netCo2e < 0 ? "var(--svg-bad)" : netCo2e > 0 ? "var(--svg-good)" : "var(--svg-warn)"} fontWeight="bold">{netCo2e.toFixed(0)} t</text>
                </motion.g>

                {/* Soil organic carbon */}
                <motion.g initial={{ rotate: -netTilt }} animate={{ rotate: -netTilt }} style={{ transformOrigin: "60px 0px" }}>
                  <line x1="60" y1="0" x2="80" y2="40" stroke="var(--svg-muted)" strokeWidth="1.5" />
                  <rect x="65" y="30" width="30" height="25" rx="4" fill={soilCarbon > INITIAL_SOC ? "#22c55e" : soilCarbon < INITIAL_SOC ? "#f59e0b" : "#94a3b8"} opacity={0.7} />
                  <text x="80" y="68" textAnchor="middle" fontSize="6" fill="var(--svg-ink)">كربون التربة SOC</text>
                  <text x="80" y="79" textAnchor="middle" fontSize="6.5" fill={soilCarbon > INITIAL_SOC ? "var(--svg-good)" : soilCarbon < INITIAL_SOC ? "var(--svg-warn)" : "var(--svg-ink)"} fontWeight="bold">{soilCarbon.toFixed(2)}%</text>
                </motion.g>
              </g>

              {/* === Soil profile === */}
              <g transform="translate(10, 160)">
                <rect x="0" y="0" width="180" height="50" rx="4" fill="#451a03" stroke="#78350f" strokeWidth="0.5" />
                {practice !== "tillage" && [...Array(soilActivity)].map((_, i) => (
                  <motion.circle key={`c-${i}`} cx={10 + ((i * 37) % 160)} cy={5 + ((i * 23) % 40)} r={2}
                    fill="#4ade80" opacity={0.6}
                    initial={{ opacity: 0.6 }} animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }} />
                ))}
                {practice === "tillage" && [...Array(3)].map((_, i) => (
                  <motion.circle key={`co2-${i}`} cx={30 + i * 60} cy={24 - i * 6} r={3} fill="#ef4444" opacity={0.5}
                    initial={{ opacity: 0.5 }} animate={{ opacity: [0.5, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }} />
                ))}
              </g>

              {/* Income notification */}
              {creditsSold > 0 && (
                <g transform="translate(15, 230)">
                  <rect x="0" y="0" width="170" height="22" rx="6" fill="rgba(5,150,105,0.2)" stroke="rgba(5,150,105,0.4)" strokeWidth="0.5" />
                  <text x="85" y="14" textAnchor="middle" fontSize="6.5" fill="var(--svg-ink)">💰 بيع {creditsSold.toFixed(0)} tCO₂e بـ ${revenue.toFixed(0)}</text>
                </g>
              )}
            </svg>
          </div>

          <div className="flex-1 space-y-3">
            <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl p-4 border border-emerald-200 dark:border-emerald-500/30">
              <div className="flex items-center gap-2 mb-3">
                <Sprout size={16} className="text-emerald-700 dark:text-emerald-400" />
                <span className="text-sm font-bold text-emerald-800 dark:text-emerald-200">الممارسة الزراعية (دورة = سنة)</span>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => choosePractice("tillage")} disabled={isActive} aria-pressed={practice === "tillage"}
                  className={cn("w-full py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", practice === "tillage" ? "bg-rose-700 text-white shadow-lg shadow-rose-900/30" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                  🚜 حراثة عميقة (تفقد الكربون)
                </button>
                <button onClick={() => choosePractice("no_till")} disabled={isActive} aria-pressed={practice === "no_till"}
                  className={cn("w-full py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", practice === "no_till" ? "bg-emerald-700 text-white shadow-lg shadow-emerald-900/30" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                  🌱 زراعة بدون حراثة (No-Till)
                </button>
                <button onClick={() => choosePractice("cover_crops")} disabled={isActive} aria-pressed={practice === "cover_crops"}
                  className={cn("w-full py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", practice === "cover_crops" ? "bg-emerald-700 text-white shadow-lg shadow-emerald-900/30" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600")}>
                  🌿 محاصيل تغطية (Cover Crops + No-Till)
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={toggleRun} disabled={isActive}
                className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", isActive ? "bg-slate-300 dark:bg-slate-600 text-slate-600 dark:text-slate-300 cursor-not-allowed" : "bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-800 text-white shadow-lg shadow-emerald-900/30")}>
                {isActive ? "⏳ جاري..." : cycles >= MAX_CYCLES ? "▶ إعادة التشغيل" : "▶ تشغيل الدورة"}
              </button>
              <button onClick={resetSim}
                className="flex-1 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2">
                <RefreshCw size={16} /> إعادة ضبط
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">كربون التربة SOC</div>
                <div className={cn("text-lg font-black font-mono", soilCarbon > INITIAL_SOC ? "text-emerald-700 dark:text-emerald-400" : soilCarbon < INITIAL_SOC ? "text-amber-700 dark:text-amber-400" : "text-slate-600 dark:text-slate-300")}>{soilCarbon.toFixed(2)}%</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">السنوات</div>
                <div className="text-lg font-black font-mono text-cyan-700 dark:text-cyan-400">{cycles}/{MAX_CYCLES}</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">الإيراد</div>
                <div className={cn("text-lg font-black font-mono", revenue > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-slate-600 dark:text-slate-300")}>${revenue.toFixed(0)}</div>
              </div>
            </div>

            <motion.div key={`carbon-${practice}-${cycles}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {practice === "tillage" && cycles > 0 ? (
                <Alert type="danger" title="🚨 الحراثة تفقد الكربون!">
                  كربون التربة نزل من {INITIAL_SOC.toFixed(2)}% إلى {soilCarbon.toFixed(2)}% (انبعاث صافٍ نحو {Math.abs(netCo2e).toFixed(0)} tCO₂e على 100 هكتار).
                  الحراثة تعرض الكربون حديث التخزين للأكسجين فيتحول جزء كبير منه إلى CO₂ خلال أشهر إلى سنوات، بينما يبقى الكربون المرتبط بالمعادن أطول.
                  لا تُصدر أرصدة لأن صافي الإزالة سلبي.
                </Alert>
              ) : creditsSold > 0 ? (
                <Alert type="success" title="✅ أرصدة CO₂e مبنية على تغيّر مقاس">
                  بعد {cycles} سنوات: SOC {soilCarbon.toFixed(2)}%، وصافي الإزالة {netCo2e.toFixed(0)} tCO₂e على 100 هكتار
                  (≈ {annualRateHa.toFixed(2)} tCO₂e/هكتار/سنة). بِيعت الأرصدة بسعر توضيحي {PRICE_PER_TCO2E}$/tCO₂e فبلغ الإيراد ${revenue.toFixed(0)}.
                  في الواقع يُشترط التحقق من الإضافة (Additionality) والديمومة (Permanence) وMRV (كثافة ظاهرية/ESM، 3–5 سنوات)
                  ويُحتفظ باحتياطي مخاطر (Buffer pool).
                </Alert>
              ) : cycles > 0 ? (
                <Alert type="info" title="🌱 كربون يتراكم في التربة">
                  {practice === "no_till"
                    ? "بدون حراثة، يبدأ الكربون بالتخزين تدريجياً؛ معدل واقعي في المناطق شبه الجافة نحو 0.2–1 tCO₂e/هكتار/سنة."
                    : "محاصيل التغطية تسحب CO₂ وتحوّله إلى كربون عضوي عبر الجذور."}
                </Alert>
              ) : (
                <Alert type="info" title="⚖️ اختر ممارستك الزراعية">
                  المثال التوضيحي: 100 هكتار، SOC ابتدائي {INITIAL_SOC.toFixed(2)}% في 0–30 سم، دورة = سنة.
                  الرصيد = 1 طن CO₂ مكافئ (1 طن كربون = 3.67 طن CO₂e). جرّب الممارسات لترى الفرق في SOC والأرصدة.
                </Alert>
              )}
            </motion.div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              نموذج توضيحي مبسّط: المعدلات والأسعار تقديرية وليست بيانات سوق؛ السوق الطوعي يختلف عن آلية المادة 6،
              وأسعار الأرصدة غالباً 5–50$/tCO₂e (وأعلى للأرصدة عالية الجودة).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
