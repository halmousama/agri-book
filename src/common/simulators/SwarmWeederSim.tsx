import { useState, useCallback, useEffect } from "react";
import { Bot, Crosshair, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";

interface Plant { id: number; x: number; y: number; isWeed: boolean; alive: boolean; }
interface Robot { id: number; x: number; y: number; }
interface Flash { x: number; y: number; id: number; }
interface Stats { killed: number; missed: number; cropsBurnt: number; }
type SimStatus = "idle" | "running" | "done";
interface SwarmState {
  plants: Plant[];
  robots: Robot[];
  stats: Stats;
  cyclesRun: number;
  flashes: Flash[];
  status: SimStatus;
}

const MAX_CYCLES = 10;
const ROBOTS = 2;

const makePlants = (): Plant[] =>
  Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: 15 + Math.random() * 140,
    y: 15 + Math.random() * 150,
    isWeed: Math.random() < 0.35,
    alive: true,
  }));

const makeInitialState = (): SwarmState => ({
  plants: makePlants(),
  robots: [{ id: 0, x: 50, y: 50 }, { id: 1, x: 120, y: 100 }],
  stats: { killed: 0, missed: 0, cropsBurnt: 0 },
  cyclesRun: 0,
  flashes: [],
  status: "idle",
});

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Pure tick. First-stage classifier labels a weed correctly with probability = confidence.
// A crop is only zapped after a two-stage verification: both stages must wrongly flag it,
// so the false-positive probability is (1 - confidence)^2. This keeps 100% confidence
// deterministic (every weed found, no crop harmed) and 90% reliable (~74%), while low
// confidence remains mostly harmful but not impossible to succeed.
// Each robot scans alive plants (random order) until it finds a plant labelled as weed,
// fires one laser shot, then stops for that cycle.
const computeTick = (prev: SwarmState, confidence: number): SwarmState => {
  if (prev.status !== "running" || prev.cyclesRun >= MAX_CYCLES) return prev;
  if (!prev.plants.some((p) => p.isWeed && p.alive)) {
    return { ...prev, status: "done" };
  }
  const plants = prev.plants.map((p) => ({ ...p }));
  const flashList: Flash[] = [];
  let killed = 0;
  let missed = 0;
  let cropsBurnt = 0;
  const cycle = prev.cyclesRun;

  for (let r = 0; r < ROBOTS; r++) {
    const alive = plants.filter((p) => p.alive);
    if (alive.length === 0) break;
    // Random inspection order without replacement.
    const order = [...alive];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const falsePositive = (1 - confidence) ** 2;
    for (let k = 0; k < order.length; k++) {
      const target = order[k];
      if (!target.alive) continue;
      const labelledWeed = target.isWeed
        ? Math.random() < confidence
        : Math.random() < falsePositive;
      if (labelledWeed) {
        target.alive = false;
        if (target.isWeed) killed += 1;
        else cropsBurnt += 1;
        flashList.push({ x: target.x, y: target.y, id: cycle * 100 + r * 10 + k });
        break; // one laser shot per robot per cycle
      }
      if (target.isWeed) missed += 1;
    }
  }

  const cyclesRun = prev.cyclesRun + 1;
  const noWeedsLeft = plants.every((p) => !(p.isWeed && p.alive));
  const status: SimStatus = noWeedsLeft || cyclesRun >= MAX_CYCLES ? "done" : "running";

  return {
    plants,
    robots: prev.robots.map((rb) => ({
      ...rb,
      x: clamp(rb.x + (Math.random() - 0.5) * 30, 10, 170),
      y: clamp(rb.y + (Math.random() - 0.5) * 30, 10, 185),
    })),
    stats: {
      killed: prev.stats.killed + killed,
      missed: prev.stats.missed + missed,
      cropsBurnt: prev.stats.cropsBurnt + cropsBurnt,
    },
    cyclesRun,
    flashes: flashList,
    status,
  };
};

