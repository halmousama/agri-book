import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LogEntry {
  time: string;
  text: string;
  type: "info" | "success" | "warning" | "error" | "system";
}

const analyzeSteps: LogEntry[] = [
  { time: "13:00:01", text: "System ⚡ Querying ThingsBoard API...", type: "system" },
  { time: "13:00:02", text: "Fetching latest telemetry from Sector 4...", type: "info" },
  { time: "13:00:03", text: "Soil moisture: 28% of available water (target 50%, irrigation threshold 35%, alarm 30%)", type: "warning" },
  { time: "13:00:04", text: "Air temperature: 41.0°C at station #7", type: "info" },
  { time: "13:00:05", text: "Reading local weather-station forecast (optional Open-Meteo sync if online)...", type: "info" },
  { time: "13:00:06", text: "Forecast: temp peak at 14:30 (47°C), no rain", type: "warning" },
  { time: "13:00:07", text: "Loading farmOS history for Sector 4 (wheat, 0.25 ha)...", type: "info" },
  { time: "13:00:08", text: "Last irrigation: 3 days ago (16:00)", type: "info" },
  { time: "13:00:09", text: "Crop evapotranspiration (ETc): 8.2 mm/day", type: "info" },
  { time: "13:00:10", text: "Running local LLM (phi-4-mini)...", type: "system" },
  { time: "13:00:11", text: "--- Reasoning ---", type: "system" },
  { time: "13:00:12", text: "Input: moisture=28%, temp=41.0°C, forecast=47°C peak, stage=grain filling", type: "info" },
  { time: "13:00:13", text: "Rule #1: Do NOT irrigate during peak heat (>40°C)", type: "info" },
  { time: "13:00:14", text: "Rule #2: Midday evaporation losses are high; irrigate in late afternoon", type: "info" },
  { time: "13:00:15", text: "Rule #3: Wheat at grain filling needs one last light irrigation before maturity", type: "info" },
  { time: "13:00:16", text: "✅ Decision: DELAY irrigation until 16:00", type: "success" },
  { time: "13:00:17", text: "Calculating a light maintenance dose from daily ETc (not a full refill to 50%) for 0.25 ha...", type: "info" },
  { time: "13:00:18", text: "Suggested volume: 2.4 mm = 24,000 L/ha → 6,000 L for 0.25 ha (light refill ≈ daily ETc; raises available water ~2.4 points, VPD ~4.2 kPa)", type: "info" },
  { time: "13:00:19", text: "Saving decision to farmOS log...", type: "info" },
  { time: "13:00:20", text: "✅ Analysis complete. Irrigation scheduled for 16:00.", type: "success" },
];

