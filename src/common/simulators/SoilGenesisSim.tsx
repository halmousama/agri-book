import { useState, useCallback } from "react";
import { motion } from "framer-motion";

const sandParticles = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  x: 5 + ((i * 37) % 90),
  y: 50 + ((i * 23) % 45),
  size: 2 + (i % 3),
  delay: (i % 5) * 0.1,
}));

const biocharParticles = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  x: 5 + ((i * 41) % 90),
  y: 45 + ((i * 29) % 45),
  size: 3 + (i % 4),
  delay: (i % 5) * 0.1,
}));

const fungiParticles = Array.from({ length: 25 }, (_, i) => ({
  id: i,
  x: 5 + ((i * 43) % 90),
  y: 40 + ((i * 31) % 50),
  size: 2 + (i % 3),
  delay: (i % 5) * 0.1,
}));

const wormParticles = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: 5 + ((i * 47) % 90),
  y: 30 + ((i * 19) % 60),
  size: 3 + (i % 4),
  delay: (i % 5) * 0.1,
}));

const SoilGenesisSim = () => {
  const [year, setYear] = useState(1);

  const waterRetention = Math.min(10 + (year - 1) * 17.5, 80);
  // مادة عضوية على مستوى الحقل: من ~0.2% إلى ~0.6% خلال 5 سنوات
  // (أحواض الغرس ونطاق الجذور قد تصل إلى ~1.5% مع مدخلات عضوية مركزة)
  // (الوصول إلى 3–5% على كامل الحقل يحتاج 10–20 سنة ومدخلات خارجية كبيرة)
  const organicMatter = Math.min(0.2 + (year - 1) * 0.1, 0.6);
  const pioneerPlantsActive = year >= 2;
  const wormsActive = year >= 3;
  const coverCropActive = year >= 3;

  const soilColor = `hsl(${35 - year * 3}, ${30 + year * 5}%, ${70 - year * 7}%)`;
  const sandPct = Math.round(80 - year * 1.2);
  const siltPct = Math.round(4 + year * 1);
  const voidsPct = Math.max(0, 100 - sandPct - siltPct);

  const plantCount = 3 + year;
  const plantSpacing = 320 / (plantCount - 1);
  const plantX = (i: number) => 40 + i * plantSpacing;

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setYear(Number(e.target.value));
  }, []);

  const handleButton = useCallback((y: number) => {
    setYear(y);
  }, []);

  return (
    <div className="my-8 rounded-2xl bg-slate-900/90 border border-amber-500/20 overflow-hidden shadow-2xl shadow-amber-900/20">
      {/* Header */}
      <div className="px-5 py-3 border-b border-amber-500/10 bg-gradient-to-r from-amber-900/30 to-emerald-900/30">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-xs font-bold text-amber-300 tracking-wider uppercase">
            Soil Genesis Simulator
          </span>
        </div>
        <h3 className="text-sm font-bold text-white mt-1">
          🧬 رحلة تحويل الرمال إلى تربة — سنة {year} من 5
        </h3>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full h-[320px] bg-gradient-to-b from-amber-900/40 via-slate-900 to-slate-950">
        <svg viewBox="0 0 400 300" className="w-full h-full" role="img" aria-label={`رسم توضيحي لتطور التربة في السنة ${year} من 5: كائنات حية وجذور ونباتات رائدة`}>
          <title>{`تطور التربة الحية — السنة ${year} من 5`}</title>
          {/* Sky gradient */}
          <defs>
            <linearGradient id="soilSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1a1a2e" />
              <stop offset="100%" stopColor="#2d2d44" />
            </linearGradient>
            <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={soilColor} />
              <stop offset="100%" stopColor="#1a1a1a" />
            </linearGradient>
            <radialGradient id="sunGrad">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Sky */}
          <rect x="0" y="0" width="400" height="140" fill="url(#soilSkyGrad)" />

          {/* Sun */}
          <circle cx="340" cy="30" r="18" fill="#fbbf24" opacity="0.6" />
          <circle cx="340" cy="30" r="50" fill="url(#sunGrad)" />

          {/* Ground */}
          <rect x="0" y="130" width="400" height="170" fill="url(#groundGrad)" />

          {/* Soil surface line */}
          <path
            d={`M0,130 Q${50 + year * 5},${125 + Math.sin(year) * 3} 100,130 T200,130 T300,130 T400,130`}
            fill="none"
            stroke="#78716c"
            strokeWidth="1.5"
          />

          {/* Sand particles (always visible, diminish with time) */}
          {sandParticles.map((p) => (
            <motion.circle
              key={`sand-${p.id}`}
              cx={p.x * 4}
              cy={p.y * 2.2 + 10}
              r={p.size * (1 - year * 0.12)}
              fill="#d4a373"
              opacity={Math.max(0, 0.6 - year * 0.1)}
              initial={false}
              animate={{ opacity: Math.max(0, 0.6 - year * 0.1) }}
              transition={{ duration: 0.8 }}
            />
          ))}

          {/* Biochar (Year 1+) */}
          {biocharParticles.map((p) => (
            <motion.circle
              key={`biochar-${p.id}`}
              cx={p.x * 4}
              cy={p.y * 2.2 + 10}
              r={p.size}
              fill="#1a1a1a"
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: Math.min(0.8, year * 0.3),
                scale: 1,
              }}
              transition={{ duration: 0.5, delay: p.delay }}
            />
          ))}

          {/* Fungi network (Year 1+) */}
          <>
            {/* Hyphae threads */}
            {Array.from({ length: 8 + year * 3 }, (_, i) => (
              <motion.path
                key={`fungi-${i}`}
                d={`M${30 + ((i * 73) % 340)},${150 + ((i * 37) % 120)} Q${(i * 97) % 400},${(i * 61) % 300} ${(i * 43) % 400},${(i * 29) % 300}`}
                stroke="#a3e635"
                strokeWidth={0.5 + (i % 3) * 0.4}
                fill="none"
                opacity={Math.min(0.6, year * 0.2)}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: (i % 5) * 0.1 }}
              />
            ))}
            {/* Fungi nodes */}
            {fungiParticles.slice(0, 8 + year * 3).map((p) => (
              <motion.circle
                key={`fungi-node-${p.id}`}
                cx={p.x * 4}
                cy={p.y * 2.2 + 10}
                r={p.size * 0.8}
                fill="#a3e635"
                opacity={Math.min(0.7, year * 0.2)}
                initial={false}
                animate={{ opacity: Math.min(0.7, year * 0.2) }}
                transition={{ duration: 0.5 }}
              />
            ))}
          </>

          {/* Pioneer plants (Year 2+) */}
          {pioneerPlantsActive && (
            <>
              {Array.from({ length: plantCount }, (_, i) => {
                const cx = plantX(i);
                return (
                  <motion.g
                    key={`plant-${i}`}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                  >
                    {/* Stem */}
                    <line
                      x1={cx}
                      y1={130}
                      x2={cx}
                      y2={100 - ((i * 7) % 20)}
                      stroke="#4ade80"
                      strokeWidth="1.5"
                    />
                    {/* Leaves */}
                    <ellipse
                      cx={cx - 5}
                      cy={105 - ((i * 7) % 15)}
                      rx="5"
                      ry="3"
                      fill="#4ade80"
                      transform={`rotate(-30, ${cx - 5}, ${105 - ((i * 7) % 15)})`}
                    />
                    <ellipse
                      cx={cx + 5}
                      cy={110 - ((i * 5) % 15)}
                      rx="5"
                      ry="3"
                      fill="#22c55e"
                      transform={`rotate(30, ${cx + 5}, ${110 - ((i * 5) % 15)})`}
                    />
                  </motion.g>
                );
              })}
            </>
          )}

          {/* Worms (Year 3+) */}
          {wormsActive && wormParticles.slice(0, 5 + (year - 3) * 5).map((w) => (
            <motion.path
              key={`worm-${w.id}`}
              d={`M${w.x * 4},${w.y * 2.2 + 10} Q${w.x * 4 + 5},${w.y * 2.2 + 5} ${w.x * 4 + 10},${w.y * 2.2 + 10}`}
              stroke="#e11d48"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              transition={{ duration: 0.5, delay: w.delay }}
            />
          ))}

          {/* Cover crop (Year 3+) */}
          {coverCropActive && (
            <motion.rect
              x="10" y="118" width="380" height="15"
              fill="#166534"
              opacity={0.3 + (year - 3) * 0.1}
              initial={false}
              animate={{ opacity: 0.3 + (year - 3) * 0.1 }}
              transition={{ duration: 0.8 }}
            />
          )}

          {/* Year label */}
          <text x="200" y="280" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
            سنة {year} من 5
          </text>
        </svg>
      </div>

      {/* Controls */}
      <div className="px-5 py-4 border-t border-amber-500/10 bg-slate-900/50">
        <div className="flex items-center gap-4 mb-4">
          <button
            type="button"
            aria-pressed={year === 1}
            onClick={() => handleButton(1)}
            className={`px-3 py-1.5 text-xs rounded-lg font-bold transition-all ${
              year === 1 ? "bg-amber-700 text-white shadow-lg shadow-amber-600/30" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            سنة 1
          </button>
          {[2, 3, 4, 5].map((y) => (
            <button
              type="button"
              aria-pressed={year === y}
              key={y}
              onClick={() => handleButton(y)}
              className={`px-3 py-1.5 text-xs rounded-lg font-bold transition-all ${
                year === y ? "bg-emerald-700 text-white shadow-lg shadow-emerald-600/30" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              سنة {y}
            </button>
          ))}
        </div>
        <input
          type="range"
          min={1}
          max={5}
          value={year}
          aria-label="السنة (من 1 إلى 5)"
          aria-valuetext={`السنة ${year} من 5`}
          onChange={handleChange}
          className="w-full h-2 rounded-full appearance-none cursor-pointer bg-slate-800 accent-amber-500 focus-visible:ring-2 focus-visible:ring-amber-400 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-amber-500/50"
        />
      </div>

      {/* Diagnosis Panel */}
      <div className="px-5 py-4 border-t border-amber-500/10 bg-slate-900/80">
        <h4 className="text-xs font-bold text-amber-300 mb-3 tracking-wider uppercase">
          📊 تشخيص التربة
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="text-[10px] text-slate-400 mb-1">سعة الاحتفاظ بالماء (توضيحي)</div>
            <div className="text-lg font-extrabold text-cyan-400">{waterRetention}%</div>
            <div className="w-full h-1.5 rounded-full bg-slate-700 mt-1 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                initial={false}
                animate={{ width: `${waterRetention}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="text-[10px] text-slate-400 mb-1">المادة العضوية (حقل)</div>
            <div className="text-lg font-extrabold text-emerald-400">{organicMatter.toFixed(1)}%</div>
            <div className="w-full h-1.5 rounded-full bg-slate-700 mt-1 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-500"
                initial={false}
                animate={{ width: `${Math.min(100, (organicMatter / 0.6) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="text-[10px] text-slate-400 mb-1">النشاط الحيوي</div>
            <div className="text-lg font-extrabold text-amber-400">
              {year <= 1 ? "خامل" : year <= 2 ? "بداية" : year <= 3 ? "نشط" : year <= 4 ? "قوي" : "مزدهر"}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="text-[10px] text-slate-400 mb-1">لون التربة</div>
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-md border border-white/10"
                style={{ backgroundColor: soilColor }}
              />
              <span className="text-xs text-slate-300">
                {year <= 1 ? "رملي فاتح" : year <= 2 ? "رملي غامق" : year <= 3 ? "بني فاتح" : year <= 4 ? "بني غامق" : "أسود خصب"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 text-[11px] text-slate-300 leading-relaxed">
          <strong className="text-slate-200">تركيب التربة التقديري (على مستوى الحقل):</strong>{" "}
          رمل ~{sandPct}% · طمي/طين ~{siltPct}% · فراغات/مواد عضوية وبيوچار ~{voidsPct}% من الحجم · بيوچار 10–20 طن/هـ (جرعة تأسيسية في السنة الأولى) · مادة عضوية {organicMatter.toFixed(1)}% (حقل؛ وقد تصل ~1.5% في أحواض الغرس ونطاق الجذور).
          خلطة حفرة الغرس وحدها أغنى (نحو 60% رمل، 20% كومبوست، 10% بيوچار، 10% طمي بالحجم) ولا تُعمَّم على كامل الأرض.
        </div>

        {/* Alert box */}
        {year === 1 && (
          <div className="mt-3 p-3 rounded-xl bg-amber-900/30 border border-amber-500/30 text-xs text-amber-200">
            ⚠️ التربة لا تزال رملية. أضف البيوچار (10–20 طن/هـ في مناطق الجذور) والفطريات الجذرية لبدء بناء البنية التحتية.
          </div>
        )}
        {year === 3 && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-900/30 border border-emerald-500/30 text-xs text-emerald-200">
            ✅ بدأت دورة المغذيات. أضف السماد الدودي وزراعة الغطاء لتعزيز الخصوبة.
          </div>
        )}
        {year === 5 && (
          <div className="mt-3 p-3 rounded-xl bg-cyan-900/30 border border-cyan-500/30 text-xs text-cyan-200">
            🌱 التربة الحية بدأت! على مستوى الحقل كاملًا ارتفعت المادة العضوية من نحو 0.2% إلى نحو 0.6% خلال خمس سنوات، وقد تصل إلى نحو 1.5% في أحواض الغرس ونطاق الجذور مع مدخلات عضوية مركزة. الوصول إلى 3–5% على كامل الحقل يحتاج مدة أطول (10–20+ سنة) ومدخلات عضوية خارجية أضعاف ذلك.
          </div>
        )}
      </div>
    </div>
  );
};

export { SoilGenesisSim };
export default SoilGenesisSim;