export const SwarmWeederSim = () => {
  const [aiConfidence, setAiConfidence] = useState(60);
  const [state, setState] = useState<SwarmState>(makeInitialState);

  useEffect(() => {
    if (state.status !== "running") return;
    const interval = setInterval(() => {
      setState((prev) => computeTick(prev, aiConfidence / 100));
    }, 1200);
    return () => clearInterval(interval);
  }, [state.status, aiConfidence]);

  const resetSim = useCallback(() => {
    setState(makeInitialState());
  }, []);

  const toggleRun = useCallback(() => {
    setState((prev) => {
      if (prev.status === "done") return prev;
      return { ...prev, status: prev.status === "running" ? "idle" : "running" };
    });
  }, []);

  const { plants, robots, stats, cyclesRun, flashes, status } = state;
  const totalWeeds = plants.filter((p) => p.isWeed).length;
  const totalWeedsKilled = stats.killed;
  const remainingWeeds = Math.max(0, totalWeeds - totalWeedsKilled);
  const attempts = stats.killed + stats.missed + stats.cropsBurnt;
  const accuracy = attempts > 0 ? Math.round((stats.killed / attempts) * 100) : 0;
  const isFinished = status === "done";
  const isRunning = status === "running";
  const isSuccess = isFinished && remainingWeeds === 0 && stats.cropsBurnt === 0;

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-zinc-200 dark:border-zinc-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-lg shadow-cyan-500/30">
              <Bot className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">سرب روبوتات إزالة الأعشاب — Swarm Weeder</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">ليزر ذكي لحرق الأعشاب الضارة دون مبيدات</p>
            </div>
          </div>
          <div className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2", isSuccess ? "bg-emerald-50 dark:bg-emerald-900/40 border-emerald-400/50 text-emerald-700 dark:text-emerald-300" : stats.cropsBurnt > 0 ? "bg-rose-50 dark:bg-rose-900/40 border-rose-400/50 text-rose-700 dark:text-rose-300" : "bg-amber-50 dark:bg-amber-900/40 border-amber-400/50 text-amber-700 dark:text-amber-300")}>
            {isSuccess ? "دقة عالية ✅" : stats.cropsBurnt > 0 ? "أخطاء! ❌" : isRunning ? "جاري المسح..." : isFinished ? "انتهى المسح" : "بانتظار التشغيل"}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center relative [--svg-bg:#f1f5f9] dark:[--svg-bg:#1e293b] [--svg-grid:#cbd5e1] dark:[--svg-grid:#334155]">
            <svg viewBox="0 0 180 200" className="w-full h-full" role="img" aria-label={`حقل صغير: ${totalWeedsKilled} عشبة مقتولة من ${totalWeeds}، ${stats.cropsBurnt} محصول محترق، ${remainingWeeds} عشبة متبقية`}>
              <title>رسم سرب روبوتات يمسح الحقل ويستهدف الأعشاب بالليزر</title>
              <defs>
                <radialGradient id="laserGlow"><stop offset="0%" stopColor="#22d3ee" stopOpacity="1" /><stop offset="100%" stopColor="#22d3ee" stopOpacity="0" /></radialGradient>
              </defs>
              <rect width="180" height="200" fill="var(--svg-bg)" rx="8" />

              {/* === Field Grid === */}
              {[...Array(8)].map((_, i) => (<line key={`vg-${i}`} x1={i * 25} y1={0} x2={i * 25} y2={200} stroke="var(--svg-grid)" strokeWidth="0.5" />))}
              {[...Array(8)].map((_, i) => (<line key={`hg-${i}`} x1={0} y1={i * 25} x2={180} y2={i * 25} stroke="var(--svg-grid)" strokeWidth="0.5" />))}

              {/* === Plants === */}
              {plants.map((p) => (
                p.alive && <g key={`plant-${p.id}`}>
                  {p.isWeed ? (
                    <g transform={`translate(${p.x},${p.y})`}>
                      <path d="M0,-4 L2,-2 L4,-4 L2,0 L4,4 L2,2 L0,4 L-2,2 L-4,4 L-2,0 L-4,-4 L-2,-2 Z" fill="#a16207" />
                      <circle cx="0" cy="0" r="3" fill="#854d0e" />
                    </g>
                  ) : (
                    <g transform={`translate(${p.x},${p.y})`}>
                      <ellipse cx="-3" cy="-3" rx="4" ry="6" fill="#22c55e" opacity={0.8} />
                      <ellipse cx="3" cy="-2" rx="4" ry="5" fill="#16a34a" opacity={0.8} />
                      <ellipse cx="0" cy="0" rx="3" ry="4" fill="#4ade80" opacity={0.6} />
                    </g>
                  )}
                </g>
              ))}

              {/* === Robots === */}
              {robots.map((rb) => (
                <motion.g key={`robot-${rb.id}`} animate={{ x: [0, 3, 0, -3, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                  <rect x={rb.x - 6} y={rb.y - 4} width={12} height={8} rx={3} fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />
                  <circle cx={rb.x - 3} cy={rb.y - 1} r="1.5" fill="#38bdf8" />
                  <circle cx={rb.x + 3} cy={rb.y - 1} r="1.5" fill="#38bdf8" />
                  <rect x={rb.x - 4} y={rb.y + 4} width={2} height={3} rx={0.5} fill="#64748b" />
                  <rect x={rb.x + 2} y={rb.y + 4} width={2} height={3} rx={0.5} fill="#64748b" />
                  <rect x={rb.x - 2} y={rb.y - 6} width={4} height={2} rx={0.5} fill="#84cc16" />
                </motion.g>
              ))}

              {/* === Laser Flashes (static geometry; animate opacity only) === */}
              {flashes.map((flash) => (
                <g key={`flash-${flash.id}`}>
                  <motion.circle cx={flash.x} cy={flash.y} r={9} fill="#22d3ee" opacity={0.25}
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: [0.25, 0.05, 0.25] }} transition={{ duration: 0.3 }} />
                  <motion.circle cx={flash.x} cy={flash.y} r={4} fill="#22d3ee" opacity={0.8}
                    initial={{ opacity: 0.8 }}
                    animate={{ opacity: [0.8, 0.3, 0.8] }} transition={{ duration: 0.3 }} />
                </g>
              ))}

              <text x="90" y="190" textAnchor="middle" fontSize="7" className="fill-slate-700 dark:fill-slate-200">أعشاب مقتولة: {totalWeedsKilled} | محاصيل محترقة: {stats.cropsBurnt}</text>
            </svg>
          </div>

          <div className="flex-1 space-y-3">
            <div className="bg-cyan-50 dark:bg-cyan-950/40 rounded-2xl p-4 border border-cyan-200 dark:border-cyan-800/60">
              <div className="flex items-center gap-2 mb-3">
                <Crosshair size={16} className="text-cyan-700 dark:text-cyan-300" />
                <span className="text-sm font-bold text-cyan-800 dark:text-cyan-200">دقة الذكاء الاصطناعي</span>
              </div>
              <Slider label="AI Confidence" aria-label="دقة الذكاء الاصطناعي في تمييز الأعشاب" value={aiConfidence} min={10} max={100} unit="%" color={aiConfidence >= 80 ? "emerald" : aiConfidence >= 50 ? "amber" : "rose"} onChange={(e) => setAiConfidence(Number(e.target.value))} />
              <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 font-medium -mt-1">
                <span>⬅ غير دقيق (أخطاء)</span>
                <span className="text-cyan-700 dark:text-cyan-300">دقيق جداً ➡</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={toggleRun} disabled={isFinished} aria-pressed={isRunning}
                className={cn("flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97]", isRunning ? "bg-rose-700 hover:bg-rose-800 text-white shadow-lg" : isFinished ? "bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-not-allowed" : "bg-cyan-700 hover:bg-cyan-800 text-white shadow-lg shadow-cyan-900/30")}>
                {isRunning ? "⏹ إيقاف" : isFinished ? "انتهى المسح" : cyclesRun > 0 ? "▶ متابعة السرب" : "▶ تشغيل السرب"}
              </button>
              <button type="button" onClick={resetSim}
                className="flex-1 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2">
                <RefreshCw size={16} /> إعادة ضبط
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300">أعشاب مقتولة</div>
                <div className="text-lg font-black font-mono text-emerald-700 dark:text-emerald-400">{totalWeedsKilled}</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300">محاصيل محترقة</div>
                <div className={cn("text-lg font-black font-mono", stats.cropsBurnt > 0 ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400")}>{stats.cropsBurnt}</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300">الدورة</div>
                <div className="text-lg font-black font-mono text-cyan-700 dark:text-cyan-400">{cyclesRun}/{MAX_CYCLES}</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300">أعشاب متبقية</div>
                <div className={cn("text-lg font-black font-mono", remainingWeeds > 0 ? "text-amber-700 dark:text-amber-400" : "text-emerald-700 dark:text-emerald-400")}>{remainingWeeds}</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300">أعشاب فاتت</div>
                <div className="text-lg font-black font-mono text-amber-700 dark:text-amber-400">{stats.missed}</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300">دقة المحاولات</div>
                <div className="text-lg font-black font-mono text-cyan-700 dark:text-cyan-400">{accuracy}%</div>
              </div>
            </div>

            <motion.div key={`swarm-${aiConfidence}-${cyclesRun}-${isFinished}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
              {stats.cropsBurnt > 0 ? (
                <Alert type="danger" title="🚨 خطأ فادح — حرق المحصول!">
                  دقة AI {aiConfidence}% غير كافية: الروبوت أخطأ وحرق {stats.cropsBurnt} نبتة محصول (False Positive).
                  أعشاب مقتولة: {totalWeedsKilled} من {totalWeeds}، وأعشاب بقيت: {remainingWeeds}.
                  ارفع مستوى الدقة إلى 95%+ أو أضف تحققاً بمرحلتين لتقليل الأخطاء إلى حدها الأدنى.
                </Alert>
              ) : isSuccess && totalWeeds === 0 ? (
                <Alert type="success" title="✅ لا توجد أعشاب في القطعة">
                  لم تظهر أي أعشاب في هذه القطعة، ولم يحرق السرب أي محصول خلال {cyclesRun} دورة.
                </Alert>
              ) : isSuccess ? (
                <Alert type="success" title="✅ عملية ناجحة!">
                  دقة AI {aiConfidence}% — تم حرق جميع الأعشاب ({totalWeedsKilled} من {totalWeeds}) دون أي ضرر للمحصول
                  خلال {cyclesRun} دورة. لم تُستخدم قطرة مبيد واحدة.
                </Alert>
              ) : isFinished ? (
                <Alert type="warning" title="⚠ انتهى المسح — أعشاب متبقية">
                  دقة AI {aiConfidence}%: حُرقت {totalWeedsKilled} عشبة، وفاتت {stats.missed} محاولة،
                  وبقيت {remainingWeeds} عشبة. ارفع الدقة (95%+) أو أعد المحاولة على البقع المتبقية.
                </Alert>
              ) : cyclesRun > 0 ? (
                <Alert type="info" title="⚙ جاري المسح والاستهداف">
                  دقة AI: {aiConfidence}%. تم حرق {totalWeedsKilled} عشبة، وبقيت {remainingWeeds}.
                  {stats.cropsBurnt > 0 ? ` تحذير: ${stats.cropsBurnt} محصول محترق!` : " لا أضرار على المحصول حتى الآن."}
                  {isRunning ? " انتظر اكتمال المسح للنتيجة النهائية." : " المحاكاة متوقفة مؤقتاً — اضغط متابعة."}
                </Alert>
              ) : (
                <Alert type="info" title="🤖 سرب الروبوتات جاهز">
                  اضبط الدقة ثم شغّل السرب. رفع الدقة يزيد احتمال التعرف الصحيح فيقلّ حرق المحصول
                  وتقلّ الأعشاب الفائتة. الهدف: إزالة جميع الأعشاب دون ضرر للمحصول.
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
