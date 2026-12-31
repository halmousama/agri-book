import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Sun, Database } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { PhotosynthesisSimulator } from "../../../common/simulators/PhotosynthesisSimulator";

export default function Chapter04() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      {/* Navigation */}
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link
          to="/agri/book-01-nature-logic"
          className="hover:text-green-600 dark:hover:text-green-400 flex items-center gap-1"
        >
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 4 من 12</span>
      </div>

      {/* Hero */}
      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
        مصنع الرزق: قانون العامل المحدد
      </h1>

      <div className="prose-custom">
        <p className="lead text-xl text-slate-700 dark:text-slate-300 font-medium">
          تخيل أنك تبني جداراً. لديك 1000 طوبة، لكن لديك أسمنت يكفي لـ 10 طوبات
          فقط. كم طوبة ستبني؟ الإجابة: 10 فقط. بقية الطوب لا قيمة له.
        </p>

        <p>
          هذا بالضبط ما يحدث داخل الورقة. الورقة هي{" "}
          <strong>"مصنع كيميائي"</strong> مهمته دمج الماء والهواء والضوء لإنتاج
          "السكر". والسكر هو "الطوب" الذي يبني كل شيء في الشجرة (من الجذور إلى
          الثمار).
        </p>

        <div className="bg-yellow-50 dark:bg-yellow-900/30 p-6 rounded-2xl border-r-4 border-yellow-400 dark:border-yellow-500 my-8">
          <h3 className="text-yellow-700 dark:text-yellow-300 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
            <Sun size={20} />
            المعادلة الذهبية
          </h3>
          <p className="mb-0 text-slate-700 dark:text-slate-300 font-mono text-sm md:text-base">
            6CO₂ + 6H₂O + طاقة ضوئية → C₆H₁₂O₆ + 6O₂
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 mb-0">
            الضوء طاقة تُختزن في الروابط، والمادة تأتي من CO₂ ومن الماء؛ أما النيتروجين والمعادن فتأتي من التربة.
          </p>
        </div>

        {/* المحاكي */}
        <div className="my-12">
          <PhotosynthesisSimulator />
        </div>

        <h3>الدرس الهندسي: ابحث عن "العامل المحدد" (الحلقة الأضعف)</h3>
        <p>
          المهندس الفلاحي الذكي لا يشتري السماد فوراً. بل يبحث أولاً عن{" "}
          <strong>"العامل المحدد"</strong>.
        </p>
        <ul>
          <li>
            إذا كانت أشجارك مزروعة بكثافة شديدة وتحجب <strong>الضوء</strong> عن
            بعضها، فإضافة السماد هو هدر للمال. (المشكلة في الضوء).
          </li>
          <li>
            إذا كانت أوراق الشجر مغطاة بالغبار، فإنه يقلل نفاذ <strong>الضوء</strong> وقد
            يسد الثغور جزئياً فيعيق تبادل <strong>الغازات</strong>. غسل الأوراق قد يفيد عند
            الغبار الشديد، لكنه لا يلغي التمثيل الضوئي والتنفس تماماً.
          </li>
        </ul>

        <div className="flex items-start gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm mt-8">
          <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm text-blue-600 dark:text-blue-400">
            <Database size={24} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-0">هل تعلم؟</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-0">
              95% من وزن النبتة الجاف يأتي من المادة المأخوذة من "الهواء والماء" (كربون
              وهيدروجين وأكسجين)، والسماد الذي نشتريه يمثل فقط نحو 5%.
              لكن الضوء ليس مادة: هو طاقة تُختزن في روابط السكر، بينما الكربون يأتي من CO₂
              والهيدروجين من الماء، والنيتروجين والمعادن من التربة.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Bottom */}
      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-01-nature-logic/chapter03">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> الفصل السابق: المضخة الطبيعية
          </Button>
        </Link>

        <Link to="/agri/book-01-nature-logic/chapter05">
          <Button className="flex items-center gap-2">
            التالي: محرك النمو (النيتروجين) <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
