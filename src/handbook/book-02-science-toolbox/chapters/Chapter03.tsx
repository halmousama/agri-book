import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, FlaskConical, AlertOctagon } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { SolutionMixer } from "../../../common/simulators/SolutionMixer";

export default function Chapter03() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
        {/* Navigation */}
        <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/agri/book-02-science-toolbox" className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1">
                <ArrowRight size={16} /> مقدمة الكتاب
            </Link>
            <span>الفصل 3 من 15</span>
        </div>

        {/* Hero */}
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
            عصير الطبيعة: الذوبان vs الترسب
        </h1>

        <div className="prose-custom">
            
            <p className="lead text-xl text-slate-700 dark:text-slate-300 font-medium">
                الجذور ليس لها معدة لتهضم الطعام الصلب؛ هي تمتص العناصر وهي ذائبة في ماء التربة.
                لذلك يجب أن تكون <strong>أسمدة الري المعدنية</strong> (التسميد مع ماء الري) ذائبة تماماً.
                أما الأسمدة العضوية (الكمبوست، السماد البلدي) والأسمدة بطيئة الإطلاق فلا تذوب كلياً،
                بل تتحرر عناصرها تدريجياً بفعل الميكروبات والرطوبة (انظر الفصلين 13 و15)؛
                لذا لا تُوضع في خزان التسميد بالري دون ترشيح.
            </p>
            
            <p>
                هنا يأتي مفهوم <strong>"المحلول" (Solution)</strong>.
                وهو خلط المادة (السماد) في السائل (الماء) حتى تتوزع جزيئاته/أيوناته بانتظام في السائل فلا تُرى بالعين، لكن كتلته محفوظة.
            </p>

            <div className="bg-teal-50 dark:bg-teal-900/30 p-6 rounded-2xl border-r-4 border-teal-500 my-8">
                <h3 className="text-teal-800 dark:text-teal-200 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
                    <FlaskConical size={20} />
                    نقطة التشبع (Saturation Point)
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
                    الماء له قدرة تحمل محدودة. تخيل أنه "حافلة" لها عدد مقاعد محدد.
                    إذا أضفت ركاباً (سماداً) أكثر من عدد المقاعد، سيبقون واقفين (مترسبين).
                    الراسب في الزراعة خطير: فهو يسد الأنابيب والنقاطات ويفقدك جزءاً من السماد.
                    والأخطر أن المحلول المشبع نفسه عالي الملوحة (EC مرتفع): يسحب الماء من الجذور
                    ويحرقها (إجهاد أسموزي)، لا أن الراسب الصلب «يحرق» الجذر مباشرة.
                </p>
            </div>

            {/* المحاكي */}
            <div className="my-12">
                <SolutionMixer />
            </div>

            <h3>التوافق الكيميائي عند الخلط</h3>
            <p>
                لا تخلط كل الأسمدة في خزان واحد: فخلط نترات الكالسيوم مع الأسمدة الحاوية
                على سلفات أو فوسفات (مثل سلفات المغنيزيوم أو MAP) يسبب ترسباً (كبريتات
                الكالسيوم أو فوسفات الكالسيوم) يسدّ النقاطات ويفقد العناصر. قبل الخلط
                اعمل «اختبار البرطمان»: اخلط كمية صغيرة في كوب ماء وانتظر دقائق؛ إن ظهر
                راسب أو حرارة أو فوران فلا تخلطهما في الخزان الكبير. وقِس EC المحلول
                (بجهاز قياس الملوحة) قبل الضخ.
            </p>

            <h3>خطأ الفلاح الشائع</h3>
            <p>
                كثيرون يخلطون "عجينة" من السماد في البرميل ظناً منهم أنهم يعطون النبات وجبة دسمة.
                في الواقع، الأملاح الأثقل تميل للترسب في القاع إن لم يُخلط البرميل جيداً.
                فإن كان مأخذ الماء من القاع وصلت الجرعة الأولى الأكثر ملوحة (أو الترسب) إلى
                الأنابيب وقد تسدّها أو تحرق الجذور؛ وإن كان البرميل محركاً جيداً وصلت جميع
                الأشجار التركيز نفسه. المشكلة الحقيقية هي عدم التجانس والتركيز الزائد،
                والحل: محلول مخفف متجانس لا يتجاوز التركيز الموصى به.
            </p>

            <div className="flex items-start gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm mt-8">
                <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm text-red-600 dark:text-red-400">
                    <AlertOctagon size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-0">القاعدة الذهبية</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-0">
                        "الماء أولاً، ثم السماد".
                        املأ الخزان بالماء للنصف، ثم أضف السماد تدريجياً مع التحريك، ثم أكمل الماء.
                        ولا تتجاوز أبداً حد الذوبان المكتوب على الكيس.
                    </p>
                </div>
            </div>
        </div>

        {/* Navigation Bottom */}
        <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
            <Link to="/agri/book-02-science-toolbox/chapter02">
                <Button variant="outline" className="flex items-center gap-2">
                    <ArrowRight size={18} /> السابق
                </Button>
            </Link>
            
            <Link to="/agri/book-02-science-toolbox/chapter04">
                <Button className="flex items-center gap-2">
                    التالي: الدفع والشفط (الضغط) <ArrowLeft size={18} />
                </Button>
            </Link>
        </div>
    </div>
  );
}