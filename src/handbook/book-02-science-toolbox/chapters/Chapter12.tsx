import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Percent,
  FlaskConical,
  AlertTriangle,
} from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { RatioBlender } from "../../../common/simulators/RatioBlender";

export default function Chapter12() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link
          to="/agri/book-02-science-toolbox"
          className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1"
        >
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 12 من 15</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
        لغة الأرقام (3): النسب والخلط (PPM)
      </h1>

      <div className="prose-custom">
        <p className="lead text-xl text-slate-700 dark:text-slate-300 font-medium">
          الكيمياء بدون رياضيات هي قنبلة موقوتة. إضافة "ملعقة" زائدة من المبيد
          قد تحرق المحصول بالكامل. المهندس لا يتعامل بـ "البركة"، بل يتعامل بـ
          "التراكيز".
        </p>

        <div className="grid md:grid-cols-2 gap-6 my-8">
          <div className="bg-purple-50 dark:bg-purple-900/30 p-6 rounded-2xl border border-purple-100 dark:border-purple-800">
            <h3 className="text-purple-800 dark:text-purple-200 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
              <Percent size={20} />
              النسبة المئوية (%)
            </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
                      إذا قال لك المهندس: "رش مبيداً بتركيز <strong>1%</strong>". ماذا
                      يعني؟ يعني أن المبيد يشكل 1% من حجم المحلول النهائي: خذ 1 لتر مبيد
                      وأضف 99 لتر ماء ليصبح الحجم النهائي 100 لتر (لا أن تأخذ 1 لتر لكل
                      100 لتر ماء ثم يزيد المجموع إلى 101 لتر). عملياً: حجم المبيد = الحجم النهائي × 0.01.
            </p>
          </div>

          <div className="bg-rose-50 dark:bg-rose-900/30 p-6 rounded-2xl border border-rose-100 dark:border-rose-800">
            <h3 className="text-rose-800 dark:text-rose-200 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
              <FlaskConical size={20} />
              الجزء في المليون (PPM)
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
              وهو مقياس للتراكيز <strong>الضئيلة جداً</strong> (وليس للمواد المركزة).
              <strong>1 PPM (جزء في المليون) = 1 ملغم مادة في كيلوغرام من المحلول ≈ 1 ملغم
              في لتر ماء = 1 غرام في 1000 لتر ماء (طن ماء).</strong>
              تخيل مدى الدقة! قطرة صغيرة جداً في برميل ضخم.
            </p>
          </div>
        </div>

        <div className="my-12">
          <RatioBlender />
        </div>

        <h3>السحر الرياضي: "القاعدة الثلاثية"</h3>
        <p>
          مكتوب على علبة المبيد: "استخدم 200 مل لكل 100 لتر ماء". لكن خزانك
          (الموتور) يتسع لـ 15 لتر فقط! كم تضع فيه؟ هنا نستخدم (إيجاد المجهول في
          تناسب / الضرب التبادلي):
        </p>
        <ul>
          <li>200 مل ← 100 لتر</li>
          <li>؟؟؟ مل ← 15 لتر</li>
          <li>
            العملية: (200 × 15) ÷ 100 = <strong>30 مل</strong>.
          </li>
        </ul>
        <p>
          انتبه للوحدة: «لكل 100 لتر ماء» تعني عادةً إضافة المنتج إلى 100 لتر ماء كما تنص
          البطاقة (هنا 200 مل في 100 لتر ماء، أي حجم نهائي نحو 100.2 لتر؛ والفرق ضئيل).
          اتبع نص البطاقة حرفياً ولا تجعل القاعدة العامة مخالفة لها. أما الجرعة «لكل هكتار»
          فتُضرب مباشرة في مساحة الحقل المعالَج لا في حجم الماء. لا تخلط بين الأساسين.
        </p>

        <div className="flex items-start gap-4 p-4 border rounded-xl bg-amber-50 dark:bg-amber-900/30 shadow-sm mt-8">
          <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm text-amber-600 dark:text-amber-400">
            <FlaskConical size={24} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-0">قاعدة عملية: اختبار البرطمان وقياس EC</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-0">
              قبل الخلط في الخزان الكبير، جرّب الكمية في كوب ماء (اختبار البرطمان):
              إذا ظهر راسب أو حرارة أو فوران فلا تخلط المركّبين معاً. كما أن قياس
              الموصلية الكهربائية (EC) للمحلول يخبرك إن كان التركيز آمناً للمحصول.
              جرّب تغيير حجم الخزان والجرعة في المحاكي ولاحظ أن القبول يعني فرقاً
              أقل من 2 مل عن الجرعة المحسوبة.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4 p-4 border rounded-xl bg-red-50 dark:bg-red-900/30 shadow-sm mt-8">
          <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm text-red-600 dark:text-red-400">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-0">تحذير السمية</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-0">
              الخطأ في حساب النسب لا يضيع المال فقط، بل قد يجعل الثمار "سامة"
              ويمنعها من التصدير بسبب متبقيات المبيدات (MRLs). الرياضيات هنا هي
              صمام الأمان لصحة المستهلك.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-02-science-toolbox/chapter11">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق
          </Button>
        </Link>
        <Link to="/agri/book-02-science-toolbox/chapter13">
          <Button className="flex items-center gap-2">
            التالي: الأصدقاء والأعداء (حرب الميكروبات) <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
