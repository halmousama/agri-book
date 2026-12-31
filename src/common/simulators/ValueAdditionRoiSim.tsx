import { useState, useMemo } from "react";
import {
  Droplets,
  ScrollText,
  TrendingUp,
  CircleDot,
  ShoppingCart,
  Star,
  CheckCircle2,
  Package,
  Truck,
  Award,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Alert } from "../components/ui/Alert";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

type Currency = "eur" | "usd" | "tnd";
type MarketLevel = "local" | "regional" | "export";

interface ToggleItem {
  key: string;
  label: string;
  labelEn: string;
  icon: typeof Droplets;
  cost: number;
  revenue: number;
  description: string;
}

// Illustrative exchange rates (1 EUR = ...); replace with live rates for production.
const CURRENCY_INFO: Record<Currency, { symbol: string; rate: number }> = {
  eur: { symbol: "€", rate: 1 },
  usd: { symbol: "$", rate: 1.08 },
  tnd: { symbol: "د.ت", rate: 3.3 },
};

// Illustrative fixed cost per production batch and batch size (used to allocate fixed cost per unit).
const FIXED_COST_EUR = 100;
const BATCH_UNITS = 50;

const TOGGLES: ToggleItem[] = [
  { key: "sorting", label: "فرز وتدريج", labelEn: "Sorting", icon: CheckCircle2, cost: 2, revenue: 4, description: "يزيد التوحيد والجودة" },
  { key: "coldPress", label: "عصر بارد سريع", labelEn: "Cold Press", icon: Droplets, cost: 3, revenue: 6, description: "يحافظ على الجودة والطعم" },
  { key: "premiumPackaging", label: "تعبئة زجاجية فاخرة", labelEn: "Premium Packaging", icon: Package, cost: 5, revenue: 12, description: "يزيد القيمة السوقية" },
  { key: "organicCert", label: "شهادة عضوية", labelEn: "Organic Cert", icon: ScrollText, cost: 8, revenue: 25, description: "يفتح أسواقاً أوروبية" },
  { key: "branding", label: "تسويق وعلامة تجارية", labelEn: "Branding", icon: Award, cost: 6, revenue: 18, description: "يبني ولاء للعلامة" },
  { key: "logistics", label: "سلسلة تبريد مبردة", labelEn: "Cold Chain", icon: Truck, cost: 7, revenue: 14, description: "يوسع نطاق التوزيع" },
];

const BASE_COST = 10;
const BASE_REVENUE = 15;

const MARKET_MULTIPLIER: Record<MarketLevel, { label: string; costMul: number; revMul: number }> = {
  local: { label: "سوق محلي", costMul: 0.7, revMul: 0.5 },
  regional: { label: "سوق إقليمي", costMul: 1, revMul: 1 },
  export: { label: "تصدير (اتحاد أوروبي)", costMul: 1.4, revMul: 2 },
};

const COLORS = { cost: "#ef4444", revenue: "#22c55e", roi: "#0ea5e9", profit: "#8b5cf6" };
const PIE_COLORS = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#22c55e", "#10b981", "#06b6d4", "#3b82f6"];

type Tier = "loss" | "low" | "medium" | "high" | "premium";

const TIER_QUALITY: Record<Tier, { label: string; stars: number }> = {
  premium: { label: "عضوي فاخر — جاهز للتصدير ✨", stars: 5 },
  high: { label: "ممتاز — قيمة مضافة عالية 📈", stars: 4 },
  medium: { label: "جيد — تحسّن ملحوظ 👍", stars: 3 },
  low: { label: "خام — هامش ربح منخفض ⚠", stars: 1 },
  loss: { label: "خاسر — التكلفة أعلى من الإيراد ❌", stars: 1 },
};

