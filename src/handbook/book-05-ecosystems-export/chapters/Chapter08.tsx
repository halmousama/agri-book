import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Droplets, BadgeCheck } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { BiosalineSim } from "../../../common/simulators/BiosalineSim";

export default function Chapter08() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo overflow-x-hidden">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-05-ecosystems-export" className="hover:text-teal-600 dark:hover:text-teal-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 8 من 8</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        🌾 الزراعة الملحية وتخضير الصحراء (Biosaline Agriculture)
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> ماء البئر مالح، التربة سبخة، الصيف حارق. 
          يقولون أن الزراعة هنا مستحيلة. لكن ماذا لو كانت الطبيعة لديها نباتات تعشق الملح؟
        </div>

        <h2>الملح — العدو الصامت للزراعة</h2>
        <p>
          تملح التربة (Salinization) هو واحد من أكبر التحديات الزراعية في العالم العربي. 
          أسباب رئيسية: الري بمياه مالحة، سوء الصرف (ارتفاع منسوب الماء المالح)، 
          والتبخر الشديد الذي يترك الأملاح على سطح التربة.
        </p>
        <p>
          كلما زادت ملوحة التربة، زاد <strong>الضغط الأسموزي</strong> (Osmotic Pressure). 
          عندما يكون الضغط الأسموزي للتربة أعلى من ضغط جذور النبات، 
          <strong>الماء يخرج من الجذور إلى التربة</strong> بدلاً من أن يدخل — ظاهرة تسمى 
          <strong>البلزمة (Plasmolysis)</strong>. النتيجة: النبات يذبل ويموت، 
          حتى لو كانت التربة مبتلة!
        </p>

        <h2>النباتات المحبة للملح (Halophytes)</h2>
        <p>
          الطبيعة لديها حل مدهش: بعض النباتات تطورت لتعيش في التربة المالحة. هذه 
          <strong>النباتات الملحية (Halophytes)</strong> تملك آليات خاصة:
        </p>
        <ul>
          <li>
            <strong>Salicornia (الساليكورنيا):</strong> نبات عصاري (Succulent) يمتص الملح 
            ويخزنه في فجوات (Vacuoles) في أوراقه. طعمه مالح — يستخدم كبديل للملح في الطهي 
            وكعلف للمواشي. يزرع بمياه البحر مباشرة!
          </li>
          <li>
            <strong>Quinoa (الكينوا):</strong> حبة من جبال الأنديز، عتبة تحملها للملوحة نحو ECe ≈ 8 dS/m (FAO-29)
            وتنخفض غلتها تدريجياً فوقها. للمقارنة: الطماطم عتبتها ~2.5 dS/m وتخسر نحو 10% من الغلة لكل dS/m
            إضافي (عند EC 5 تخسر ~25% ولا تموت). الكينوا تخزن الملح في أوراقها القديمة ثم تسقطها.
          </li>
          <li>
            <strong>Atriplex (الرِّغل/القطف):</strong> شجيرة ملحية — تمتص الملح وتفرزه عبر غدد ملحية
            على سطح الأوراق (بلورات ملح بيضاء على الأوراق). تحقّق من الاسم المحلي الدقيق لكل نوع.
          </li>
        </ul>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>مقارنة التحمل (عتبة الغلة ECe):</strong> الطماطم ~2.5 dS/m وخسارة ~10% لكل dS/m إضافي
          (نصف الغلة ~7.5 وغير مجدية فوق ~10–12). الكينوا عتبتها ~8 dS/m وتتحمل ملوحة أعلى مع انخفاض الغلة.
          الساليكورنيا من أشد النباتات تحملاً (تتحمل ~40 وما فوق؛ وماء البحر ≈50–55 dS/m وليس 70).
        </div>

        <h2>تقنية الري بالغسيل (Leaching Fraction)</h2>
        <p>
          حتى النباتات المقاومة للملح لن تنجو إذا <strong>تراكم الملح</strong> في منطقة الجذور 
          بمرور الزمن. هنا يأتي دور <strong>معامل الغسيل (Leaching Fraction)</strong>:
        </p>
        <ul>
                    <li>
            <strong>المبدأ:</strong> معامل الغسيل LF هو نسبة الماء الزائد التي تتسرب أسفل
            منطقة الجذور لطرد الأملاح. لا يُفرض رقماً ثابتاً بل يُحسب من ملوحة ماء الري (ECw) وملوحة
            منطقة الجذور المستهدفة (ECe) وفق FAO-29:
            <strong>LF = ECw ÷ (5×ECe − ECw)</strong>.
          </li>
          <li>
            <strong>أمثلة (ECw وECe بوحدة dS/m):</strong> طماطم بعتبة ECe=2.5 وماء ECw=5 تحتاج
            LF = 5 ÷ (12.5 − 5) ≈ <strong>67%</strong> (وليس 10–20%)؛ وبماء جيد ECw=1 تحتاج LF ≈ 9%.
            الكينوا (ECe=8) مع ECw=5 تحتاج نحو 14%. إذن قاعدة «10–20%» تنطبق فقط على مياه
            جيدة نسبياً (ECw ≤ 1–2) ومحاصيل حساسة/متوسطة.
          </li>
          <li>
            <strong>حدود مهمة:</strong> الغسيل لا يخفّض ملوحة منطقة الجذور إلى الصفر. وفق المعادلة أعلاه
            ECe = ECw(1 + 1/LF) ÷ 5، تبقى ECe ≥ نحو 0.4×ECw (عند LF = 100%)؛ وعند LF أقل من 25%
            تبقى ECe أعلى من ECw، أما عند LF أكبر من 25% فقد تنخفض ECe دون ECw (كما في مثال الطماطم:
            ECe = 2.5 مع ECw = 5 عند LF ≈ 67%). لذا زيادة LF فوق 25% ليست «هدراً» بالضرورة بل قد تكون
            شرطاً لملوحة معينة؛ لكنها تحتاج تصريفاً سليماً وإدارة ماء صرف مالح لتفادي ارتفاع المنسوب
            وتملّح التربة لاحقاً، ولا تُحلّ مشكلة الصرف بمجرد زيادة ماء الغسيل.
          </li>
        </ul>

        <h2>تخضير الصحراء — دروس من الإمارات</h2>
        <p>
          دولة الإمارات العربية المتحدة استثمرت في برامج بحثية واسعة حول الزراعة الملحية. 
                    في مدينة مصدر (Masdar City)، تجارب تجريبية تنتج Salicornia وQuinoa بمياه مالحة/بحرية.
          الأرقام التالية <strong>أرقام تجارب أولية تحتاج التحقق من تقاريرها</strong> ولا تُقرأ كقاعدة عامة:
        </p>
        <ul>
          <li>نحو 4 أطنان/هكتار من Salicornia — يجب تحديد هل الوزن طازج أم جاف (الفارق كبير).</li>
          <li>نحو 2 طن/هكتار من Quinoa — أعلى من الإنتاج العالمي المعتاد (1–2 طن/هكتار بمياه عذبة)
            ويحتاج إسناداً لأن الري بمياه بحرية مباشرة قد يخفض الإنتاج.</li>
          <li>ماء الصرف المالح يحتاج إدارة وتصريفاً سليماً؛ تحويله إلى منتجات تجارية (صابون/مستحضرات)
            قصة صغيرة النطاق وليست قاعدة.</li>
        </ul>
        <p>
          هذا هو مفهوم "تخضير الصحراء": الاعتماد على أنواع محلية متأقلمة حيث أمكن (مثل بعض أنواع
          Salicornia وAtriplex المحلية)، وأنواع مُدخَلة مُجرَّبة حيث لزم (الكينوا موطنها الأنديز)،
          مع إدارة ذكية للمياه والملوحة.
        </p>

        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Droplets className="text-orange-500" />
            المحاكي: الزراعة الملحية
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            اختر نباتاً متوسط التحمل (طماطم) أو متحملاً (كينوا/ساليكورنيا)، واضبط ملوحة ماء الري (ECw)
            وقرر تفعيل الغسيل — وراقب ملوحة منطقة الجذور (ECe) والغلة النسبية وفق منحنى FAO-29:
          </p>
          <BiosalineSim />
        </div>

        <h2>الجدوى الاقتصادية للزراعة الملحية</h2>
        <ul>
          <li>
            <strong>الأراضي الرخيصة:</strong> الأراضي السبخة (Salt-Affected) قد تكون أرخص من
            الأراضي الخصبة، لكن الفارق يختلف بحسب الدولة والتدهور والقرب من السوق والماء، ويجب حساب
            كلفة الاستصلاح/الصرف.
          </li>
          <li>
            <strong>الكينوا — غذاء عالي القيمة:</strong> سعرها غالباً أعلى من القمح؛ المقارنة تعتمد
            على السوق (قمح نحو 0.25–0.4$/كغ والكينوا بالجملة غالباً 2–4$/كغ أي نحو 5–10 أضعاف).
            الطلب العالمي متزايد (بروتين نباتي وخالٍ من الجلوتين).
          </li>
          <li>
            <strong>علف الماشية:</strong> Salicornia تنتج كتلة حيوية كعلف رخيص 
            للأغنام والإبل في المناطق الجافة.
          </li>
          <li>
            <strong>المنتجات الثانوية:</strong> تستخدم بعض الأملاح النباتية في مستحضرات تجميل
            وصناعة صابون في حالات صغيرة، لكن إدارة ماء الصرف المالح تبقى الأولوية البيئية.
          </li>
        </ul>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> التربة المالحة ليست "نهاية العالم" — هي 
          <strong>فرصة لمن يفهم</strong>. باستخدام نباتات Halophytes متأقلمة + إدارة 
          ذكية للملوحة (Leaching Fraction)، يمكن تحويل الصحاري المالحة إلى حقول منتجة. 
          ليس كل نبات يصلح لكل أرض — اختر النبات المناسب للملوحة المناسبة، 
          وأدر الملح بدلاً من محاربته.
        </div>
        <h2>مصادر وقراءات إضافية</h2>
        <ul className="text-sm text-slate-600 dark:text-slate-400">
          <li>FAO Irrigation and Drainage Paper 29 (Ayers &amp; Westcot) — تحمل المحاصيل ومعامل الغسيل.</li>
          <li>ICBA (International Center for Biosaline Agriculture) — تجارب الكينوا والساليكورنيا والزراعة الملحية.</li>
          <li>ECe مقابل ECw: عتبات المحاصيل تُذكر عادة لخلاصة التربة المشبعة (ECe) لا لماء الري.</li>
        </ul>
      </div>

      {/* End of Book 5 banner */}
      <div
        className="mt-16 bg-gradient-to-br from-teal-600 to-emerald-900 p-8 rounded-3xl text-white text-center shadow-2xl relative overflow-hidden"
        style={{ background: "linear-gradient(to bottom, #0d9488, #064e3b)" }}
      >
        <BadgeCheck className="mx-auto mb-4 w-16 h-16 text-yellow-300" />
        <h2 className="text-3xl font-bold mb-4 text-white">تهانينا! 🎉🏆</h2>
        <p className="text-teal-100 text-lg mb-8 max-w-xl mx-auto">
          لقد أتممت <strong>الدليل الشامل للمهندس الفلاحي</strong> بأكمله!
          5 أبواب و68 محاكياً تفاعلياً — من الخلية إلى الحصاد، ومن الكيمياء إلى 
          الاقتصاد، ومن الذكاء الاصطناعي إلى الزراعة الملحية. 
          أنت الآن مهندس فلاحي رقمي متكامل.
        </p>
        <p className="text-teal-200 mb-8">
          "إن الله يحب إذا عمل أحدكم عملاً أن يتقنه" — صلى الله عليه وسلم
        </p>

        <div className="flex flex-col md:flex-row justify-center gap-4">
          <Link to="/">
            <Button className="bg-white text-teal-800 hover:bg-teal-50 border-0 w-full md:w-auto">
              العودة للدليل الشامل
            </Button>
          </Link>
          <Link to="/agri/book-04-hardware-ai">
            <Button className="bg-purple-700 hover:bg-purple-700 text-white border-0 w-full md:w-auto">
              مراجعة الباب الرابع: هندسة الآلات والذكاء الاصطناعي
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-05-ecosystems-export/chapter07">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: تكنولوجيا البلوكشين
          </Button>
        </Link>
        <Link to="/">
          <Button className="flex items-center gap-2 bg-teal-700 hover:bg-teal-700">
            العودة للدليل الشامل <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
