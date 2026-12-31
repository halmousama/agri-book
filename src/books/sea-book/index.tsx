import { Link } from "react-router-dom";
import { Ship, Waves, Compass, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "../../common/components/ui/Button";
import { TunisiaSeaReference } from "../../common/components/science/ReferenceTables";

export default function SeaBookIntro() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center space-y-8 mt-12"
      >
        <div className="inline-flex justify-center p-1 rounded-full bg-gradient-to-tr from-blue-100 to-cyan-100 dark:from-blue-500/20 dark:to-cyan-500/20 ring-1 ring-blue-200 dark:ring-white/10 backdrop-blur-md shadow-2xl">
          <div className="flex items-center justify-center w-24 h-24 rounded-full bg-white dark:bg-slate-800/80 border border-blue-200 dark:border-slate-700/50 shadow-inner">
            <Ship
              size={48}
              className="text-blue-600 dark:text-blue-400 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]"
            />
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold text-blue-800 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-blue-300 dark:via-white dark:to-cyan-300 drop-shadow-sm">
          دليل الريّاس وعلوم البحر
        </h1>

        <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
          دليلك المتكامل لفهم البحر وعلوم الصيد — من قراءة المد والجزر إلى إتقان
          عقد الصيد الطرفية.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto mt-12">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/40 backdrop-blur-xl border border-slate-200 dark:border-slate-700/50 text-right">
            <Waves size={32} className="text-blue-600 dark:text-blue-400 mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">فهم الطبيعة</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              تعلم قراءة البحر: المد والجزر، الرياح، ضغط الهواء، ودرجات الحرارة.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/40 backdrop-blur-xl border border-slate-200 dark:border-slate-700/50 text-right">
            <Compass size={32} className="text-cyan-700 dark:text-cyan-400 mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">علوم الصيد</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              محاكيات تفاعلية للتضاريس البحرية، الطقس، النظارات المستقطبة،
              وعقد الصيد.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <Link to="/sea/book-sea/chapter01">
            <Button className="px-8 py-4 text-lg flex items-center gap-2 mx-auto bg-blue-700 hover:bg-blue-800 text-white">
              ابدأ الرحلة: الفصل الأول <ArrowLeft size={20} />
            </Button>
          </Link>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Link
            to="/sea/book-sea/chapter01"
            className="px-4 py-2 bg-white dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-white/10 transition-colors"
          >
            🗺️ قراءة البحر والتضاريس
          </Link>
          <Link
            to="/sea/book-sea/chapter02"
            className="px-4 py-2 bg-white dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-white/10 transition-colors"
          >
            ⏰ علم التوقيت
          </Link>
          <Link
            to="/sea/book-sea/chapter03"
            className="px-4 py-2 bg-white dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-white/10 transition-colors"
          >
            🌤️ الطقس ومزاج السمكة
          </Link>
          <Link
            to="/sea/book-sea/chapter04"
            className="px-4 py-2 bg-white dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-white/10 transition-colors"
          >
            🎣 التجهيزات والتكتيك
          </Link>
          <Link
            to="/sea/book-sea/chapter05"
            className="px-4 py-2 bg-white dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-white/10 transition-colors"
          >
            📖 الملاحق
          </Link>
          <Link
            to="/sea/book-sea/chapter06"
            className="px-4 py-2 bg-amber-50 dark:bg-amber-900/40 rounded-full border border-amber-300 dark:border-amber-500/30 text-sm text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors font-semibold"
          >
            📜 الدليل المرجعي الشامل
          </Link>
        </div>

        <div className="mt-8 p-4 rounded-2xl bg-amber-50 dark:bg-slate-900 dark:bg-gradient-to-r dark:from-amber-500/10 dark:to-yellow-500/10 border border-amber-200 dark:border-amber-500/20 text-center max-w-lg mx-auto">
          <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
            📜 <strong>الفصل السادس</strong> يحتوي على النسخة الكاملة للكتاب.
          </p>
        </div>
      </motion.div>

      <TunisiaSeaReference />
    </div>
  );
}
