import { useState, useCallback, useMemo } from "react";
import { QrCode, ScanLine, Shield, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Alert } from "../components/ui/Alert";

interface Block {
  id: number;
  label: string;
  icon: string;
  data: string;
  prevHash: string;
  sealedHash: string;
  tampered: boolean;
}

const INITIAL_DATA = [
  { label: "المزرعة", icon: "🌾", data: "حصاد: 2025-08-15 | شهادة عضوية (مرفقة)" },
  { label: "المعصرة", icon: "🏭", data: "عصر بارد: 2025-08-20 | درجة حرارة 27°C" },
  { label: "الميناء", icon: "🚢", data: "شحن: 2025-09-01 | ميناء تونس → مرسيليا" },
  { label: "المتجر", icon: "🏪", data: "وصول: 2025-09-15 | سلسلة تبريد مستمرة" },
];

// Simplified illustrative hash (not cryptographic SHA-256).
const hashString = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
};

const blockHash = (b: Pick<Block, "id" | "prevHash" | "data">) =>
  hashString(`${b.id}|${b.prevHash}|${b.data}`);

const createInitialBlocks = (): Block[] => {
  let prev = "00000000";
  return INITIAL_DATA.map((item, i) => {
    const base = { id: i + 1, ...item, prevHash: prev, tampered: false };
    const sealedHash = blockHash(base);
    prev = sealedHash;
    return { ...base, sealedHash };
  });
};

