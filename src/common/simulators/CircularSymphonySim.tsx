import { useState, useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface NodeData {
  id: string;
  label: string;
  icon: string;
  x: number;
  y: number;
  color: string;
}

const nodes: NodeData[] = [
  { id: "waste", label: "مخلفات\nالمطبخ", icon: "🗑️", x: 50, y: 50, color: "#f59e0b" },
  { id: "bsf", label: "يرقات\nالجندي الأسود", icon: "🐛", x: 50, y: 200, color: "#84cc16" },
  { id: "chickens", label: "الدجاج", icon: "🐔", x: 200, y: 280, color: "#06b6d4" },
  { id: "compost", label: "السماد\nالعضوي", icon: "🌱", x: 350, y: 200, color: "#10b981" },
  { id: "trees", label: "الأشجار\nوالنخيل", icon: "🌴", x: 350, y: 50, color: "#22c55e" },
];

// Edges: waste -> bsf -> chickens -> compost -> trees -> waste
const edges = [
  { from: "waste", to: "bsf" },
  { from: "bsf", to: "chickens" },
  { from: "chickens", to: "compost" },
  { from: "compost", to: "trees" },
  { from: "trees", to: "waste" },
];

const TOTAL_DURATION = 8000;

const getEdgePath = (from: NodeData, to: NodeData) => {
  const cx = (from.x + to.x) / 2;
  const cy = (from.y + to.y) / 2 - 30;
  return `M${from.x},${from.y} Q${cx},${cy} ${to.x},${to.y}`;
};

const getEdgePoint = (edgeIndex: number, t: number) => {
  const edge = edges[edgeIndex] ?? edges[0];
  const from = nodes.find((n) => n.id === edge.from) ?? nodes[0];
  const to = nodes.find((n) => n.id === edge.to) ?? nodes[1];
  const cx = (from.x + to.x) / 2;
  const cy = (from.y + to.y) / 2 - 30;
  const x = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * cx + t * t * to.x;
  const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * cy + t * t * to.y;
  return { x, y };
};

const getParticlePosition = (p: number) => {
  if (p <= 0 || p >= 1) return getEdgePoint(0, 0);
  const edgeIndex = Math.min(edges.length - 1, Math.floor(p * edges.length));
  const localProgress = p * edges.length - edgeIndex;
  return getEdgePoint(edgeIndex, localProgress);
};

const getEnergyParticlePosition = (p: number, i: number) => {
  const edgeIdx = i % edges.length;
  const t = ((i / 30) * 8 + p) % 1;
  return getEdgePoint(edgeIdx, t);
};

const CircularSymphonySim = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeEdge, setActiveEdge] = useState<number | null>(null);
  const animationRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const activeEdgeRef = useRef<number | null>(null);
  const lastUiRef = useRef(0);
  const particleRef = useRef<SVGCircleElement | null>(null);
  const energyRefs = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
      return;
    }

    if (progressRef.current >= 1) progressRef.current = 0;
    const startOffset = progressRef.current * TOTAL_DURATION;
    const startedAt = performance.now();
    lastUiRef.current = 0;

    const updateParticles = (p: number) => {
      const pos = getParticlePosition(p);
      if (particleRef.current) {
        particleRef.current.setAttribute("cx", String(pos.x));
        particleRef.current.setAttribute("cy", String(pos.y));
      }
      for (let i = 0; i < 30; i++) {
        const el = energyRefs.current[i];
        if (!el) continue;
        const epos = getEnergyParticlePosition(p, i);
        el.setAttribute("cx", String(epos.x));
        el.setAttribute("cy", String(epos.y));
      }
    };

    const animate = (time: number) => {
      const elapsed = Math.max(0, time - startedAt) + startOffset;
      const p = Math.min(1, elapsed / TOTAL_DURATION);
      progressRef.current = p;

      const currentEdge = p >= 1 ? null : Math.min(edges.length - 1, Math.floor(p * edges.length));
      if (currentEdge !== activeEdgeRef.current) {
        activeEdgeRef.current = currentEdge;
        setActiveEdge(currentEdge);
      }

      updateParticles(p);

      if (time - lastUiRef.current > 100 || p >= 1) {
        lastUiRef.current = time;
        setProgress(p);
      }

      if (p >= 1) {
        setProgress(1);
        setIsPlaying(false);
        animationRef.current = null;
        return;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    };
  }, [isPlaying]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (progressRef.current >= 1) {
      progressRef.current = 0;
      activeEdgeRef.current = null;
      lastUiRef.current = 0;
      setProgress(0);
      setActiveEdge(null);
    }
    setIsPlaying(true);
  }, [isPlaying]);

  const reset = useCallback(() => {
    setIsPlaying(false);
    progressRef.current = 0;
    activeEdgeRef.current = null;
    lastUiRef.current = 0;
    setProgress(0);
    setActiveEdge(null);
  }, []);

  const effectiveEdge = isPlaying ? activeEdge : null;
  const particlePos = getParticlePosition(progress);

  return (
    <div className="my-8 rounded-2xl bg-slate-900/90 border border-emerald-500/20 overflow-hidden shadow-2xl shadow-emerald-900/20">
      {/* Header */}
      <div className="px-5 py-3 border-b border-emerald-500/10 bg-gradient-to-r from-emerald-900/30 to-cyan-900/30">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
          <span className="text-xs font-bold text-emerald-300 tracking-wider uppercase">
            Circular Symphony Simulator
          </span>
        </div>
        <h3 className="text-sm font-bold text-white mt-1">
          🔄 سيمفونية الحلقات المغلقة — تدفق الطاقة والمواد
        </h3>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full h-[380px] bg-gradient-to-b from-slate-900 to-slate-950">
        <svg viewBox="0 0 400 340" className="w-full h-full" role="img" aria-label="مخطط الحلقات المغلقة في المزرعة: مخلفات المطبخ إلى يرقات الجندي الأسود إلى الدجاج إلى السماد العضوي إلى الأشجار والنخيل ثم عودة إلى المخلفات">
          <title>تدفق الطاقة والمواد عبر الحلقات المغلقة للمزرعة</title>
          <defs>
            <pattern id="csGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" />
            </pattern>
            <filter id="csGlow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Background grid */}
          <rect width="400" height="340" fill="url(#csGrid)" />

          {/* Connector lines */}
          {edges.map((edge, i) => {
            const from = nodes.find((n) => n.id === edge.from);
            const to = nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;
            const isActive = effectiveEdge === i;

            return (
              <g key={edge.from + edge.to}>
                {/* Background path */}
                <path
                  d={getEdgePath(from, to)}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="3"
                />
                {/* Active path */}
                <motion.path
                  d={getEdgePath(from, to)}
                  fill="none"
                  stroke={isActive ? "#10b981" : "#475569"}
                  strokeWidth={isActive ? 3 : 1.5}
                  strokeDasharray={isActive ? "8 4" : "none"}
                  initial={false}
                  animate={{
                    stroke: isActive ? "#10b981" : "#475569",
                    strokeWidth: isActive ? 3 : 1.5,
                  }}
                  transition={{ duration: 0.3 }}
                />
                {/* Arrow */}
                {isActive && (
                  <polygon
                    points={`${to.x},${to.y - 5} ${to.x - 5},${to.y + 5} ${to.x + 5},${to.y + 5}`}
                    fill="#10b981"
                    opacity={0.8}
                  />
                )}
                {/* Flow label */}
                {isActive && (
                  <text
                    x={(from.x + to.x) / 2}
                    y={(from.y + to.y) / 2 - 40}
                    textAnchor="middle"
                    fill="#34d399"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {progress > 0.5 ? '⬅️' : '➡️'} يتدفق...
                  </text>
                )}
              </g>
            );
          })}

          {/* Energy particles */}
          {isPlaying && Array.from({ length: 30 }).map((_, i) => {
            const pos = getEnergyParticlePosition(progress, i);
            return (
              <circle
                key={`particle-${i}`}
                ref={(el) => { energyRefs.current[i] = el; }}
                cx={pos.x}
                cy={pos.y}
                r={2 + (i % 3)}
                fill={["#34d399", "#fbbf24", "#06b6d4", "#a855f7"][i % 4]}
                opacity={0.8}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => (
            <g key={node.id}>
              {/* Glow */}
              <circle
                cx={node.x}
                cy={node.y}
                r="28"
                fill={node.color}
                opacity="0.1"
              />
              {/* Node circle */}
              <circle
                cx={node.x}
                cy={node.y}
                r="24"
                fill="#1e293b"
                stroke={node.color}
                strokeWidth="2"
              />
              {/* Icon */}
              <text
                x={node.x}
                y={node.y - 2}
                textAnchor="middle"
                fontSize="16"
              >
                {node.icon}
              </text>
              {/* Label */}
              {node.label.split('\n').map((line, i) => (
                <text
                  key={i}
                  x={node.x}
                  y={node.y + 35 + i * 14}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="8"
                  fontFamily="system-ui"
                >
                  {line}
                </text>
              ))}
            </g>
          ))}

          {/* Floating particle (along active edge) */}
          {isPlaying && (
            <circle
              ref={particleRef}
              cx={particlePos.x}
              cy={particlePos.y}
              r="5"
              fill="#fbbf24"
              opacity="0.9"
              filter="url(#csGlow)"
            />
          )}
        </svg>
      </div>

      {/* Controls */}
      <div className="px-5 py-4 border-t border-emerald-500/10 bg-slate-900/50">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={togglePlay}
            className={`px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
              isPlaying
                ? "bg-red-700 hover:bg-red-700 text-white"
                : "bg-emerald-700 hover:bg-emerald-800 text-white"
            }`}
          >
            {isPlaying ? "⏹️ إيقاف" : "▶️ تشغيل الدورة"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-4 py-2 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all"
          >
            🔄 إعادة
          </button>
          <div className="text-xs text-slate-400 mr-auto" role="status" aria-live="polite">
            {isPlaying
              ? `الدورة: ${(progress * 100).toFixed(0)}%`
              : progress >= 1
                ? "الدورة: 100% — مكتملة"
                : progress > 0
                  ? `الدورة: ${(progress * 100).toFixed(0)}% — متوقف`
                  : "متوقف"}
          </div>
        </div>
      </div>

      {/* Diagnosis Panel */}
      <div className="px-5 py-4 border-t border-emerald-500/10 bg-slate-900/80">
        <h4 className="text-xs font-bold text-emerald-300 mb-3 tracking-wider uppercase">
          🔄 حالة الحلقات المغلقة
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className={`p-3 rounded-xl border transition-all ${
            effectiveEdge === 0 || effectiveEdge === 1
              ? "bg-amber-900/30 border-amber-500/30"
              : "bg-slate-800/60 border-slate-700/50"
          }`}>
            <div className="text-[10px] text-slate-400 mb-1">البروتين من المخلفات</div>
            <div className="text-xs text-slate-200">🗑️ مخلفات → 🐛 يرقات → 🐔 دجاج</div>
            <div className={`text-[10px] mt-1 ${effectiveEdge === 0 || effectiveEdge === 1 ? 'text-amber-300' : 'text-slate-400'}`}>
              {effectiveEdge === 0 || effectiveEdge === 1 ? '🟢 نشط' : '⚪ غير نشط'}
            </div>
          </div>
          <div className={`p-3 rounded-xl border transition-all ${
            effectiveEdge === 2 || effectiveEdge === 3
              ? "bg-emerald-900/30 border-emerald-500/30"
              : "bg-slate-800/60 border-slate-700/50"
          }`}>
            <div className="text-[10px] text-slate-400 mb-1">السماد والتخصيب</div>
            <div className="text-xs text-slate-200">🐔 دجاج → 🌱 سماد → 🌴 أشجار</div>
            <div className={`text-[10px] mt-1 ${effectiveEdge === 2 || effectiveEdge === 3 ? 'text-emerald-300' : 'text-slate-400'}`}>
              {effectiveEdge === 2 || effectiveEdge === 3 ? '🟢 نشط' : '⚪ غير نشط'}
            </div>
          </div>
          <div className={`p-3 rounded-xl border transition-all ${
            effectiveEdge === 4
              ? "bg-cyan-900/30 border-cyan-500/30"
              : "bg-slate-800/60 border-slate-700/50"
          }`}>
            <div className="text-[10px] text-slate-400 mb-1">العودة إلى البداية</div>
            <div className="text-xs text-slate-200">🌴 أشجار → 🗑️ مخلفات (أوراق)</div>
            <div className={`text-[10px] mt-1 ${effectiveEdge === 4 ? 'text-cyan-300' : 'text-slate-400'}`}>
              {effectiveEdge === 4 ? '🟢 نشط' : '⚪ غير نشط'}
            </div>
          </div>
        </div>

        {!isPlaying && progress < 1 && (
          <div className="mt-3 p-3 rounded-xl bg-amber-900/30 border border-amber-500/30 text-xs text-amber-200">
            ▶️ اضغط "تشغيل الدورة" لرؤية تدفق الطاقة والمواد عبر الحلقات المغلقة للمزرعة.
          </div>
        )}
        {progress >= 1 && !isPlaying && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-900/30 border border-emerald-500/30 text-xs text-emerald-200">
            ✅ اكتملت الدورة! لا نفايات — كل شيء يتحول إلى مورد للحلقة التالية.
          </div>
        )}
      </div>
    </div>
  );
};

export { CircularSymphonySim };
export default CircularSymphonySim;
