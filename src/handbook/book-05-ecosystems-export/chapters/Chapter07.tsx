import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, QrCode } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { BlockchainQrSim } from "../../../common/simulators/BlockchainQrSim";

export default function Chapter07() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo overflow-x-hidden">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-05-ecosystems-export" className="hover:text-teal-600 dark:hover:text-teal-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 7 من 8</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        🔗 تكنولوجيا البلوكشين في الغذاء (Blockchain Traceability)
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> المستهلك الأوروبي مستعد لدفع سعر أعلى إذا تأكد أن زيت الزيتون التونسي عضوي وتم شحنه بطريقة أخلاقية. كيف نمنحه ثقة قابلة للتدقيق — لا «ثقة مطلقة»؟
        </div>

        <h2>أزمة الثقة في سلسلة الغذاء</h2>
        <p>
          تخيل أنك تشتري زجاجة زيت زيتون مكتوب عليها "عضوي فاخر — معصور على البارد".
          هل تصدق؟ توجد أدوات فعلاً: شهادات عضوية، رقابة رسمية، تحاليل مختبرية، وتتبع سلسلة الإمداد. التحدي أن هذه الأدوات مجزّأة ومكلفة ويمكن تقليد ملصقها، لذلك نبحث عن طريقة تجعل السجل قابلاً للتدقيق.
        </p>
        <p>
          <strong>البلوكشين (Blockchain)</strong> يقدّم جزءاً من الحل: دفتر أستاذ رقمي لكل خطوة كـ "كتلة" (Block) مرتبطة تشفيرياً بالكتلة السابقة. أي تعديل للبيانات بعد التسجيل يغيّر هاش الكتلة ويكسر الرابط مع الكتلة التالية، فيُكتشف محلياً. لكنه <strong>لا يمنع إدخال بيانات كاذبة أصلاً</strong> (مشكلة الأوراكل/Oracle Problem): إذا كذب المزارع أو المستشعر فالسجل يحفظ الكذبة بدقة.
        </p>

        <h2>كيف يعمل تتبع البلوكشين الغذائي؟</h2>
        <ol>
          <li>
            <strong>المزرعة:</strong> المزارع يمسح QR Code عند الحصاد. التاريخ، الموقع (GPS)، نوع السماد المستخدم تُسجل وتُوقَّع رقمياً. لا يمكن تعديلها لاحقاً دون كسر السجل، لكن صحة ما سُجّل تعتمد على الموقّع والمستشعر والجهة المتحققة.
          </li>
          <li>
            <strong>المعصرة:</strong> عند وصول الزيتون، تُسجل درجة حرارة العصر، التاريخ، 
            والكمية. البلوكشين يتحقق من أن الختم الرقمي للمزرعة يتطابق.
          </li>
          <li>
            <strong>المختبر:</strong> تحليل كيميائي لمؤشرات الجودة (مثل الحموضة الحرة ≤ 0.8% للبكر الممتاز). النتيجة تُرفع ككتلة جديدة موقّعة من مختبر معتمد — مرتبطة بكتلة المعصرة.
          </li>
          <li>
            <strong>الميناء:</strong> الحاوية تُختَم بختم رقمي. سلسلة التبريد تُسجل كل 5 دقائق.
          </li>
          <li>
            <strong>المتجر:</strong> المستهلك يمسح QR Code على الزجاجة. يرى كل الرحلة 
            — من الشجرة في تونس إلى الرف في برلين. شفافية كاملة.
          </li>
        </ol>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>ماذا لو حاول أحد تزوير البيانات؟</strong> تخيل أن تاجراً غير أمين حاول تغيير تاريخ الحصاد من "أغسطس" إلى "أكتوبر" في نسخته المحلية. هاش الكتلة يتغير ولا يطابق السجل الأصلي/الكتلة التالية فينكشف التعديل. لكن «كسر السلسلة» يعني أن السجل لم يعد صالحاً ويحتاج متحققاً/جهة رقابية تقارنه بنسخة موثوقة — وليس رفض شحنة تلقائياً في الميناء.
        </div>

        <h2>سعر الـ Premium — لماذا يدفع الأوروبي أكثر؟</h2>
        <ul>
          <li>
            <strong>الثقة ترفع السعر (مثال توضيحي):</strong> المستهلك الأوروبي قد يدفع 28.50$ للتر زيت زيتون موثّق السجل، بينما الزيت التقليدي بسعر 12$. فرق <strong>+137.5%</strong> (وليس +138% عند 28$).
          </li>
          <li>
            <strong>الأخلاق والاستدامة:</strong> جيل الشباب في أوروبا يريد معرفة أن المنتج لم يُنتَج بعمالة أطفال أو بتدمير غابات. البلوكشين يسجل الإقرارات والشهادات ويجعلها قابلة للتدقيق، لكنه لا «يثبت» ذلك وحده؛ الإثبات يحتاج جهة تصديق مستقلة، وتفتيشاً/تحققاً ميدانياً، وبيانات منشأ (مثل إحداثيات GPS في EUDR).
          </li>
          <li>
            <strong>اللوائح الأوروبية:</strong> جواز المنتج الرقمي (DPP) جاء من لائحة ESPR، وفئاته الأولى بطاريات ومنسوجات وحديد وصلب وإلكترونيات — والأغذية ليست ضمن الدفعة الأولى. الأقرب للأغذية: لائحة إزالة الغابات EUDR (إحداثيات GPS وعناية واجبة)، وتتبع اللائحة 178/2002، وقواعد FSMA 204 في أمريكا. البلوكشين أداة مساندة ضمن نظام تحقق، وليس الحل الوحيد الجاهز.
          </li>
        </ul>

        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <QrCode className="text-indigo-500" />
            المحاكي: تتبع البلوكشين و QR Code
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            جرب رحلة زيت الزيتون من المزرعة إلى المتجر — واكتشف كيف تنكشف محاولات التزوير:
          </p>
          <BlockchainQrSim />
        </div>

        <h2>تقنيات التشفير المستخدمة</h2>
        <ul>
          <li>
            <strong>Hashing (SHA-256):</strong> كل كتلة تحتوي على "بصمة" رياضية (Hash) 
            للكتلة السابقة. تغيير أي حرف في البيانات القديمة يغير الـ Hash بالكامل.
          </li>
          <li>
            <strong>التوقيع الرقمي (Digital Signature):</strong> كل مشارك (مزرعة، معصرة، ميناء) 
            لديه مفتاح خاص يوقع به بياناته. التوقيع يثبت هوية المسجل.
          </li>
          <li>
            <strong>IoT + Oracle:</strong> مستشعرات درجة الحرارة والرطوبة في حاوية الشحن يمكنها تسجيل البيانات تلقائياً، لكن «بدون تدخل بشري» لا يعني «بدون تزوير»: المستشعر نفسه قد يُعطَّل أو تُزوَّر بياناته، ولذلك نحتاج مستشعرات موثوقة/موقّعة وسلسلة ثقة عند نقطة الإدخال، ومعايير مثل GS1 EPCIS.
          </li>
        </ul>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> البلوكشين <strong>أداة تدقيق</strong> لسلسلة الغذاء: تضمن أن السجل لم يُعدَّل بعد التسجيل، لكنها لا تغني عن شهادات مستقلة وتحقق ميداني وتنظيمات مثل EUDR. المزارع التونسي الذي يوثق منتجه ضمن نظام تحقق متكامل يفتح له أبواب أسواق الـ Premium في أوروبا وآسيا. الثمن: التزام بالجودة والشفافية وتكاليف بنية تحتية. العائد المحتمل: سعر أعلى وثقة أكبر، وليس «سعراً مضاعفاً» مضموناً.
        </div>
        <h2>مصادر وقراءات إضافية</h2>
        <ul className="text-sm text-slate-600 dark:text-slate-400">
          <li>EU Regulation (EU) 2023/1115 (EUDR) — إزالة الغابات وإحداثيات المنشأ والعناية الواجبة.</li>
          <li>EU Regulation No 178/2002 — تتبع الأغذية؛ وقاعدة FSMA 204 في الولايات المتحدة.</li>
          <li>GS1 EPCIS — معيار تبادل أحداث سلسلة الإمداد؛ ولائحة ESPR الخاصة بجواز المنتج الرقمي.</li>
        </ul>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-05-ecosystems-export/chapter06">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: زراعة الكربون
          </Button>
        </Link>
        <Link to="/agri/book-05-ecosystems-export/chapter08">
          <Button className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700">
            التالي: الزراعة الملحية <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
