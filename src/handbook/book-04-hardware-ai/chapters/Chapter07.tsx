import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Map } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { VrtSprayerSim } from "../../../common/simulators/VrtSprayerSim";

export default function Chapter07() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo overflow-x-hidden">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-04-hardware-ai" className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 7 من 8</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        📊 تقنية المعدلات المتغيرة (Variable Rate Technology — VRT)
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> في البقع المحدودة بالتغذية، تحتاج الشجرة القوية جرعة أقل
          والضعيفة جرعة أعلى؛ الفلاح العادي يعامل الجميع بالتساوي فيضيع جزء من السماد هدراً.
          لكن الضعف قد يكون بسبب الماء أو الملوحة أو الآفات أو الانضغاط لا نقص العناصر،
          لذلك التشخيص أولاً ثم الوصفة المتغيرة.
        </div>

        <h2>مبدأ المعدلات المتغيرة — لا للرش الأعمى</h2>
        <p>
          تخيل أنك طبيب في مستشفى. مريضان يدخلان: أحدهما رياضي قوي والآخر مريض بالأنيميا.
          هل تعطيهما نفس الجرعة من الدواء؟ بالتأكيد لا! المريض الضعيف يحتاج جرعة أكبر.
        </p>
        <p>
          في الزراعة، الأمر مشابه لكن بشرط: في أي حقل توجد <strong>بقع قوية</strong> (تربة خصبة، نمو ممتاز)
          و<strong>بقع ضعيفة</strong> (تربة فقيرة، نمو متوقف). الرش التقليدي يعطي 100% 
          من السماد لكل بقعة — القوية تأخذ ما لا تحتاج (يذهب هدراً أو قد يسبب فرط تسميد)،
          والضعيفة تبقى دون حاجتها إن كان سبب ضعفها تغذوياً.
        </p>
        <p>
          <strong>تقنية VRT</strong> تعالج ذلك بعد التشخيص: الجرار مزود بكمبيوتر متصل بخريطة وصفة
          مشتقة من NDVI + عينات تربة/أوراق + سجل إنتاجية. فوق بقعة قوية تُخفَّض الجرعة (مثلاً إلى 30%)،
          وفوق البقعة الضعيفة تُرفع (حتى 100%) ضمن حدود محسوبة. لكن NDVI لا يقيس النيتروجين مباشرة:
          يتشبّع عند كثافة أوراق عالية ويتأثر بالتربة الخلفية والتظليل وعمر الشجرة؛ لذلك تُستخدم
          مؤشرات مثل NDRE/SAVI مع معايرة ميدانية، وتُبقى الفروق ضمن مجال معقول. (مثال توضيحي:
          النسب 30% و70% و100% تقديرية.)
        </p>

        <h2>المكونات الأساسية لنظام VRT</h2>
        <ul>
          <li>
            <strong>خريطة الوصفة (Prescription Map):</strong> خريطة رقمية ملونة للحقل 
            (أخضر = قوي، أحمر = ضعيف). تنتج من صور الدرون (NDVI) أو مستشعرات التربة.
          </li>
          <li>
            <strong>نظام تحديد المواقع (RTK GPS):</strong> دقة سنتيمترية (±2 سم) ليعرف الجرار 
            موقعه بالضبط في الحقل — أي شجرة أو بقعة يمر عليها.
          </li>
          <li>
            <strong>كمبيوتر الجرار (Rate Controller):</strong> يقرأ خريطة الوصفة + موقع GPS، 
            ويصدر أمراً للرشاش: "افتح 100%" أو "اخفض إلى 30%".
          </li>
          <li>
            <strong>صمامات التناسب (Proportional Valves):</strong> صمامات كهربائية تغير 
            معدل التدفق (L/min) بسرعة فائقة حسب أمر الكمبيوتر.
          </li>
        </ul>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>مثال توضيحي (افتراضات توضيحية):</strong> حقل زيتون مساحته 10 هكتارات (1000 شجرة).
          الرش التقليدي: 1000 شجرة × 10 لتر محلول سماد/شجرة = 10,000 لتر (هنا «اللتر» حجم محلول الرش لا كمية العنصر الغذائي)
          بتكلفة افتراضية $5,000. VRT: الأقوياء 30% (300 شجرة × 3 لتر = 900 لتر)،
          الضعفاء 100% (200 شجرة × 10 لتر = 2,000 لتر)، المتوسطون 70% (500 شجرة × 7 لتر = 3,500 لتر).
          المجموع = 6,400 لتر ($3,200). <strong>التوفير: $1,800 (36%)</strong> — ومثال كهذا يحتاج
          معايرة حسب التحليل الفعلي والجرعة الموصى بها بالكغ N/هكتار.
        </div>

        <h2>أنواع VRT حسب المادة</h2>
        <ul>
          <li>
            <strong>VRT للتسميد (Fertilizer):</strong> الأكثر شيوعاً. يغير كمية السماد 
            (خاصة النيتروجين N) حسب احتياج كل منطقة. يوفر عادة 5-20% من السماد، وقد يصل إلى ~30% في إدارة ومعايرة دقيقة.
          </li>
          <li>
            <strong>VRT للري (Irrigation):</strong> ري متغير حسب نوع التربة. التربة الرملية
            (سعة حقلية أقل وصرف سريع) تحتاج تكراراً أكثر وكميات أصغر، مع خطر فقد بالرشح أعلى.
          </li>
          <li>
            <strong>VRT للمبيدات (Pesticide):</strong> رش المبيد فقط في البقع المصابة بالآفات 
            بدلاً من رش الحقل كله. يوفر مبيدات ويحمي الحشرات النافعة.
          </li>
          <li>
            <strong>VRT للبذار (Seeding):</strong> زرع بذور أكثر في الأراضي الخصبة 
            وبذور أقل في الأراضي الفقيرة لتحقيق كثافة نباتية مثالية.
          </li>
        </ul>

        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Map className="text-lime-500" />
            المحاكي: تقنية VRT للرش الذكي
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            قارن بين الرش التقليدي الأعمى والرش الذكي VRT — وانظر كيف يوفر آلاف الدولارات:
          </p>
          <VrtSprayerSim />
        </div>

        <h2>عوائق التبني</h2>
        <ul>
          <li>
            <strong>التكلفة الأولية:</strong> نظام VRT كامل للجرار يكلف عادةً $10,000-$30,000. 
            لكن مدة الاسترداد تعتمد على حجم المزرعة والمساحة والأسعار وعدد التطبيقات (قد تكون 1-3 مواسم في ظروف مواتية).
          </li>
          <li>
            <strong>الخبرة الفنية:</strong> يحتاج المزارع لقراءة خرائط NDVI واستخدام برامج 
            إدارة الحقل. التدريب ضروري.
          </li>
          <li>
            <strong>دقة الخريطة:</strong> إذا كانت خريطة الوصفة قديمة أو غير دقيقة،
            قد يرشّ الجرار الأماكن الخاطئة. تحديث الخريطة ضروري قبل كل عملية تسميد/رش خلال الموسم
            (لأن NDVI يتغير مع النمو والتسميد)، لا مرة واحدة موسمياً.
          </li>
        </ul>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> VRT ليست مجرد "توفير سماد" — هي 
          <strong>هندسة دقيقة لتوزيع الموارد</strong>. كل شجرة تحصل على جرعة أقرب إلى حاجتها
          ضمن حدود الخريطة والمعايرة، فيتحسن تجانس المحصول، ويقل التلوث الناتج عن فائض الأسمدة،
          ويرتفع هامش الربح. الجرار الذكي يرى، يفكر، ثم يقرر — والنتيجة: حقل أكثر تجانساً وأرباح أعلى.
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-04-hardware-ai/chapter06">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: روبوتات السرب
          </Button>
        </Link>
        <Link to="/agri/book-04-hardware-ai/chapter08">
          <Button className="flex items-center gap-2 bg-purple-700 hover:bg-purple-700">
            التالي: المستشعرات الصوتية للآفات <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
