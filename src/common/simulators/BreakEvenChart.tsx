import { useState } from "react";
import { PiggyBank, RotateCcw } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Slider } from "../components/ui/Slider";
import { Alert } from "../components/ui/Alert";
import { useTheme } from "../contexts/ThemeContext";

export const BreakEvenChart = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const C = {
    grid: isDark ? "#334155" : "#e2e8f0",
    textMuted: isDark ? "#94a3b8" : "#64748b",
    surface: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "#334155" : "#e2e8f0",
    text: isDark ? "#cbd5e1" : "#334155",
  };
  const [fixedCost, setFixedCost] = useState(50000);
  const [varCostPerUnit, setVarCostPerUnit] = useState(2);
  const [pricePerUnit, setPricePerUnit] = useState(5);

  const hasPositiveMargin = pricePerUnit > varCostPerUnit;
  const isZeroMargin = pricePerUnit === varCostPerUnit;
  const breakEvenUnits = hasPositiveMargin
    ? Math.ceil(fixedCost / (pricePerUnit - varCostPerUnit))
    : null;

  const chartData = Array.from({ length: 31 }, (_, i) => {
    const units = i * 1000;
    const totalCost = fixedCost + varCostPerUnit * units;
    const revenue = pricePerUnit * units;
    return {
      unitsRaw: units,
      totalCost: Math.round(totalCost),
      revenue: Math.round(revenue),
    };
  });

  const maxVal = Math.max(
    fixedCost + varCostPerUnit * 30000,
    pricePerUnit * 30000,
  );

  const profitPerUnit = pricePerUnit - varCostPerUnit;
  const totalProfitAt30k = profitPerUnit * 30000 - fixedCost;
  const fmtSigned = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString()}`;

  const reset = () => {
    setFixedCost(50000);
    setVarCostPerUnit(2);
    setPricePerUnit(5);
  };

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-orange-200 dark:border-orange-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-orange-400 to-orange-500 rounded-2xl shadow-lg shadow-orange-200/50">
              <PiggyBank className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 leading-tight">نقطة التعادل (Break-Even Point)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">وحدات المنتج في السنة — أرقام توضيحية (نموذج ثابت)</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              !hasPositiveMargin
                ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/40 dark:border-red-700/60 dark:text-red-300"
                : breakEvenUnits !== null && breakEvenUnits > 30000
                  ? "bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-900/40 dark:border-amber-700/60 dark:text-amber-300"
                  : "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/40 dark:border-emerald-700/60 dark:text-emerald-300"
            )}
            animate={!hasPositiveMargin ? { scale: [1, 1.03, 1] } : {}}
            transition={!hasPositiveMargin ? { duration: 1.5, repeat: Infinity } : undefined}
          >
            {!hasPositiveMargin
              ? isZeroMargin
                ? "هامش مساهمة صفر"
                : "خسارة أبدية!"
              : breakEvenUnits !== null && breakEvenUnits > 30000
                ? "تعادل بعيد"
                : `${breakEvenUnits !== null ? breakEvenUnits.toLocaleString() : "—"} وحدة/سنة`}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== الرسم البياني ===== */}
          <div className="flex-1 h-80 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm">
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 288 }}>
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
                accessibilityLayer={false}
                role="img"
                aria-label={`رسم بياني خطي لنقطة التعادل: الإيرادات مقابل التكاليف الكلية حتى 30 ألف وحدة. هامش الوحدة ${profitPerUnit.toFixed(2)} دولار والنتيجة عند 30 ألف وحدة ${fmtSigned(totalProfitAt30k)} دولار.`}
                title="نقطة التعادل (Break-Even)"
                desc={`خط أخضر للإيرادات وخط أحمر للتكاليف الكلية عبر الوحدات من 0 إلى 30,000 وحدة سنوياً. التكاليف الثابتة $${fixedCost.toLocaleString()}، هامش الوحدة ${profitPerUnit.toFixed(2)} دولار، ونقطة التعادل ${breakEvenUnits !== null ? breakEvenUnits.toLocaleString() : "غير قابلة للتحقق"} وحدة.`}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid} />
                <XAxis
                  type="number"
                  dataKey="unitsRaw"
                  domain={[0, 30000]}
                  tick={{ fontSize: 11, fill: C.textMuted }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Number(v) / 1000}k`}
                />
                <YAxis
                  domain={[0, maxVal]}
                  tick={{ fontSize: 11, fill: C.textMuted }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontFamily: "Cairo",
                    backgroundColor: C.surface,
                    color: C.text,
                    border: `1px solid ${C.border}`,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  }}
                  itemStyle={{ color: C.text }}
                  formatter={(value, name) => [`$${Number(value).toLocaleString()}`, name]}
                  labelFormatter={(value) => `${Number(value).toLocaleString()} وحدة/سنة`}
                  labelStyle={{ fontWeight: "bold", marginBottom: "4px", color: C.text }}
                />

                <ReferenceLine
                  y={fixedCost}
                  stroke={C.textMuted}
                  strokeDasharray="4 4"
                  label={{
                    value: "تكاليف ثابتة",
                    fill: C.textMuted,
                    fontSize: 10,
                    position: "insideTopLeft",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#22c55e"
                  strokeWidth={3}
                  dot={false}
                  name="الإيرادات"
                />

                <Line
                  type="monotone"
                  dataKey="totalCost"
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={false}
                  name="التكاليف الكلية"
                />

                {hasPositiveMargin && breakEvenUnits !== null && breakEvenUnits <= 30000 && (
                  <ReferenceLine
                    x={breakEvenUnits}
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="6 3"
                    label={{
                      value: "BEP",
                      fill: isDark ? "#fbbf24" : "#b45309",
                      fontSize: 12,
                      fontWeight: "bold",
                      position: "top",
                    }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* ===== لوحة التحكم ===== */}
          <div className="w-full lg:w-72 space-y-3 shrink-0">
            <Slider
              label="التكاليف الثابتة السنوية ($)"
              value={fixedCost}
              min={10000}
              max={200000}
              step={5000}
              unit="$"
              color="amber"
              onChange={(e) => {
                const v = Number(e.target.value);
                setFixedCost(Number.isFinite(v) ? Math.min(200000, Math.max(10000, v)) : 50000);
              }}
            />

            <Slider
              label="تكلفة متغيرة/وحدة ($)"
              value={varCostPerUnit}
              min={0.5}
              max={10}
              step={0.5}
              unit="$"
              color="rose"
              onChange={(e) => {
                const v = Number(e.target.value);
                setVarCostPerUnit(Number.isFinite(v) ? Math.min(10, Math.max(0.5, v)) : 2);
              }}
            />

            <Slider
              label="سعر البيع للوحدة ($)"
              value={pricePerUnit}
              min={1}
              max={20}
              step={0.5}
              unit="$"
              color="emerald"
              onChange={(e) => {
                const v = Number(e.target.value);
                setPricePerUnit(Number.isFinite(v) ? Math.min(20, Math.max(1, v)) : 5);
              }}
            />

            <button
              onClick={reset}
              className="w-full py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} /> إعادة الضبط
            </button>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-600 dark:text-slate-400 font-bold">هامش الوحدة</div>
                <div className={cn(
                  "text-xl font-black font-mono",
                  profitPerUnit > 0
                    ? "text-emerald-700 dark:text-emerald-300"
                    : profitPerUnit === 0
                      ? "text-amber-700 dark:text-amber-300"
                      : "text-red-700 dark:text-red-300"
                )}>
                  {profitPerUnit === 0
                    ? "$0.00"
                    : profitPerUnit > 0
                      ? `+$${profitPerUnit.toFixed(2)}`
                      : `-$${Math.abs(profitPerUnit).toFixed(2)}`}
                </div>
              </div>
              <div className={cn(
                "p-3 rounded-xl border",
                totalProfitAt30k > 0
                  ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/60"
                  : totalProfitAt30k === 0
                    ? "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800/60"
                    : "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800/60"
              )}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">النتيجة عند 30k وحدة</div>
                <div className={cn(
                  "text-xl font-black font-mono",
                  totalProfitAt30k > 0
                    ? "text-emerald-700 dark:text-emerald-300"
                    : totalProfitAt30k === 0
                      ? "text-amber-700 dark:text-amber-300"
                      : "text-red-700 dark:text-red-300"
                )}>
                  {fmtSigned(totalProfitAt30k)}
                </div>
              </div>
            </div>

            <motion.div
              key={`${breakEvenUnits}-${totalProfitAt30k}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {!hasPositiveMargin ? (
                isZeroMargin ? (
                  <Alert type="danger" title="⚖️ هامش مساهمة صفر">
                    السعر يساوي التكلفة المتغيرة (${pricePerUnit.toFixed(2)}). كل وحدة تبيعها لا تساهم في تغطية التكاليف الثابتة
                    (${fixedCost.toLocaleString()})، لذا الخسارة السنوية تساوي التكاليف الثابتة عند أي حجم إنتاج.
                    ارفع السعر أو اخفض التكلفة المتغيرة لتجاوز التعادل.
                  </Alert>
                ) : (
                  <Alert type="danger" title="🚨 سعر البيع أقل من التكلفة المتغيرة!">
                    تكلفة الوحدة ${varCostPerUnit.toFixed(2)} أعلى من سعر البيع ${pricePerUnit.toFixed(2)}. لا يمكن تحقيق تعادل أبداً — كل وحدة تبيعها تخسر ${Math.abs(profitPerUnit).toFixed(2)}
                    إضافة إلى التكاليف الثابتة (${fixedCost.toLocaleString()}). عند 30,000 وحدة يكون صافي النتيجة {fmtSigned(totalProfitAt30k)}.
                    ارفع السعر أو اخفض التكاليف المتغيرة فوراً!
                  </Alert>
                )
              ) : breakEvenUnits !== null && breakEvenUnits > 30000 ? (
                <Alert type="warning" title="⚠ التعادل خارج النطاق المرسوم">
                  تحتاج {breakEvenUnits.toLocaleString()} وحدة/سنة للتعادل — وهذا خارج النطاق المرسوم (30,000).
                  عند 30,000 وحدة تكون النتيجة {fmtSigned(totalProfitAt30k)}.
                  هامش الوحدة ${profitPerUnit.toFixed(2)}؛ ارفع السعر أو اخفض التكاليف لتسريع الوصول للتعادل.
                </Alert>
              ) : (
                <Alert type={totalProfitAt30k > 0 ? "success" : "info"} title={totalProfitAt30k > 0 ? "✅ منطقة ربح (نموذج سنوي)" : totalProfitAt30k === 0 ? "⚖️ تعادل تام عند 30,000 وحدة" : "ℹ️ دون التعادل عند 30,000 وحدة"}>
                  تبدأ الأرباح بعد {breakEvenUnits !== null ? breakEvenUnits.toLocaleString() : "—"} وحدة/سنة بهامش ${profitPerUnit.toFixed(2)}/وحدة.
                  عند 30,000 وحدة يكون صافي الربح {fmtSigned(totalProfitAt30k)}.
                  هذه أرقام توضيحية؛ النموذج ثابت زمنياً ولا يشمل تعدد المنتجات أو تغير الأسعار/الغلة أو سنوات عدم الإثمار (Payback/NPV يحتاج تدفقات سنوية).
                </Alert>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
