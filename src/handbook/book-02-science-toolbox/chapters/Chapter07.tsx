import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Rainbow } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { LightPrism } from "../../../common/simulators/LightPrism";

export default function Chapter07() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
        <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/agri/book-02-science-toolbox" className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1">
                <ArrowRight size={16} /> مقدمة الكتاب
            </Link>
            <span>الفصل 7 من 15</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
            ألوان الطيف: النبات ذواق للضوء
        </h1>

        <div className="prose-custom">
            <p className="lead text-xl text-slate-700 dark:text-slate-300 font-medium">
                ضوء الشمس الأبيض الذي نراه ليس لوناً واحداً. هو "كوكتيل" من ألوان الطيف
                المتصل بين ~400 و700 نانومتر (نقسّمه تقليدياً إلى 7 ألوان كقوس قزح).
                لكن هل تعلم أن النبات لا يحب كل هذه الألوان بنفس الدرجة؟
            </p>

            <div className="bg-amber-50 dark:bg-amber-900/30 p-6 rounded-2xl border-r-4 border-amber-500 my-8">
                <h3 className="text-amber-800 dark:text-amber-200 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
                    <Rainbow size={20} />
                    لماذا النبات أخضر؟
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
                    نحن نرى الأشياء باللون الذي تعكسه. الكلوروفيل يمتص الأحمر والأزرق
                    بكفاءة أكبر من الأخضر، ويمتص أيضاً جزءاً كبيراً من الأخضر (نحو 70–80% في ورقة نموذجية)،
                    لكنه يعكس نسبة أكبر من الأخضر مقارنة بالأحمر والأزرق؛ فيغلب الأخضر
                    على الضوء المنعكس فنرى الورقة خضراء.
                    الأخضر ليس عديم الفائدة: فاعليته لكل فوتون أقل نسبياً من الأحمر والأزرق،
                    لكنه يشارك في التمثيل الضوئي وينفذ أعمق داخل المجموع الخضري.
                </p>
            </div>

            <div className="my-12">
                <LightPrism />
            </div>

            <h3>تطبيقات عملية</h3>
            <ul>
                <li>
                    <strong>الشبك المظلل (Saran):</strong> شبك التظليل يقلل شدة الضوء والحرارة.
                    أما الشبك الملوّن فقد يعمل بالانتقاء الطيفي (يمرر جزءاً من الطيف مثل
                    الأحمر/الأحمر البعيد) أو بانتشار الضوء؛ والنتيجة تعتمد على تركيبة الطيف
                    لا على اللون وحده، ولا توجد قاعدة «الشبك الأحمر أفضل دائماً».
                </li>
                <li>
                    <strong>الإضاءة الصناعية (Grow Lights):</strong> إذا رأيت مزرعة داخلية
                    فإضاءتها غالباً وردية/بنفسجية لأنها تجمع الأحمر (~660nm) والأزرق (~450nm)
                    وهما الأكثر فاعلية في التمثيل الضوئي. مصابيح LED الحديثة بطيف كامل تضيف
                    الأخضر وبقية الأطوال لأن الإزهار يعتمد أساساً على الطول النهاري وبروتوكول
                    الإضاءة (ومنها نسبة الأحمر/الأحمر البعيد عبر الفيتوكروم)، والأزرق يفتح
                    الثغور ويكبح الاستطالة، والأحمر والأزرق معاً يغذيان التمثيل الضوئي.
                </li>
            </ul>
            <p>
                الشمس طيف كامل مجاني وواسع، لكن الإضاءة الصناعية بطيف مضبوط قد تحقق نتائج
                مماثلة أو أفضل في البيئات المغلقة والمتحكم بها.
            </p>
        </div>

        <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
            <Link to="/agri/book-02-science-toolbox/chapter06">
                <Button variant="outline" className="flex items-center gap-2">
                    <ArrowRight size={18} /> السابق
                </Button>
            </Link>
            <Link to="/agri/book-02-science-toolbox/chapter08">
                <Button className="flex items-center gap-2">
                    التالي: الحرارة والطاقة <ArrowLeft size={18} />
                </Button>
            </Link>
        </div>
    </div>
  );
}