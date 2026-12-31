import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Zap } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { IonMagnet } from "../../../common/simulators/IonMagnet";

export default function Chapter02() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
        {/* Navigation */}
        <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/agri/book-02-science-toolbox" className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1">
                <ArrowRight size={16} /> مقدمة الكتاب
            </Link>
            <span>الفصل 2 من 15</span>
        </div>

        {/* Hero */}
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
            الشحنات الخفية: لماذا تجذب التربة الأيونات؟
        </h1>

        <div className="prose-custom">
            
            <p className="lead text-xl text-slate-700 dark:text-slate-300 font-medium">
                هل سألت نفسك يوماً: لماذا يلتصق الطين بيدك بينما الرمل ينفض عنها بسهولة؟
                السر يكمن في "الكهرباء".
            </p>
            
            <p>
                الذرة متعادلة كهربائياً في حالتها الطبيعية (عدد البروتونات = عدد الإلكترونات)،
                لكنها قد تفقد أو تكتسب إلكترونات فتصبح <strong>أيوناً</strong> مشحوناً.
                <br/>
                تخيل الأيونات كشحنات كهربائية صغيرة: الموجب (+) والسالب (−) يتجاذبان كهربائياً.
                هذا تشبيه للتوضيح فقط؛ الجذب كهربائي ساكن وليس مغناطيسية حقيقية.
                هناك قاعدة واحدة تحكم كل شيء: <strong>"الأضداد تتجاذب، والمتشابهات تتنافر"</strong>.
            </p>

            <div className="bg-blue-50 dark:bg-blue-900/30 p-6 rounded-2xl border-r-4 border-blue-500 my-8">
                <h3 className="text-blue-800 dark:text-blue-200 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
                    <Zap size={20} />
                    حقيقة علمية هامة
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
                    معظم حبيبات الطين (التربة) لها شحنة <strong>سالبة (-)</strong> صافية دائمة،
                    وتضاف إليها شحنات متغيرة على الحواف والمواد العضوية.
                    <br/>
                    وهذا يعني أنها تجذب كهربائياً أي أيون يحمل شحنة <strong>موجبة (+)</strong>.
                </p>
            </div>

            {/* المحاكي */}
            <div className="my-12">
                <IonMagnet />
            </div>

            <h3>تطبيق عملي: لماذا نخسر النيتروجين؟</h3>
            <p>
                انظر للمحاكي أعلاه.
                <br/>
                <strong>البوتاسيوم (K⁺)</strong> يحمل شحنة موجبة، لذلك تجذبه حبيبات الطين
                السالبة على مواقع التبادل الكاتيوني (CEC). لكن الاحتفاظ به ليس مطلقاً:
                ففي التربة الطينية الغنية بالمواد العضوية (CEC مرتفع) يبقى معظمه ممسوكاً،
                أما في التربة الرملية الفقيرة (CEC منخفض) فقد يُغسل جزء منه مع الري الغزير
                والأمطار. جرّب تبديل نوع التربة في المحاكي لترى الفرق.
            </p>
            <p>
                أما <strong>النيترات (NO₃⁻)</strong> فهي أيون سالب.
                سالب مع سالب (التربة) = تنافر!
                التربة لا تمسكه إلا ضعيفاً. لذلك قد يُغسل جزء كبير من النترات مع الري الغزير أو المطر،
                وبصورة أسرع في الترب الخفيفة قليلة CEC.
            </p>

            <div className="flex items-start gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm mt-8">
                <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm text-rose-600 dark:text-rose-400">
                    <Zap size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-0">نصيحة توفير المال</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-0">
                        لا تضع سماد النيترات (مثل الأمونتر) بكميات كبيرة مرة واحدة قبل المطر أو الري الغزير. فقد يُغسل جزء كبير منه!
                        قسمه على دفعات صغيرة متكررة (وجبات خفيفة) لتلتقطه الجذور قبل أن يهرب. تجنّب أيضاً الري الغزير قبل المطر.
                    </p>
                </div>
            </div>
        </div>

        {/* Navigation Bottom */}
        <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
            <Link to="/agri/book-02-science-toolbox/chapter01">
                <Button variant="outline" className="flex items-center gap-2">
                    <ArrowRight size={18} /> السابق
                </Button>
            </Link>
            
            <Link to="/agri/book-02-science-toolbox/chapter03">
                <Button className="flex items-center gap-2">
                    التالي: عصير الطبيعة (المحاليل) <ArrowLeft size={18} />
                </Button>
            </Link>
        </div>
    </div>
  );
}