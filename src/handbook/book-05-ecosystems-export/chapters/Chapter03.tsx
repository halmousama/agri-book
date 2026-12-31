import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Shield } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { ExportCustomsSim } from "../../../common/simulators/ExportCustomsSim";

export default function Chapter03() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo overflow-x-hidden">
      {/* Navigation Top */}
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-05-ecosystems-export" className="hover:text-teal-600 dark:hover:text-teal-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 3 من 8</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        🛂 هندسة التصدير (MRL &amp; PHI) — جواز السفر العالمي
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> تزرع محصولاً ممتازاً، تحصده في الوقت الذي تراه مناسباً،
          تشحنه إلى أوروبا. تصل الحاوية إلى ميناء روتردام — وتُرفض. لماذا؟ لأن بقايا المبيد
          تجاوزت الحد المسموح به بأجزاء من المليون.
        </div>

        <h2>ما هو MRL؟ — الحد الأقصى لبقايا المبيدات</h2>
        <p>
          <strong>MRL (Maximum Residue Limit)</strong> هو الحد الأقصى المسموح به لبقايا مبيد معين
          على محصول معين، ويُقاس بوحدة <strong>mg/kg (ppm)</strong> — جزء من المليون.
          كل دولة (أو تكتل مثل الاتحاد الأوروبي) تضع MRL لكل زوج (مبيد + محصول).
        </p>
        <p>
          الفكرة بسيطة: لا يمكن أن يكون الرقم صفراً — فحتى المبيدات القانونية تترك أثراً. لكن
          هناك <strong>حداً آمناً</strong> فوقه تصبح الشحنة غير قانونية. أوروبا لديها أكثر
          المقاييس تشدداً في العالم، ويتم تحديثها باستمرار. للمواد غير المصرح بها لا يوجد «MRL صفر»،
          بل يُطبَّق <strong>الحد الافتراضي 0.01 mg/kg</strong> (المادة 18 من اللائحة 396/2005). كما أن
          MRL يخص <strong>المنتج النهائي</strong>: حد الثمرة الطازجة يختلف عن حد زيت الزيتون، لأن الزيت
          مصفوفة دهنية تحتاج طريقة تحليل مختلفة (استخلاص/تخفيف) وغالباً له حد خاص بالمبيد في الزيت
          (راجع لائحة 396/2005)، كما تتغير البقايا بمعاملات العصر.
        </p>

        <h2>ما هو PHI؟ — فترة ما قبل الحصاد</h2>
        <p>
          <strong>PHI (Pre-Harvest Interval)</strong> هو عدد الأيام الذي يجب أن يمر بين آخر رشة
          مبيد وبين الحصاد. هذه الفترة تسمح للمبيد بالتحلل (بفعل الضوء، الميكروبات، الحرارة)
          إلى مستويات أقل، لكنها لا تعني «مواد غير ضارة»: قد تبقى نواتج أيضية سامة. لذلك PHI
          <strong>شرط قانوني مستقل</strong> عن MRL، واحترامه لا يضمن وحده السلامة إذا كانت الجرعة أو
          المبيد غير مناسبين.
        </p>
        <p>
          في الهندسة الزراعية، PHI هو <strong>مفتاح العبور الجمركي</strong>. إذا حصدت مبكراً جداً،
          قد يكون مستوى المبيد أعلى من MRL وتُرفض الشحنة، وتكون مخالفاً لملصق المنتج حتى لو صادف أن
          التركيز تحت الحد. الانتظار الكافي شرط ضروري لكنه ليس كافياً وحده: يجب أيضاً عدم تجاوز الجرعة
          وعدم استخدام مبيد محظور واحترام شروط التسجيل.
        </p>

        <h2>رياضيات نصف العمر (Half-Life)</h2>
        <p>
          كل مبيد له <strong>نصف عمر (Half-Life)</strong> — الزمن اللازم ليتحلل نصف الكمية المتبقية.
          إذا كان نصف العمر 5 أيام، فهذا يعني:
        </p>
        <ul>
          <li>يوم 0 بعد الرش: 100% من المبيد موجود</li>
          <li>يوم 5: 50% تحلل — 50% متبقي</li>
          <li>يوم 10: 75% تحلل — 25% متبقي</li>
          <li>يوم 15: 87.5% تحلل — 12.5% متبقي</li>
        </ul>
        <p>
          المعادلة: <strong>الكمية المتبقية = الكمية الأولية × (0.5)^(أيام / نصف_العمر)</strong>.
          إذا كان MRL يسمح بـ 10 ppm فقط، والكمية الأولية 80 ppm، ونصف العمر 5 أيام، فإن 80 ÷ 2³ = 10 ppm
          عند 15 يوماً — أي أنك تصل إلى الحد تماماً لا تحته. ولأن التحليل له هامش عدم يقين (يُقبل عادة
          هامش قياس عند التنفيذ)، تعامل مع 15 يوماً كعتبة تقريبية وانتظر أكثر قليلاً.
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>سيناريو توضيحي:</strong> مزارع تونسي يرش مبيداً على فلفل بتركيز ابتدائي 100 ppm.
          نصف عمر المبيد 7 أيام، وMRL في أوروبا = 0.05 ppm. بعد 7 أيام من الرش يكون التركيز 50 ppm.
          يحتاج إلى 10 أنصاف عمر <strong>إضافية</strong> بعد اليوم السابع (50 ÷ 2¹⁰ ≈ 0.049 ppm)،
          أي نحو 70 يوماً إضافية = <strong>77 يوماً إجمالاً من الرش</strong>. إذا لم يحسب هذه المدة،
          ترفض شحنته وقد يخسر ثمن الحاوية + كلفة إعادة الشحن/التخلص منها.
        </div>

        {/* المحاكي */}
        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Shield className="text-teal-500" />
            المحاكي: الجمارك ومحطة التصدير التفاعلية
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            اختر المبيد، اضبط نصف العمر، وحدد موعد الحصاد — وشاهد ما يحدث في الميناء الأوروبي:
          </p>
          <ExportCustomsSim />
        </div>

        <h2>لماذا ترفض أوروبا الشحنات؟ — الأسباب الخمسة</h2>
        <ol>
          <li>
            <strong>تجاوز MRL:</strong> المبيد نفسه قانوني لكن تركيزه زائد. السبب قد يكون عدم احترام PHI،
            أو تجاوز الجرعة، أو خلط/تعديل مبيد المزارع، أو فروق المحصول/التحليل.
          </li>
          <li>
            <strong>مبيد غير مسموح به في أوروبا:</strong> بعض المبيدات مسموح بها في دول نامية
            لكنها محظورة/غير مسجلة في الاتحاد الأوروبي (مثل الكلوربيريفوس منذ 2020). لا يوجد «صفر MRL»
            بل <strong>حد افتراضي 0.01 mg/kg</strong> للمواد غير المصرح بها (لائحة 396/2005).
          </li>
          <li>
            <strong>مبيدان معاً (Cocktail Effect):</strong> حتى لو كل مبيد ضمن الحدود، وجود
            عدة مبيدات معاً قد يرفع الرقابة والإنذار. الاتحاد الأوروبي يقيّم المخاطر التراكمية للمبيدات
            ذات آلية العمل نفسها، لكن التطبيق عند الحدود ليس قاعدة رفض آلية بسيطة.
          </li>
          <li>
            <strong>وثائق غير مكتملة:</strong> سجل الرش، شهادة التحليل المخبري، شهادة المنشأ.
            نقص الوثائق يعرّض الشحنة للاحتجاز/الرفض، وتُسجَّل الإخطارات في نظام الإنذار السريع RASFF.
          </li>
          <li>
            <strong>تلوث متصالب (Cross-Contamination):</strong> مبيد انتقل من حقل مجاور أثناء
            الرش بالرياح. أنت تدفع ثمن خطأ جارك.
          </li>
        </ol>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> التصدير ليس مجرد زراعة جيدة — إنه إدارة دقيقة
          للوقت والجرعات والتوثيق. PHI ليس خياراً، إنه شرط للدخول إلى الأسواق العالمية.
          استثمر في مختبر تحليل بقايا المبيدات قبل أن تستثمر في التبريد والشحن.
        </div>
        <h2>مصادر وقراءات إضافية</h2>
        <ul className="text-sm text-slate-600 dark:text-slate-400">
          <li>EU Regulation (EC) No 396/2005 — لائحة المتبقيات والحد الافتراضي 0.01 mg/kg.</li>
          <li>EU Pesticides Database (الاتحاد الأوروبي) — حالة الموافقة والحدود المحدثة.</li>
          <li>RASFF (نظام الإنذار السريع للأغذية والأعلاف) — إخطارات الرفض عند الحدود.</li>
        </ul>
      </div>

      {/* Navigation Bottom */}
      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-05-ecosystems-export/chapter02">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: الزراعة التجديدية
          </Button>
        </Link>
        <Link to="/agri/book-05-ecosystems-export/chapter04">
          <Button className="flex items-center gap-2 bg-teal-700 hover:bg-teal-700">
            التالي: القيمة المضافة <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