export const BlockchainQrSim = () => {
  const [blocks, setBlocks] = useState<Block[]>(() => createInitialBlocks());
  const [scanned, setScanned] = useState(false);
  const [premiumPrice, setPremiumPrice] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const hashes = useMemo(() => blocks.map(blockHash), [blocks]);
  const hashValid = useMemo(() => blocks.map((b, i) => hashes[i] === b.sealedHash), [blocks, hashes]);
  const linkValid = useMemo(() => blocks.map((b, i) => i === 0 || b.prevHash === hashes[i - 1]), [blocks, hashes]);
  const chainBroken = blocks.some((b, i) => b.tampered || !hashValid[i] || !linkValid[i]);
  const validCount = blocks.filter((b, i) => !b.tampered && hashValid[i] && linkValid[i]).length;
  const brokenLinkIndex = linkValid.findIndex((ok) => !ok);
  const brokenLinkLabel = brokenLinkIndex >= 0 ? blocks[brokenLinkIndex]?.label : null;

  const tamperData = useCallback((blockId: number) => {
    setBlocks((prev) => prev.map((b) =>
      b.id === blockId ? { ...b, data: b.data.includes("⚠") ? b.data : b.data + " ⚠ بيانات معدّلة", tampered: true } : b
    ));
    // A tampered block changes its recomputed hash; the next block's stored
    // prevHash no longer matches (when a next block exists). Reset scan so the user must verify again.
    setScanned(false);
    setShowReceipt(false);
    setPremiumPrice(false);
  }, []);

  const scanQR = useCallback(() => {
    const valid = blocks.every((b, i) =>
      !b.tampered && blockHash(b) === b.sealedHash && (i === 0 || b.prevHash === blockHash(blocks[i - 1]))
    );
    setScanned(true);
    setShowReceipt(true);
    setPremiumPrice(valid);
  }, [blocks]);

  const resetSim = useCallback(() => {
    setBlocks(createInitialBlocks());
    setScanned(false);
    setPremiumPrice(false);
    setShowReceipt(false);
  }, []);

  return (
    <div className="overflow-x-hidden bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-indigo-200 dark:border-indigo-700/30 my-10 font-cairo relative">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-cyan-600 rounded-2xl shadow-lg shadow-indigo-500/30">
              <QrCode className="text-white" size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">تتبع البلوكشين — Blockchain Traceability</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">سلامة السجل بعد الإدخال — لا حكم على صدق البيانات قبله</p>
            </div>
          </div>
          <div className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border-2", premiumPrice ? "bg-emerald-100 dark:bg-emerald-900/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200" : chainBroken ? "bg-rose-100 dark:bg-rose-900/40 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200" : "bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200")}>
            {premiumPrice ? "سلسلة سليمة ✅" : chainBroken ? "سلسلة مكسورة ❌" : "بانتظار المسح"}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-start">
          <div className="w-full lg:w-80 h-auto sm:h-96 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-md p-3 flex items-center justify-center relative [--svg-bg:#f1f5f9] dark:[--svg-bg:#1e293b] [--svg-ink:#334155] dark:[--svg-ink:#e2e8f0] [--svg-muted:#475569] dark:[--svg-muted:#cbd5e1]">
            <svg viewBox="0 0 200 280" className="w-full h-full" role="img" aria-label="سلسلة كتل مرتبطة لهاش QR وهاتف يمسح الرمز">
              <title>سلسلة البلوكشين: أربع كتل مرتبطة ورمز QR وهاتف للمسح</title>
              <rect width="200" height="280" fill="var(--svg-bg)" rx="8" />

              {/* === Blockchain timeline === */}
              <g transform="translate(10, 20)">
                {blocks.map((block, i) => {
                  const y = i * 42;
                  const invalid = block.tampered || !hashValid[i] || !linkValid[i];
                  const strokeColor = invalid ? "#ef4444" : premiumPrice ? "#22c55e" : "var(--svg-muted)";
                  const labelColor = invalid ? "#fecaca" : premiumPrice ? "#86efac" : "#e2e8f0";
                  return (
                    <g key={`block-${block.id}`}>
                      {i > 0 && (
                        <motion.line x1="25" y1={y - 8} x2="25" y2={y - 22} stroke={!linkValid[i] ? "#ef4444" : strokeColor} strokeWidth="2"
                          initial={{ opacity: 1 }} animate={!linkValid[i] ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
                          transition={{ duration: 0.5, repeat: Infinity }} />
                      )}
                      <motion.rect x="5" y={y} width="40" height="16" rx="4" fill={invalid ? "#450a0a" : premiumPrice ? "#052e16" : "#1e293b"}
                        stroke={strokeColor} strokeWidth="1"
                        initial={{ opacity: 1 }} animate={chainBroken && invalid ? { opacity: [1, 0.7, 1] } : { opacity: 1 }} />
                      <text x="25" y={y + 11} textAnchor="middle" fontSize="7" fill={labelColor}>{block.id}: {block.label}</text>
                      <text x="60" y={y + 8} fontSize="5.5" fill={invalid ? "#fca5a5" : premiumPrice ? "#86efac" : "#cbd5e1"}>{block.data.length > 30 ? block.data.slice(0, 28) + "..." : block.data}</text>
                      {invalid && <text x="60" y={y + 14} fontSize="5" fill="#fca5a5">{hashValid[i] ? "⚠ كسر في الرابط!" : "⚠ الهاش تغيّر!"}</text>}
                    </g>
                  );
                })}

                {/* QR Code */}
                <g transform="translate(10, 180)">
                  <rect x="0" y="0" width="35" height="35" rx="3" fill="white" />
                  <rect x="3" y="3" width="7" height="7" rx="1" fill="#1e293b" />
                  <rect x="25" y="3" width="7" height="7" rx="1" fill="#1e293b" />
                  <rect x="3" y="25" width="7" height="7" rx="1" fill="#1e293b" />
                  <rect x="25" y="25" width="7" height="7" rx="1" fill="#1e293b" />
                  <rect x="14" y="14" width="7" height="7" rx="1" fill="#1e293b" />
                </g>

                {/* Phone scanning */}
                <g transform="translate(60, 180)">
                  <rect x="0" y="0" width="25" height="40" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="0.5" />
                  <rect x="4" y="4" width="17" height="25" rx="2" fill="#0f172a" />
                  {scanned && (
                    <motion.rect x="4" y="4" width="17" height="25" rx="2" fill={premiumPrice ? "#22c55e" : "#ef4444"} opacity={0.3}
                      initial={{ opacity: 0.1 }} animate={{ opacity: [0.1, 0.4, 0.1] }} transition={{ duration: 1, repeat: Infinity }} />
                  )}
                  <circle cx="12" cy="33" r="2" fill="#475569" />
                </g>

                {/* Receipt popup */}
                {showReceipt && (
                  <g transform="translate(90, 175)">
                    <rect x="0" y="0" width="85" height="55" rx="6" fill="#0f172a" stroke={premiumPrice ? "#22c55e" : "#ef4444"} strokeWidth="0.5" opacity={0.95} />
                    <text x="42" y="10" textAnchor="middle" fontSize="5" fill={premiumPrice ? "#4ade80" : "#fca5a5"}>
                      {premiumPrice ? "✅ سجل سليم (لم يُعدَّل)" : "❌ تلاعب في السجل"}
                    </text>
                    <text x="5" y="20" fontSize="4.5" fill="#cbd5e1">{premiumPrice ? "سعر Premium: $28.50/L" : "الهاش لا يطابق السجل الأصلي"}</text>
                    <text x="5" y="28" fontSize="4.5" fill="#cbd5e1">{premiumPrice ? `تم التحقق من ${validCount}/4 كتل` : "تحقق جهة مستقلة مطلوب"}</text>
                    {premiumPrice && <text x="5" y="38" fontSize="4.5" fill="#4ade80">سعر السوق العادي: $12.00/L</text>}
                    {premiumPrice && <text x="5" y="46" fontSize="4.5" fill="#4ade80">الفرق: +137.5%</text>}
                  </g>
                )}
              </g>

              {!scanned && (
                <text x="100" y="265" textAnchor="middle" fontSize="6" fill="var(--svg-ink)">امسح QR code لرحلة المنتج</text>
              )}
            </svg>
          </div>

          <div className="flex-1 space-y-3">
            <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl p-4 border border-indigo-200 dark:border-indigo-500/30">
              <div className="flex items-center gap-2 mb-3">
                <Shield size={16} className="text-indigo-700 dark:text-indigo-400" />
                <span className="text-sm font-bold text-indigo-800 dark:text-indigo-200">محاولة تزوير البيانات</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {blocks.map((block) => (
                  <button key={block.id} onClick={() => tamperData(block.id)} disabled={block.tampered}
                    className={cn("py-2 px-3 rounded-xl font-bold text-xs transition-all active:scale-[0.97] flex items-center gap-2", block.tampered ? "bg-rose-700 text-white" : "bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300")}>
                    {block.icon} {block.label} {block.tampered ? "🔴" : "🟢"}
                  </button>
                ))}
              </div>
              <div className="mt-2 space-y-0.5 text-[10px] font-mono text-slate-700 dark:text-slate-300">
                {blocks.map((b, i) => (
                  <div key={`hash-${b.id}`} className={hashValid[i] ? "" : "text-rose-700 dark:text-rose-300 font-bold"}>
                    {b.label}: {hashes[i]} {hashValid[i] ? "✓" : `≠ ${b.sealedHash} (أُعيد حسابه)`}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={scanQR}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.97] bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-700 dark:hover:bg-indigo-800 text-white shadow-lg shadow-indigo-900/30 flex items-center justify-center gap-2">
                <ScanLine size={16} /> {scanned ? "إعادة مسح QR Code" : "مسح QR Code"}
              </button>
              <button onClick={resetSim}
                className="flex-1 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-2">
                <RefreshCw size={16} /> إعادة ضبط
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300">الكتل</div>
                <div className={cn("text-lg font-black font-mono", validCount === 4 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400")}>
                  {validCount}/4 سليمة
                </div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600/50 p-2.5 text-center">
                <div className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300">حالة السجل</div>
                <div className={cn("text-lg font-black font-mono", premiumPrice ? "text-emerald-700 dark:text-emerald-400" : chainBroken ? "text-rose-700 dark:text-rose-400" : "text-amber-700 dark:text-amber-400")}>
                  {premiumPrice ? "سليم" : chainBroken ? "غير صالح" : "—"}
                </div>
              </div>
            </div>

            <motion.div key={`blockchain-${chainBroken}-${premiumPrice}-${scanned}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {premiumPrice ? (
                <Alert type="success" title="✅ سجل البيانات سليم — لا يعني ضماناً للواقع!">
                  جميع الكتل الـ 4 لم تُعدَّل بعد التسجيل والروابط سليمة، والفرق السعري المعروض 28.50$ مقابل 12$ = +137.5%.
                  لكن البلوكشين يضمن سلامة السجل بعد الإدخال فقط؛ أما «عضوي 100%» فيحتاج شهادة جهة تصديق مستقلة وتحليل مختبر،
                  وعدم عمالة الأطفال/إزالة الغابات يحتاج تحققاً ميدانياً وبيانات المنشأ (مثل إحداثيات GPS في EUDR).
                </Alert>
              ) : chainBroken ? (
                <Alert type="danger" title="🚨 تلاعب مكتشف — السجل غير صالح">
                  تغيّرت بيانات إحدى الكتل، فأُعيد حساب هاشها ولم يعد مطابقاً للسجل الأصلي.
                  {brokenLinkLabel
                    ? ` كما انكسر رابط prevHash في الكتلة التالية (${brokenLinkLabel}) لأن هاش الكتلة السابقة لم يعد مطابقاً.`
                    : " وهذه آخر كتلة في السجل؛ لا توجد كتلة تالية ينكسر رابطها، لكن الهاش وحده يكفي لكشف التعديل عند مقارنته بالنسخة الموثوقة."}
                  هذا يثبت أن السجل تعرّض للتعديل محلياً؛ لكن رفض الشحنة في الميناء لا يحدث تلقائياً — يحتاج المتحقق/الجهة الرقابية
                  مقارنة السجل بنسخة موثوقة (أوراكل/عقدة أخرى/GS1 EPCIS). «Garbage in, garbage out»: إذا كذب المُدخِل أو المستشعر فالتسجيل صادق لكن المحتوى خاطئ.
                </Alert>
              ) : scanned ? (
                <Alert type="info" title="⏳ تم المسح">
                  تحقق النظام من الهاش وتسلسل الكتل. جرّب تزوير إحدى الكتل ثم أعد المسح لترى كيف يتغير الهاش وتنكسر السلسلة.
                </Alert>
              ) : (
                <Alert type="info" title="📱 امسح QR Code">
                  اضغط «مسح QR Code» لرحلة زيت الزيتون التونسي من الشجرة إلى القارورة.
                  أو جرّب أولاً تزوير بيانات إحدى المراحل لترى كيف تُكتشف.
                </Alert>
              )}
            </motion.div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              نموذج توضيحي مبسّط: الهاش هنا مبسّط تعليمياً وليس SHA-256 الحقيقي، والتطبيقات الواقعية تحتاج موقّعين موثوقين (Signatures)،
              وتكامل GS1/EPCIS، وتكاليف بنية تحتية، ومعالجة مشكلة الأوراكل. نسخ ملصق QR أو استنساخه خطر قائم.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
