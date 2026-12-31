import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Key, TestTube } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { PhSimulator } from "../../../common/simulators/PhSimulator";

export default function Chapter09() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
        {/* Navigation */}
        <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/agri/book-01-nature-logic" className="hover:text-green-600 dark:hover:text-green-400 flex items-center gap-1">
                <ArrowRight size={16} /> مقدمة الكتاب
            </Link>
            <span>الفصل 9 من 12</span>
        </div>

        {/* Hero */}
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
            بوابات الغذاء: سر الـ (pH) الغامض
        </h1>

        <div className="prose-custom">
            
            <p className="lead text-xl text-slate-700 dark:text-slate-300 font-medium">
                تخيل أنك جائع جداً، وأمامك مائدة عليها أشهى الأطباق، لكن فمك "مخيط" ولا تستطيع الأكل.
                هذا بالضبط ما يفعله الـ pH بالنبات.
            </p>
            
            <p>
                كثير من المزارعين يفلسون بسبب هذه النقطة. يشترون أغلى الأسمدة، والنبات لا يزال أصفر ومريضاً.
                السبب ليس في قلة الطعام، بل لأن <strong>"البوابة مغلقة"</strong>.
            </p>

            <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border-r-4 border-slate-400 dark:border-slate-500 my-8">
                <h3 className="text-slate-800 dark:text-slate-200 font-bold text-lg mt-0 mb-2">
                    ما هو pH؟
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
                    <strong>pH = −log₁₀[H⁺]</strong>: الرقم 7 متعادل، وأقل من 7 حامضي، وأعلى من 7 قلوي.
                    كل انخفاض بمقدار درجة واحدة يعني عشرة أضعاف الحموضة.
                    معظم المحاصيل تفضل نحو <strong>6.0–7.0</strong> (وقد تتحمل حتى 7.5 حسب المحصول والتربة)،
                    والقرب من 6.5 يزيد ذوبان معظم العناصر.
                </p>
            </div>

            <div className="bg-rose-50 dark:bg-rose-900/30 p-6 rounded-2xl border-r-4 border-rose-400 dark:border-rose-500 my-8">
                <h3 className="text-rose-700 dark:text-rose-300 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
                    <TestTube size={20} />
                    قاعدة الذوبان
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
                    جذور النبات لا تملك أسناناً لتقضم الصخور. هي تشرب "عصيراً" فقط (سائل).
                    <br/>
                    إذا كانت التربة <strong>قلوية</strong> (فيها جير/كلس كثير)، فإن كثيراً من العناصر الدقيقة (خاصة الحديد والزنك) والفوسفور تتحول إلى مركبات غير ذائبة/راسبة وتقل إتاحتها للجذور.
                </p>
            </div>

            {/* المحاكي */}
            <div className="my-12">
                <PhSimulator />
            </div>

            <h3>التشخيص: كيف تعرف أن البوابة مغلقة؟</h3>
            <p>
                انظر للصورة في المحاكي عند pH 8.0.
                <br/>
                ستلاحظ أن الورقة صفراء، لكن <strong>عروقها خضراء</strong>. هذا يسمى "الاصفرار الشبكي".
                هذه من أكثر العلامات شيوعاً لنقص الحديد في الأوراق الفتية، وليست قاطعة وحدها (يتشابه مع نقص المنغنيز والزنك).
                بما أن الحديد "محبوس" في التربة القلوية: كبريتات الحديد البسيطة قد تترسب، لكن الحديد المخلّب (مثل Fe-EDDHA) يبقى فعالاً إلى pH مرتفع، والرش الورقي يعطي تصحيحاً سريعاً مؤقتاً يحتاج تكراراً.
            </p>

            <div className="flex items-start gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm mt-8">
                <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm text-blue-600 dark:text-blue-400">
                    <Key size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-0">الحل الهندسي: المفتاح الحامضي</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-0">
                        لفتح البوابة في تربتنا العربية (القلوية)، يجب أن نستخدم "مفتاحاً حامضياً".
                        <br/>
                        1. استخدم الكبريت الزراعي أو مصدر حموضة مع متابعة pH وتحليل التربة؛ والهيوميك يساعد على خلب العناصر لكنه ليس خافض pH موثوقاً في التربة الكلسية.
                        <br/>
                        2. أو استخدم <strong>حديداً مخلّباً مناسباً</strong> (مثل Fe-EDDHA) في التربة القلوية.
                        <br/>
                        3. الرش الورقي بالحديد للتصحيح السريع المؤقت مع التكرار حسب الحاجة، وليس حلاً دائماً يتجاوز مشكلة التربة.
                    </p>
                </div>
            </div>
        </div>

        {/* Navigation Bottom */}
        <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
            <Link to="/agri/book-01-nature-logic/chapter08">
                <Button variant="outline" className="flex items-center gap-2">
                    <ArrowRight size={18} /> الفصل السابق: التربة
                </Button>
            </Link>
            
            <Link to="/agri/book-01-nature-logic/chapter10">
                <Button className="flex items-center gap-2">
                    التالي: الدفاع الذاتي (من هو العدو؟) <ArrowLeft size={18} />
                </Button>
            </Link>
        </div>
    </div>
  );
}