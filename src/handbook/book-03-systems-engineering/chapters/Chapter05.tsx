import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Droplets } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { HydroponicNFT } from "../../../common/simulators/HydroponicNFT";

export default function Chapter05() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-03-systems-engineering" className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 5 من 12</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        🌿 الزراعة المائية (Hydroponics): فصل الماء عن الأكسجين
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> في التربة الطينية، إذا أفرطت في الري، تختنق الجذور لأن الماء ملأ فراغات الهواء. في الزراعة المائية، الجذور معلقة داخل الأنبوب وتلامس طبقة مائية رقيقة غنية بالأكسجين والمغذيات. الفرق جوهري.
        </div>

        <h2>لماذا الزراعة المائية؟</h2>
        <p>
          في الزراعة التقليدية، التربة تعمل كوسيط بين الجذور والماء والهواء. لكن التربة قد تكون فقيرة، ملوثة، أو ثقيلة. في الزراعة المائية (Soilless Culture)، نلغي التربة تماماً ونعطي الجذور مباشرة ما تحتاجه: محلول غذائي متوازن + أكسجين.
        </p>
        <p>
          أشهر نظام مائي منزلي وتجاري هو <strong>NFT (Nutrient Film Technique)</strong>: أنابيب PVC مائلة قليلاً، يمر في قاعها طبقة رقيقة من الماء الغني بالسماد (EC) والأكسجين (DO). الجذور تنمو معلقة في الهواء داخل الأنبوب وتشرب من الفيلم المائي.
        </p>

        <h2>معادلة التوازن: EC vs DO</h2>
        <p>الزراعة المائية هي لعبة توازن بين مؤشرين متناقضين:</p>
        <ul>
          <li><strong>EC (Electrical Conductivity):</strong> يقيس التوصيل الكهربائي وهو مؤشر على مجموع الأملاح الذائبة. كلما زاد EC ارتفع الضغط الأسموزي حول الجذور، وصعُب على النبات سحب الماء رغم وجوده؛ التأثير المباشر على الأكسجين الذائب محدود (الملوحة الأعلى تخفض ذوبانيته قليلاً فقط).</li>
          <li><strong>DO (Dissolved Oxygen):</strong> يقيس الأكسجين الذائب في الماء. تنخفض ذوبانية الأكسجين مع ارتفاع الحرارة، وتزداد بحركة الماء والتهوية. الجذور تحتاج DO كافياً للتنفس وامتصاص المغذيات.</li>
        </ul>

        <div className="bg-red-50 dark:bg-red-900/30 border-r-4 border-red-400 dark:border-red-500 p-4 my-6">
          <strong>المفاجأة القاتلة:</strong> عند 20°C يتشبع الماء بنحو 9.1 mg/L أكسجين، وينخفض إلى نحو 8.3 mg/L عند 25°C (انخفاض يقارب 8% فقط)
          ونحو 7.0 mg/L عند 35°C (انخفاض يقارب 23% مقارنة بـ20°C). لكن الماء الدافئ يزيد تنفس الجذور ويقلل هامش الأمان،
          وخصوصاً إذا كانت التهوية/الجريان ضعيفاً أو الملوحة مرتفعة. الجذور المختنقة تصبح بنية أو سوداء وطرية وقد تتعفن — لا زرقاء.
          الحل: تبريد المحلول، زيادة التهوية (Air Stones/أكسجة)، وضبط سرعة الجريان.
        </div>

        {/* المحاكي */}
        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Droplets className="text-cyan-500" />
            المحاكي: نظام NFT التفاعلي
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            تحكم في حرارة الماء، تركيز EC، وسرعة الجريان. شاهد كيف تتفاعل الجذور:
          </p>
          <HydroponicNFT />
        </div>

        <h2>مواصفات الخضار الورقية في NFT</h2>
        <ul>
          <li>درجة حرارة المحلول: 20-24°C (مثالي) — فوق ~26°C يرتفع خطر الإجهاد ونقص الأكسجين، ويتوقف ذلك على التهوية والجريان.</li>
          <li>EC: إرشادي حسب المحصول والمرحلة والماء؛ نحو 1.5-2.5 mS/cm للخس والسبانخ، و2.5-4.0 للطماطم.</li>
          <li>DO: يجب ألا يقل عن 4 mg/L (الحد الأدنى)، والمثالي 6-8 mg/L.</li>
          <li>pH: 5.5-6.5.</li>
          <li>سرعة الجريان: كافية لتجديد المحلول والأكسجين عند الجذور — في الأنظمة المغلقة غالباً عدة دورات/مرات في الساعة حسب التصميم وطول الحوض وعدد النباتات.</li>
        </ul>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> في NFT، الماء ليس مجرد ناقل للغذاء — هو أيضاً وسيط تنفس الجذور. لا تركز على EC فقط وتنسى DO. الجذر يختنق بالسماد إذا نسيت الأكسجين.
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-03-systems-engineering/chapter04">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: ETc
          </Button>
        </Link>
        <Link to="/agri/book-03-systems-engineering/chapter06">
          <Button className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700">
            التالي: التسميد الورقي <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
