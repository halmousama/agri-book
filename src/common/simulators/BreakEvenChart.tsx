import { useState } from "react";
import { PiggyBank } from "lucide-react";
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

export const BreakEvenChart = () => {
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
              <p className="text-xs text-slate-500 dark:text-slate-400">وحدات المنتج في السنة — أرقام توضيحية (نموذج ثابت)</p>
            </div>
          </div>
          <motion.div
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold border-2",
              !hasPositiveMargin
                ? "bg-red-50 border-red-300 text-red-700"
                : breakEvenUnits! > 30000
                  ? "bg-amber-50 border-amber-300 text-amber-700"
                  : "bg-emerald-50 border-emerald-300 text-emerald-700"
            )}
            animate={!hasPositiveMargin ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {!hasPositiveMargin
              ? isZeroMargin
                ? "هامش مساهمة صفر"
                : "خسارة أبدية!"
              : breakEvenUnits! > 30000
                ? "تعادل بعيد"
                : `${breakEvenUnits!.toLocaleString()} وحدة/سنة`}
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          {/* ===== الرسم البياني ===== */}
          <div className="flex-1 h-80 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm">
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 288 }}>
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  dataKey="unitsRaw"
                  domain={[0, 30000]}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Number(v) / 1000}k`}
                />
                <YAxis
                  domain={[0, maxVal]}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontFamily: "Cairo",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, ""]}
                  labelFormatter={(value) => `${Number(value).toLocaleString()} وحدة/سنة`}
                  labelStyle={{ fontWeight: "bold", marginBottom: "4px" }}
                />

                <ReferenceLine
                  y={fixedCost}
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  label={{
                    value: "تكاليف ثابتة",
                    fill: "#64748b",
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
                      fill: "#f59e0b",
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
              onChange={(e) => setFixedCost(Number(e.target.value))}
            />

            <Slider
              label="تكلفة متغيرة/وحدة ($)"
              value={varCostPerUnit}
              min={0.5}
              max={10}
              step={0.5}
              unit="$"
              color="rose"
              onChange={(e) => setVarCostPerUnit(Number(e.target.value))}
            />

            <Slider
              label="سعر البيع للوحدة ($)"
              value={pricePerUnit}
              min={1}
              max={20}
              step={0.5}
              unit="$"
              color="emerald"
              onChange={(e) => setPricePerUnit(Number(e.target.value))}
            />

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">هامش الوحدة</div>
                <div className={cn("text-xl font-black font-mono", profitPerUnit > 0 ? "text-emerald-500" : "text-red-500")}>
                  {profitPerUnit >= 0 ? `+$${profitPerUnit.toFixed(2)}` : `-$${Math.abs(profitPerUnit).toFixed(2)}`}
                </div>
              </div>
              <div className={cn("p-3 rounded-xl border", totalProfitAt30k > 0 ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200")}>
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">النتيجة عند 30k وحدة</div>
                <div className={cn("text-xl font-black font-mono", totalProfitAt30k > 0 ? "text-emerald-600" : "text-red-600")}>
                  {totalProfitAt30k >= 0 ? `+$${totalProfitAt30k.toLocaleString()}` : `-$${Math.abs(totalProfitAt30k).toLocaleString()}`}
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
                    إضافة إلى التكاليف الثابتة (${fixedCost.toLocaleString()}). ارفع السعر أو اخفض التكاليف المتغيرة فوراً!
                  </Alert>
                )
              ) : breakEvenUnits! > 30000 ? (
                <Alert type="warning" title="⚠ التعادل خارج النطاق المرسوم">
                  تحتاج {breakEvenUnits!.toLocaleString()} وحدة/سنة للتعادل — وهذا خارج النطاق المرسوم (30,000).
                  عند 30,000 وحدة تكون النتيجة {totalProfitAt30k >= 0 ? "+" : "−"}${Math.abs(totalProfitAt30k).toLocaleString()}.
                  هامش الوحدة ${profitPerUnit.toFixed(2)}؛ ارفع السعر أو اخفض التكاليف لتسريع الوصول للتعادل.
                </Alert>
              ) : (
                <Alert type={totalProfitAt30k > 0 ? "success" : "info"} title={totalProfitAt30k > 0 ? "✅ منطقة ربح (نموذج سنوي)" : "⚖️ تعادل تام عند 30,000 وحدة"}>
                  تبدأ الأرباح بعد {breakEvenUnits!.toLocaleString()} وحدة/سنة بهامش ${profitPerUnit.toFixed(2)}/وحدة.
                  عند 30,000 وحدة يكون صافي الربح {totalProfitAt30k >= 0 ? "+" : "−"}${Math.abs(totalProfitAt30k).toLocaleString()}.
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
