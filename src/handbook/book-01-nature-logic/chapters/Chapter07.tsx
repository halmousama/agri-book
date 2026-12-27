import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Truck, ShieldCheck, Wheat } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { PotassiumSimulator } from "../../../common/simulators/PotassiumSimulator";

export default function Chapter07() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
        {/* Navigation */}
        <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/agri/book-01-nature-logic" className="hover:text-green-600 dark:hover:text-green-400 flex items-center gap-1">
                <ArrowRight size={16} /> مقدمة الكتاب
            </Link>
            <span>الفصل 7 من 12</span>
        </div>

        {/* Hero */}
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
            حارس الجودة: البوتاسيوم (شرطي المرور)
        </h1>

        <div className="prose-custom">
            
            <p className="lead text-xl text-slate-700 dark:text-slate-300 font-medium">
                إذا كان النيتروجين يبني "الأوراق"، والفوسفور يدعم "الجذور والطاقة"، فالبوتاسيوم
                <strong> لا يدخل في تركيب المركبات العضوية البنائية</strong> مثل النيتروجين والفوسفور،
                لكنه يوجد بوفرة في النبات كأيون ذائب <strong>K⁺</strong> وهو من العناصر الكبرى:
                ينظّم الضغط الأسموزي والثغور ونشاط الإنزيمات ونقل السكريات في اللحاء.
            </p>
            
            <p>
                البوتاسيوم هو <strong>"المدير التنفيذي"</strong> للعمليات. وظيفته الأساسية هي النقل والتنظيم.
            </p>

            <div className="grid md:grid-cols-2 gap-6 my-8">
                <div className="bg-amber-50 dark:bg-amber-900/30 p-6 rounded-2xl border border-amber-100 dark:border-amber-800">
                    <h3 className="text-amber-700 dark:text-amber-300 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
                        <Truck size={20} />
                        الوظيفة 1: التحجيم والنقل
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
                        الورقة تصنع السكر، والسكر يُحمَّل في اللحاء عبر نواقل السكروز. البوتاسيوم ينظّم الضغط الأسموزي وفرق الجهد اللازمين لهذه الحركة.
                        لذلك يسمى محلياً <strong>سماد التحجيم</strong>؛ وبدونه تبقى الثمرة أصغر وأقل جودة، لكنه ليس "شاحنة" تحمل السكر حرفياً.
                    </p>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/30 p-6 rounded-2xl border border-blue-100 dark:border-blue-800">
                    <h3 className="text-blue-700 dark:text-blue-300 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
                        <ShieldCheck size={20} />
                        الوظيفة 2: المناعة والمياه
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
                        البوتاسيوم ينظّم فتح "الثغور" (المسام) وإغلاقها، فيؤثر في فقد الماء.
                        كما يساهم في تماسك الأنسجة والمناعة بصورة غير مباشرة (تماسك الجدار يعتمد أكثر على الكالسيوم والسيليكون).
                    </p>
                </div>
            </div>

            {/* المحاكي */}
            <div className="my-12">
                <PotassiumSimulator />
            </div>

            <h3>التشخيص البصري: الحواف المحترقة</h3>
            <p>
                كيف تعرف أن نبتتك تصرخ طلباً للبوتاسيوم؟
                <br/>
                انظر إلى الأوراق القديمة. إذا رأيت حوافها بنية ومحترقة (كأن ولاعة مرت عليها) بينما وسط الورقة أخضر، فهذه من أكثر العلامات شيوعاً لنقص البوتاسيوم؛ لكنها ليست قاطعة وحدها، فأكّدها بتحليل الأوراق/التربة.
            </p>
            <p>
                السبب الأدق متعدد: اختلال تنظيم الضغط والنقل وتراكم الأملاح/السكريات والإجهاد التأكسدي، فتموت أنسجة الحواف أولاً.
            </p>

            <div className="flex items-start gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm mt-8">
                <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm text-amber-600 dark:text-amber-400">
                    <Wheat size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-0">نصيحة المهندس</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-0">
                        متى نزيد البوتاسيوم؟
                        في مرحلة <strong>"عقد الثمار"</strong>.
                        بمجرد أن تسقط الزهرة وتظهر حبة الطماطم الصغيرة، خفّض الزيادات المفرطة من النيتروجين وارفع البوتاسيوم (التحجيم) <strong>باعتدال وعلى دفعات</strong> ضمن نطاق مناسب حسب تحليل التربة والمحصول، مع الحفاظ على توازن الكالسيوم والمغنيسيوم (فالإفراط يمنع امتصاصهما). لا توقف النيتروجين كلياً إلا إذا كان برنامجك السابق مفرطاً.
                    </p>
                </div>
            </div>
        </div>

        {/* Navigation Bottom */}
        <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
            <Link to="/agri/book-01-nature-logic/chapter06">
                <Button variant="outline" className="flex items-center gap-2">
                    <ArrowRight size={18} /> الفصل السابق: الفوسفور
                </Button>
            </Link>
            
            <Link to="/agri/book-01-nature-logic/chapter08">
                <Button className="flex items-center gap-2">
                    التالي: خزائن الأرض (التربة) <ArrowLeft size={18} />
                </Button>
            </Link>
        </div>
    </div>
  );
}