const AiBrainSim = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [visibleLogs, setVisibleLogs] = useState<number>(0);
  const [irrigationScheduled, setIrrigationScheduled] = useState(false);
  const runIdRef = useRef(0);
  const pendingRef = useRef<{ id: ReturnType<typeof setTimeout>; resolve: (ok: boolean) => void } | null>(null);

  const cancelPending = useCallback(() => {
    const pending = pendingRef.current;
    if (pending) {
      clearTimeout(pending.id);
      pendingRef.current = null;
      pending.resolve(false);
    }
  }, []);

  // إلغاء أي تشغيل جارٍ عند إزالة المكوّن
  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      cancelPending();
    };
  }, [cancelPending]);

  const startAnalysis = useCallback(async () => {
    if (isAnalyzing) return;
    const runId = ++runIdRef.current;
    setIsAnalyzing(true);
    setVisibleLogs(0);
    setIrrigationScheduled(false);

    const wait = (ms: number) =>
      new Promise<boolean>((resolve) => {
        const id = setTimeout(() => {
          pendingRef.current = null;
          resolve(true);
        }, ms);
        pendingRef.current = { id, resolve };
      });

    for (let i = 0; i < analyzeSteps.length; i++) {
      const ok = await wait(150 + Math.random() * 100);
      if (!ok || runIdRef.current !== runId) return;
      setVisibleLogs(i + 1);
    }

    if (runIdRef.current !== runId) return;
    setIsAnalyzing(false);
    setIrrigationScheduled(true);
  }, [isAnalyzing]);

  const reset = useCallback(() => {
    runIdRef.current += 1;
    cancelPending();
    setIsAnalyzing(false);
    setVisibleLogs(0);
    setIrrigationScheduled(false);
  }, [cancelPending]);

  return (
    <div className="my-8 rounded-2xl bg-slate-900/90 border border-blue-500/20 overflow-hidden shadow-2xl shadow-blue-900/20">
      {/* Header */}
      <div className="px-5 py-3 border-b border-blue-500/10 bg-gradient-to-r from-blue-900/30 to-indigo-900/30">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isAnalyzing ? 'bg-blue-500 animate-pulse' : 'bg-slate-500'}`} />
          <span className="text-xs font-bold text-blue-300 tracking-wider uppercase">
            AI Brain Simulator
          </span>
        </div>
        <h3 className="text-sm font-bold text-white mt-1">
          🧠 العقل الرقمي — ThingsBoard + Ollama + farmOS
        </h3>
      </div>

      {/* Split screen */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
        {/* LEFT: ThingsBoard UI */}
        <div className="border-l border-blue-500/10 bg-slate-900/50 min-h-[280px]">
          <div className="px-4 py-2 bg-slate-800/50 border-b border-blue-500/10">
            <span className="text-[10px] font-bold text-blue-300/90">ThingsBoard Dashboard</span>
          </div>
          <div className="p-4 space-y-3">
            {/* Dashboard header */}
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-400">Sector 4 — Soil Monitoring</div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-900/30 text-blue-300 border border-blue-500/20">
                SNAPSHOT 13:00
              </span>
            </div>

            {/* Moisture gauge */}
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-slate-300">رطوبة التربة</span>
                <span className="text-lg font-extrabold text-red-400">
                  28%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-red-500"
                  initial={false}
                  animate={{ width: '28%' }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <div className="text-[10px] mt-1 text-slate-400">الهدف 50% · عتبة الري 35% · عتبة الإنذار 30%</div>
            </div>

            {/* Temperature */}
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-300">حرارة الهواء</span>
                <span className="text-lg font-extrabold text-orange-400">41.0°C</span>
              </div>
            </div>

            {/* Alert card */}
            <div className="p-3 rounded-xl bg-red-900/30 border border-red-500/30">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-xs font-bold text-red-300">⚠️ إنذار!</span>
              </div>
              <div className="text-[11px] text-red-200 mt-1 leading-relaxed">
                رطوبة القطاع 4: 28% عند 13:00<br />
                أقل من عتبة الإنذار (30%) منذ ساعة
              </div>
            </div>

            {/* Scheduled notification */}
            <AnimatePresence>
              {irrigationScheduled && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-3 rounded-xl bg-emerald-900/30 border border-emerald-500/30"
                  role="status"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-300">✅ تم الجدولة</span>
                  </div>
                  <div className="text-[11px] text-emerald-200 mt-1">
                    الري المجدول: 16:00 — 2.4 مم (6,000 لتر لـ0.25 هكتار) ريّة خفيفة أخيرة تعويض ~ETc اليومي
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT: Terminal */}
        <div className="bg-slate-950 min-h-[280px]">
          <div className="px-4 py-2 bg-slate-900 border-b border-blue-500/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[10px] font-bold text-slate-400">Ollama Terminal — phi-4-mini</span>
            </div>
            <span className="text-[10px] text-slate-400">local</span>
          </div>
          <div
            className="p-4 font-mono text-[11px] leading-relaxed h-[280px] overflow-y-auto"
            dir="ltr"
            role="log"
            aria-live="polite"
            aria-label="سجل تحليل الذكاء الاصطناعي"
          >
            <div className="text-emerald-400 mb-2">
              $ <span className="text-slate-300">ollama run phi-4-mini</span>
            </div>
            <div className="text-slate-400 mb-2">
              &gt; Analyzing sensor data from Sector 4...
            </div>
            
            {Array.from({ length: visibleLogs }).map((_, i) => {
              const log = analyzeSteps[i];
              const colorMap: Record<string, string> = {
                info: "text-slate-300",
                success: "text-emerald-400",
                warning: "text-amber-300",
                error: "text-red-400",
                system: "text-blue-300",
              };
              
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`${colorMap[log.type]} whitespace-pre-wrap`}
                >
                  <span className="text-slate-400">[{log.time}]</span> {log.text}
                </motion.div>
              );
            })}
            
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-emerald-400 mt-1"
              >
                <span className="animate-pulse">▌</span>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="px-5 py-4 border-t border-blue-500/10 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={startAnalysis}
            disabled={isAnalyzing}
            className={`px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
              isAnalyzing
                ? "bg-slate-800 text-slate-400 cursor-not-allowed"
                : "bg-blue-700 hover:bg-blue-700 text-white"
            }`}
          >
            {isAnalyzing ? "🤔 جاري التحليل..." : "🤖 اسأل الذكاء المحلي"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-4 py-2 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all"
          >
            🔄 إعادة
          </button>
        </div>
      </div>

      {/* Diagnosis Panel */}
      <div className="px-5 py-4 border-t border-blue-500/10 bg-slate-900/80">
        <h4 className="text-xs font-bold text-blue-300 mb-3 tracking-wider uppercase">
          🧠 سير عمل الذكاء الاصطناعي
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="text-[10px] text-slate-400 mb-1">١. جمع البيانات</div>
            <div className="text-xs text-slate-300">ThingsBoard يقرأ المستشعرات</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="text-[10px] text-slate-400 mb-1">٢. التحليل</div>
            <div className="text-xs text-slate-300">Ollama يستخدم قواعد المزرعة</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="text-[10px] text-slate-400 mb-1">٣. القرار</div>
            <div className="text-xs text-slate-300">قرار مقيّد بحدود المتحكم الحتمية، ويُسجل في farmOS</div>
          </div>
        </div>
        {!isAnalyzing && visibleLogs === 0 && (
          <div className="mt-3 p-3 rounded-xl bg-blue-900/30 border border-blue-500/30 text-xs text-blue-200">
            🤖 اضغط "اسأل الذكاء المحلي" لمشاهدة كيف يحلل العقل الرقمي بيانات المستشعرات ويتخذ قرارات ذكية.
          </div>
        )}
      </div>
    </div>
  );
};

export { AiBrainSim };
export default AiBrainSim;