const TIER_BADGE: Record<Tier, { label: string; className: string }> = {
  premium: { label: "🌟 قيمة مضافة فائقة", className: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700" },
  high: { label: "✅ قيمة مضافة عالية", className: "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700" },
  medium: { label: "📈 ربحية جيدة", className: "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700" },
  low: { label: "⚠ هامش منخفض", className: "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700" },
  loss: { label: "❌ خاسر — راجع التكاليف", className: "bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700" },
};

const money = (v: number, symbol: string) => `${(Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1))}${symbol}`;

export const ValueAdditionRoiSim = () => {
  const [activeToggles, setActiveToggles] = useState<Set<string>>(new Set());
  const [currency, setCurrency] = useState<Currency>("eur");
  const [marketLevel, setMarketLevel] = useState<MarketLevel>("regional");
  const [showBreakEven, setShowBreakEven] = useState(false);

  const toggleItem = (key: string) => {
    setActiveToggles((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const { symbol, rate } = CURRENCY_INFO[currency];
  const market = MARKET_MULTIPLIER[marketLevel];

  const { totalCost, totalRevenue, roi, margin, profit, variableCost, fixedPerUnit, costBreakdown } = useMemo(() => {
    const baseCost = BASE_COST * market.costMul;
    const baseRevenue = BASE_REVENUE * market.revMul;
    let cost = baseCost;
    let revenue = baseRevenue;

    const breakdown: { name: string; value: number; color: string }[] = [
      { name: `خام (${marketLevel === "local" ? "محلي" : marketLevel === "regional" ? "إقليمي" : "تصدير"})`, value: baseCost, color: PIE_COLORS[0] },
    ];

    for (const t of TOGGLES) {
      const active = activeToggles.has(t.key);
      if (active) {
        const c = t.cost * market.costMul;
        const r = t.revenue * market.revMul;
        cost += c;
        revenue += r;
        breakdown.push({ name: t.label, value: c, color: PIE_COLORS[TOGGLES.indexOf(t) + 1] });
      }
    }

    // Fixed cost per batch is allocated over BATCH_UNITS units.
    const fixedPerUnitEur = FIXED_COST_EUR / BATCH_UNITS;
    const totalCostEur = cost + fixedPerUnitEur;
    const profitEur = revenue - totalCostEur;
    const roiVal = totalCostEur > 0 ? (profitEur / totalCostEur) * 100 : 0; // return on total cost (variable + allocated fixed)
    const marginVal = revenue > 0 ? (profitEur / revenue) * 100 : 0; // profit margin
    breakdown.push({ name: "تكاليف ثابتة", value: fixedPerUnitEur, color: PIE_COLORS[7] });

    return {
      totalCost: totalCostEur * rate,
      totalRevenue: revenue * rate,
      roi: roiVal,
      margin: marginVal,
      profit: profitEur * rate,
      variableCost: cost * rate,
      fixedPerUnit: fixedPerUnitEur * rate,
      costBreakdown: breakdown.map((b) => ({ ...b, value: b.value * rate })),
    };
  }, [activeToggles, marketLevel, rate, market.costMul, market.revMul]);

  const tier: Tier = margin >= 50 ? "premium" : margin >= 35 ? "high" : margin >= 20 ? "medium" : margin > 0 ? "low" : "loss";
  const quality = TIER_QUALITY[tier];
  const badge = TIER_BADGE[tier];

  const barData = [
    { name: "التكلفة", value: totalCost, fill: COLORS.cost },
    { name: "الإيراد", value: totalRevenue, fill: COLORS.revenue },
    { name: "الربح", value: profit, fill: COLORS.profit },
  ];

  const toggleCount = activeToggles.size;

  const stages = [
    { key: "raw", label: "خام", icon: CircleDot, active: true },
    { key: "sorting", label: "فرز", icon: CheckCircle2, active: activeToggles.has("sorting") },
    { key: "coldPress", label: "عصر", icon: Droplets, active: activeToggles.has("coldPress") },
    { key: "packaging", label: "تعبئة", icon: Package, active: activeToggles.has("premiumPackaging") },
    { key: "cert", label: "شهادة", icon: ScrollText, active: activeToggles.has("organicCert") },
    { key: "branding", label: "تسويق", icon: Award, active: activeToggles.has("branding") },
    { key: "logistics", label: "توزيع", icon: Truck, active: activeToggles.has("logistics") },
    { key: "market", label: "السوق", icon: ShoppingCart, active: true },
  ];

  const variableCostPerUnit = variableCost;
  const pricePerUnit = totalRevenue;
  const fixedCost = FIXED_COST_EUR * rate;
  const breakEvenUnits = pricePerUnit > variableCostPerUnit
    ? fixedCost / (pricePerUnit - variableCostPerUnit)
    : Infinity;
  const breakEvenValid = Number.isFinite(breakEvenUnits) && breakEvenUnits > 0;

  const breakEvenData = useMemo(() => {
    const maxUnits = breakEvenValid ? Math.min(200, Math.max(20, Math.ceil(breakEvenUnits * 1.5))) : 20;
    return Array.from({ length: 21 }).map((_, i) => {
      const units = (maxUnits * i) / 20;
      return {
        units,
        cost: fixedCost + variableCostPerUnit * units,
        revenue: pricePerUnit * units,
      };
    });
  }, [breakEvenValid, breakEvenUnits, fixedCost, variableCostPerUnit, pricePerUnit]);

  const barMax = Math.max(totalCost, totalRevenue, Math.max(0, profit), 1);
  const barWidth = (value: number) => {
    if (value <= 0) return 0;
    return Math.max(2, Math.min(250, (value / barMax) * 250));
  };

  const roiColor = tier === "premium" || tier === "medium"
    ? "var(--svg-accent)"
    : tier === "high"
      ? "var(--svg-info)"
      : tier === "low"
        ? "var(--svg-warn)"
        : "var(--svg-bad)";

  const chartVars = "text-slate-600 dark:text-slate-300 [--tooltip-bg:#ffffff] dark:[--tooltip-bg:#1e293b] [--tooltip-fg:#0f172a] dark:[--tooltip-fg:#f1f5f9] [--tooltip-border:#cbd5e1] dark:[--tooltip-border:#475569] [--chart-warn:#b45309] dark:[--chart-warn:#fbbf24] [&_.recharts-text]:fill-current";

  const alertType: "success" | "danger" | "warning" | "info" = tier === "loss" ? "danger" : tier === "premium" || tier === "high" ? "success" : tier === "medium" ? "info" : "warning";

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-indigo-200 dark:border-indigo-700/30 my-10 font-cairo relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-violet-200/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-indigo-600 to-violet-500 rounded-2xl shadow-lg shadow-indigo-200/50">
              <TrendingUp className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">
                القيمة المضافة — ROI وسلسلة التوريد
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">من زيتون خام إلى علامة تجارية عالمية — القيم لكل وحدة (دفعة 50 وحدة)</p>
            </div>
          </div>
          <motion.div
            className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2 flex items-center gap-1.5", badge.className)}
          >
            {badge.label}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== المشهد البصري المطور ===== */}
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full relative [--svg-bg:#f8fafc] dark:[--svg-bg:#1e293b] [--svg-panel:#ffffff] dark:[--svg-panel:#0f172a] [--svg-ink:#334155] dark:[--svg-ink:#e2e8f0] [--svg-muted:#475569] dark:[--svg-muted:#cbd5e1] [--svg-accent:#15803d] dark:[--svg-accent:#86efac] [--svg-warn:#b45309] dark:[--svg-warn:#fbbf24] [--svg-bad:#b91c1c] dark:[--svg-bad:#fca5a5] [--svg-info:#0369a1] dark:[--svg-info:#7dd3fc] [--svg-stage-on:#dcfce7] dark:[--svg-stage-on:#14532d] [--svg-stage-off:#f1f5f9] dark:[--svg-stage-off:#1e293b] [--svg-border:#cbd5e1] dark:[--svg-border:#475569]">
            <svg viewBox="0 0 260 350" className="w-full h-full" role="img" aria-label="سلسلة مراحل القيمة المضافة وتكلفتها وإيرادها وربحها">
              <title>سلسلة القيمة المضافة: المراحل، التكلفة، الإيراد، الربح وROI</title>
              <rect width="260" height="350" fill="var(--svg-bg)" rx="12" />

              {/* === سلسلة التوريد === */}
              {stages.map((stage, i) => {
                const x = 3 + i * 31;
                const isActive = stage.active;

                return (
                  <g key={stage.key} transform={`translate(${x}, 20)`}>
                    <rect
                      x="0" y="0" width="28" height="28" rx="6"
                      fill={isActive ? "var(--svg-stage-on)" : "var(--svg-stage-off)"}
                      stroke={isActive ? "#22c55e" : "var(--svg-border)"}
                      strokeWidth={isActive ? 2 : 1.5}
                    />

                    {stage.key === "raw" && <ellipse cx="14" cy="14" rx="8" ry="10" fill={isActive ? "#16a34a" : "var(--svg-muted)"} />}
                    {stage.key === "sorting" && <g transform="translate(8, 8)"><circle cx="6" cy="6" r="4" fill={isActive ? "#22c55e" : "var(--svg-muted)"} /><circle cx="6" cy="6" r="1.5" fill="var(--svg-panel)" /></g>}
                    {stage.key === "coldPress" && <g transform="translate(7, 7)"><rect x="0" y="3" width="14" height="14" rx="2" fill={isActive ? "#0ea5e9" : "var(--svg-muted)"} opacity="0.5" /><line x1="7" y1="0" x2="7" y2="17" stroke={isActive ? "#0284c7" : "var(--svg-muted)"} strokeWidth="2" /></g>}
                    {stage.key === "packaging" && <g transform="translate(8, 6)"><rect x="0" y="0" width="12" height="16" rx="2" fill="none" stroke={isActive ? "#22c55e" : "var(--svg-muted)"} strokeWidth="2" /><rect x="1" y="2" width="10" height="3" fill={isActive ? "#22c55e" : "var(--svg-muted)"} /></g>}
                    {stage.key === "cert" && <g transform="translate(8, 6)"><rect x="0" y="0" width="12" height="16" rx="2" fill={isActive ? "#f59e0b" : "var(--svg-stage-off)"} stroke="var(--svg-border)" strokeWidth="1" /><text x="6" y="12" textAnchor="middle" fontSize="8" fill={isActive ? "#0f172a" : "var(--svg-muted)"} fontWeight="bold">✓</text></g>}
                    {stage.key === "branding" && <g transform="translate(8, 7)"><polygon points="6,0 12,4 12,12 6,16 0,12 0,4" fill={isActive ? "#8b5cf6" : "var(--svg-muted)"} /><text x="6" y="11" textAnchor="middle" fontSize="6" fill={isActive ? "#ffffff" : "var(--svg-panel)"} fontWeight="bold">★</text></g>}
                    {stage.key === "logistics" && <g transform="translate(9, 8)"><rect x="0" y="2" width="10" height="7" rx="1" fill={isActive ? "#3b82f6" : "var(--svg-muted)"} /><circle cx="3" cy="12" r="2" fill={isActive ? "#3b82f6" : "var(--svg-muted)"} /><circle cx="7" cy="12" r="2" fill={isActive ? "#3b82f6" : "var(--svg-muted)"} /></g>}
                    {stage.key === "market" && <g transform="translate(7, 7)"><rect x="0" y="0" width="14" height="14" rx="2" fill={isActive ? "#f97316" : "var(--svg-muted)"} /><text x="7" y="11" textAnchor="middle" fontSize="8" fill={isActive ? "#0f172a" : "var(--svg-panel)"} fontWeight="bold">{symbol}</text></g>}

                    <text x="14" y="38" textAnchor="middle" fontSize="5.5" fill={isActive ? "var(--svg-accent)" : "var(--svg-muted)"} fontWeight="bold">
                      {stage.label}
                    </text>

                    {i < stages.length - 1 && (
                      <g transform="translate(28, 12)">
                        <line x1="0" y1="2" x2="3" y2="2" stroke="var(--svg-muted)" strokeWidth="1.5" />
                        <polygon points="3,0 5,2 3,4" fill="var(--svg-muted)" />
                      </g>
                    )}
                  </g>
                );
              })}

              {/* === خط القيمة المضافة — كل مرحلة تظهر الزيادة === */}
              <g transform="translate(5, 77)">
                {TOGGLES.filter((t) => activeToggles.has(t.key)).map((t, i) => (
                  <g key={`value-${t.key}`} transform={`translate(${i * 35}, 0)`}>
                    <rect x="0" y="0" width="32" height="16" rx="4" fill="var(--svg-stage-on)" stroke="#22c55e" strokeWidth="1" />
                    <text x="16" y="11" textAnchor="middle" fontSize="5" fill="var(--svg-accent)" fontWeight="bold">+{money(t.revenue * market.revMul * rate, symbol)}</text>
                  </g>
                ))}
              </g>

              {/* === شريط التكلفة === */}
              <g transform="translate(5, 110)">
                <text x="0" y="0" fontSize="7" fill="var(--svg-ink)" fontWeight="bold">التكلفة الكلية: {money(totalCost, symbol)}</text>
                <rect x="0" y="5" width="250" height="10" rx="5" fill="var(--svg-border)" />
                <rect x="0" y="5" width={barWidth(totalCost)} height="10" rx="5" fill={COLORS.cost} />
              </g>

              {/* === شريط الإيراد === */}
              <g transform="translate(5, 140)">
                <text x="0" y="0" fontSize="7" fill="var(--svg-ink)" fontWeight="bold">الإيراد: {money(totalRevenue, symbol)}</text>
                <rect x="0" y="5" width="250" height="10" rx="5" fill="var(--svg-border)" />
                <rect x="0" y="5" width={barWidth(totalRevenue)} height="10" rx="5" fill={COLORS.revenue} />
              </g>

              {/* === الربح وصافي === */}
              <g transform="translate(5, 170)">
                <text x="0" y="0" fontSize="7" fill="var(--svg-ink)" fontWeight="bold">الربح الصافي: {money(profit, symbol)}</text>
                <rect x="0" y="5" width="250" height="10" rx="5" fill="var(--svg-border)" />
                <rect x="0" y="5" width={barWidth(profit)} height="10" rx="5" fill={COLORS.profit} />
              </g>

              {/* === ROI كبير === */}
              <g transform="translate(5, 205)">
                <text
                  x="125" y="0" textAnchor="middle"
                  fontSize="28" fontWeight="bold"
                  fill={roiColor}
                >
                  {roi.toFixed(0)}%
                </text>
                <text x="125" y="16" textAnchor="middle" fontSize="7" fill="var(--svg-ink)">ROI على التكلفة الكلية</text>
              </g>

              {/* === تقييم الجودة === */}
              <g transform="translate(5, 245)">
                <rect x="0" y="0" width="250" height="22" rx="6" fill="var(--svg-panel)" stroke="var(--svg-border)" strokeWidth="1" />
                <text x="8" y="15" fontSize="7" fill="var(--svg-ink)" fontWeight="bold">{quality.label}</text>
                <text x="245" y="15" textAnchor="end" fontSize="7" fill="var(--svg-ink)">
                  {Array.from({ length: 5 }).map((_, i) => i < quality.stars ? "⭐" : "☆").join("")}
                </text>
              </g>

              {/* === السوق المستهدف === */}
              <g transform="translate(5, 275)">
                <rect x="0" y="0" width="250" height="18" rx="6" fill="var(--svg-panel)" stroke="var(--svg-border)" strokeWidth="1" />
                <text x="8" y="12" fontSize="6.5" fill="var(--svg-ink)">السوق: {market.label}</text>
                <text x="245" y="12" textAnchor="end" fontSize="6.5" fill="var(--svg-muted)">معامل الإيراد: ×{market.revMul.toFixed(1)}</text>
              </g>

              {/* === تلميحات === */}
              <g transform="translate(5, 310)">
                {toggleCount === 0 && (
                  <text x="0" y="0" fontSize="6" fill="var(--svg-warn)">⬆ شغّل خيارات القيمة المضافة لترى الفرق!</text>
                )}
                {toggleCount > 0 && toggleCount < 4 && (
                  <text x="0" y="0" fontSize="6" fill="var(--svg-info)">💡 جرّب إضافة المزيد من المراحل لزيادة الـ ROI</text>
                )}
                {toggleCount >= 4 && toggleCount < 6 && (
                  <text x="0" y="0" fontSize="6" fill="var(--svg-accent)">🔥 أنت قريب من القيمة القصوى! فعّل الكل للوصول لـ Premium</text>
                )}
                {toggleCount === 6 && (
                  <text x="0" y="0" fontSize="6" fill="var(--svg-accent)" fontWeight="bold">🏆 سلسلة كاملة! هذا هو معيار التصدير العالمي</text>
                )}
              </g>
            </svg>
          </div>

          {/* ===== لوحة التحكم المطورة ===== */}
          <div className="flex-1 space-y-3">
            {/* شريط أدوات — العملة والسوق */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5 px-1">العملة</span>
                <div className="flex gap-1">
                  {(["eur", "usd", "tnd"] as Currency[]).map((c) => (
                    <button
                      key={c}
                      onClick={() => setCurrency(c)}
                      aria-pressed={currency === c}
                      className={cn("flex-1 py-1.5 rounded-lg text-xs font-bold border-2 transition-all",
                        currency === c ? "bg-indigo-50 dark:bg-indigo-900/40 border-indigo-400 text-indigo-800 dark:text-indigo-200" : "bg-slate-50 dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300"
                      )}
                    >
                      {CURRENCY_INFO[c].symbol}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5 px-1">السوق</span>
                <div className="flex gap-1">
                  {(["local", "regional", "export"] as MarketLevel[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMarketLevel(m)}
                      aria-pressed={marketLevel === m}
                      className={cn("flex-1 py-1.5 rounded-lg text-[9px] font-bold border-2 transition-all leading-tight",
                        marketLevel === m ? "bg-emerald-50 dark:bg-emerald-900/40 border-emerald-400 text-emerald-800 dark:text-emerald-200" : "bg-slate-50 dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300"
                      )}
                    >
                      {MARKET_MULTIPLIER[m].label.substring(0, 6)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* مفاتيح القيمة المضافة */}
            <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl p-3 border border-indigo-200 dark:border-indigo-500/30">
              <h4 className="text-sm font-bold text-indigo-800 dark:text-indigo-200 mb-2 flex items-center gap-2">
                <Star size={14} /> مراحل القيمة المضافة ({toggleCount}/6)
              </h4>
              <div className="space-y-1.5">
                {TOGGLES.map((item) => {
                  const isActive = activeToggles.has(item.key);
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      onClick={() => toggleItem(item.key)}
                      aria-pressed={isActive}
                      className={cn(
                        "w-full flex items-center justify-between p-2.5 rounded-xl border-2 transition-all active:scale-[0.98]",
                        isActive ? "bg-white dark:bg-slate-800 border-indigo-400 shadow-md shadow-indigo-100 dark:shadow-none" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-400"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center",
                          isActive ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300")}>
                          <Icon size={14} />
                        </div>
                        <div className="text-right">
                          <div className={cn("text-xs font-bold", isActive ? "text-indigo-800 dark:text-indigo-200" : "text-slate-700 dark:text-slate-200")}>
                            {item.label}
                          </div>
                          <div className="text-[9px] text-slate-600 dark:text-slate-400">{item.description}</div>
                        </div>
                      </div>
                      <div className="flex gap-2 text-xs font-bold">
                        <span className="text-red-700 dark:text-red-400">+{money(item.cost * market.costMul * rate, symbol)}</span>
                        <ArrowIcon />
                        <span className="text-emerald-700 dark:text-emerald-400">+{money(item.revenue * market.revMul * rate, symbol)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* جدول ملخص التكاليف والإيرادات والأرباح (لكل وحدة، شاملاً التكلفة الثابتة الموزّعة) */}
            <div className="grid grid-cols-4 gap-2">
              <div className="rounded-xl p-2.5 border border-red-200 dark:border-red-700/50 bg-red-50 dark:bg-red-900/30">
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">التكلفة/وحدة</div>
                <div className="text-base font-black font-mono text-red-700 dark:text-red-300">
                  {money(totalCost, symbol)}
                </div>
              </div>
              <div className="rounded-xl p-2.5 border border-emerald-200 dark:border-emerald-700/50 bg-emerald-50 dark:bg-emerald-900/30">
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">الإيراد/وحدة</div>
                <div className="text-base font-black font-mono text-emerald-700 dark:text-emerald-300">
                  {money(totalRevenue, symbol)}
                </div>
              </div>
              <div className={cn("rounded-xl p-2.5 border", profit > 0 ? "border-purple-200 dark:border-purple-700/50 bg-purple-50 dark:bg-purple-900/30" : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60")}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">الربح/وحدة</div>
                <div className={cn("text-base font-black font-mono", profit > 0 ? "text-purple-700 dark:text-purple-300" : "text-slate-600 dark:text-slate-300")}>
                  {money(profit, symbol)}
                </div>
              </div>
              <div className={cn("rounded-xl p-2.5 border",
                tier === "premium" || tier === "high" || tier === "medium"
                  ? "border-emerald-200 dark:border-emerald-700/50 bg-emerald-50 dark:bg-emerald-900/30"
                  : tier === "low"
                    ? "border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/30"
                    : "border-rose-200 dark:border-rose-700/50 bg-rose-50 dark:bg-rose-900/30")}>
                <div className="text-[9px] font-bold text-slate-600 dark:text-slate-300">ROI على التكلفة</div>
                <div className={cn("text-base font-black font-mono",
                  tier === "premium" || tier === "high" || tier === "medium"
                    ? "text-emerald-700 dark:text-emerald-300"
                    : tier === "low"
                      ? "text-amber-700 dark:text-amber-300"
                      : "text-rose-700 dark:text-rose-300")}>
                  {roi.toFixed(0)}%
                </div>
              </div>
            </div>

            {/* BarChart */}
            <div className={cn("bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2.5", chartVars)}>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">مقارنة التكلفة الكلية vs الإيراد vs الربح (لكل وحدة)</h5>
              <div
                className="w-full h-36"
                role="img"
                aria-label={`مخطط أعمدة يقارن التكلفة الكلية (${money(totalCost, symbol)}) والإيراد (${money(totalRevenue, symbol)}) والربح (${money(profit, symbol)}) لكل وحدة في ${market.label}`}
              >
                <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 144 }}>
                  <BarChart
                    data={barData}
                    layout="vertical"
                    accessibilityLayer={false}
                    role="presentation"
                    title="مقارنة التكلفة والإيراد والربح لكل وحدة"
                    desc={`التكلفة الكلية ${money(totalCost, symbol)}، الإيراد ${money(totalRevenue, symbol)}، الربح ${money(profit, symbol)} في ${market.label}`}
                  >
                    <XAxis type="number" tick={{ fontSize: 10, fill: "currentColor" }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "currentColor" }} width={50} />
                    <Tooltip
                      contentStyle={{ borderRadius: "8px", fontSize: "11px", backgroundColor: "var(--tooltip-bg)", color: "var(--tooltip-fg)", borderColor: "var(--tooltip-border)" }}
                      formatter={(value) => money(Number(value), symbol)}
                    />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
                      {barData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* PieChart + Break-even toggle */}
            <div className="grid grid-cols-2 gap-2">
              <div className={cn("bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2.5", chartVars, "[&_.recharts-pie-label-text]:fill-current")}>
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">توزيع التكاليف لكل وحدة</h5>
                <div
                  className="w-full h-48"
                  role="img"
                  aria-label={`مخطط دائري لتوزيع التكلفة لكل وحدة: ${costBreakdown.map((b) => `${b.name} ${money(b.value, symbol)}`).join("، ")}`}
                >
                  <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 240, height: 192 }}>
                    <PieChart
                      accessibilityLayer={false}
                      role="presentation"
                      title="توزيع التكلفة لكل وحدة"
                      desc={costBreakdown.map((b) => `${b.name} ${money(b.value, symbol)}`).join("، ")}
                    >
                      <Pie
                        data={costBreakdown}
                        cx="50%" cy="50%" innerRadius={40} outerRadius={60}
                        paddingAngle={3} dataKey="value"
                        label={({ value }) => `${Math.round((Number(value) / Math.max(1, totalCost)) * 100)}%`}
                        labelLine={{ strokeWidth: 1, stroke: "currentColor", strokeOpacity: 0.4 }}
                      >
                        {costBreakdown.map((entry, index) => (
                          <Cell key={`pie-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ borderRadius: "8px", fontSize: "11px", backgroundColor: "var(--tooltip-bg)", color: "var(--tooltip-fg)", borderColor: "var(--tooltip-border)" }}
                        formatter={(value) => money(Number(value), symbol)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={cn("bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 p-2.5", chartVars)}>
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1">
                  <ShoppingCart size={10} /> نقطة التعادل
                  <button
                    onClick={() => setShowBreakEven(!showBreakEven)}
                    aria-pressed={showBreakEven}
                    className={cn("px-2 py-0.5 rounded text-[9px] font-bold border",
                      showBreakEven ? "bg-indigo-100 dark:bg-indigo-900/40 border-indigo-400 text-indigo-800 dark:text-indigo-200" : "bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300")}
                  >
                    {showBreakEven ? "إخفاء" : "عرض"}
                  </button>
                </h5>
                <div
                  className="w-full h-48"
                  role={showBreakEven && breakEvenValid ? "img" : undefined}
                  aria-label={showBreakEven && breakEvenValid ? `منحنى نقطة التعادل: التكلفة الكلية والإيراد مقابل عدد الوحدات؛ نقطة التعادل ${breakEvenUnits.toFixed(1)} وحدة` : undefined}
                >
                  {showBreakEven ? (
                    breakEvenValid ? (
                      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 240, height: 192 }}>
                        <LineChart
                          data={breakEvenData}
                          accessibilityLayer={false}
                          role="presentation"
                          title="منحنى نقطة التعادل"
                          desc={`التكلفة والإيراد مقابل عدد الوحدات؛ نقطة التعادل ${breakEvenUnits.toFixed(1)} وحدة`}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.15} />
                          <XAxis type="number" dataKey="units" domain={[0, "dataMax"]} tick={{ fontSize: 10, fill: "currentColor" }} label={{ value: 'وحدات', position: 'bottom', fontSize: 10, fill: "currentColor" }} />
                          <YAxis tick={{ fontSize: 10, fill: "currentColor" }} label={{ value: symbol, angle: -90, position: 'insideLeft', fontSize: 10, fill: "currentColor" }} />
                          <Tooltip
                            contentStyle={{ borderRadius: "8px", fontSize: "11px", backgroundColor: "var(--tooltip-bg)", color: "var(--tooltip-fg)", borderColor: "var(--tooltip-border)" }}
                            formatter={(value) => money(Number(value), symbol)}
                          />
                          <ReferenceLine
                            x={breakEvenUnits}
                            stroke="var(--chart-warn)"
                            strokeDasharray="4 4"
                            label={{ value: `التعادل ${breakEvenUnits.toFixed(1)} وحدة`, position: 'top', fontSize: 9, fill: 'var(--chart-warn)' }}
                          />
                          <Line type="monotone" dataKey="cost" stroke={COLORS.cost} strokeWidth={2} dot={false} name="تكلفة" />
                          <Line type="monotone" dataKey="revenue" stroke={COLORS.revenue} strokeWidth={2} dot={false} name="إيراد" />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-slate-600 dark:text-slate-400 text-xs text-center px-2">
                        سعر الوحدة ≤ التكلفة المتغيرة — لا توجد نقطة تعادل
                      </div>
                    )
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-600 dark:text-slate-400 text-xs">
                      اضغط "عرض" لرؤية منحنى التعادل
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  نموذج مبسّط: تكلفة ثابتة توضيحية {money(fixedCost, symbol)} لكل دفعة (50 وحدة) = {money(fixedPerUnit, symbol)}/وحدة،
                  + تكلفة متغيرة للوحدة. التعادل = الثابت ÷ (سعر الوحدة − التكلفة المتغيرة).
                </p>
              </div>
            </div>

            {/* التشخيص المتقدم */}
            <motion.div
              key={`roi-${toggleCount}-${marketLevel}-${currency}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Alert
                type={toggleCount === 0 && tier !== "loss" ? (tier === "low" ? "warning" : "info") : toggleCount === 0 ? "danger" : toggleCount >= 6 ? (tier === "loss" ? "danger" : "success") : alertType}
                title={
                  toggleCount === 0
                    ? (tier === "loss" ? "⚠ الوضع الخام — خاسر بعد التكلفة الثابتة" : `ℹ الوضع الخام — ${tier === "low" ? "هامش منخفض" : tier === "medium" ? "هامش معقول" : tier === "high" ? "هامش قوي" : "هامش ممتاز"}`)
                    : toggleCount >= 6
                      ? "🏆 القيمة المضافة القصوى — سلسلة كاملة!"
                      : tier === "premium"
                        ? "🌟 قيمة مضافة فائقة!"
                        : tier === "high"
                          ? "✅ قيمة مضافة ممتازة!"
                          : tier === "medium"
                            ? "📈 ربحية جيدة — يمكن تحسينها"
                            : tier === "low"
                              ? "⚠ هامش منخفض — أضف قيمة مضافة"
                              : "❌ خاسر — راجع التكلفة أو السوق"
                }
              >
                السوق: {market.label}. القيم لكل وحدة (تشمل {money(fixedPerUnit, symbol)} تكلفة ثابتة موزعة من {money(fixedCost, symbol)} على 50 وحدة):
                التكلفة الكلية {money(totalCost, symbol)} ← الإيراد {money(totalRevenue, symbol)} ← الربح {money(profit, symbol)} ← ROI على التكلفة الكلية {roi.toFixed(0)}% (هامش الربح {margin.toFixed(0)}%).
                {toggleCount === 0
                  ? (tier === "loss"
                    ? " التكلفة الكلية أعلى من الإيراد؛ فعّل مراحل القيمة المضافة أو غيّر السوق."
                    : " فعّل مراحل القيمة المضافة لترى كيف يرتفع الـ ROI والهامش.")
                  : toggleCount >= 6
                    ? (marketLevel === "export" ? " سوق التصدير يضاعف الإيراد تقريباً (مع تكلفة أعلى ×1.4)." : " جرّب سوق التصدير لرفع الإيراد (بتكلفة أعلى).") + (tier === "premium" ? " هذا هو معيار المنتج العالمي الفاخر 🌟" : "")
                    : ` ${toggleCount}/6 مراحل مفعلة.${marketLevel !== "export" ? " سوق التصدير يضاعف الإيراد مع تكلفة أعلى!" : ""} ${tier === "loss" || tier === "low" ? "أضف مراحل أو غيّر السوق لتحسين الهامش." : "جرّب تفعيل الباقي للوصول للقمة."}`}
              </Alert>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ArrowIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" className="text-slate-500 dark:text-slate-400 inline" style={{ transform: "rotate(180deg)" }} aria-hidden="true">
    <path d="M2,6 L10,6 M7,3 L10,6 L7,9" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
