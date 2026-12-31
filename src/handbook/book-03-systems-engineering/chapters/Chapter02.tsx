import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Wind } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { VPDSimulator } from "../../../common/simulators/VPDSimulator";

export default function Chapter02() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      {/* Navigation Top */}
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-03-systems-engineering" className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 2 من 12</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        💧 عجز الضغط البخاري (VPD): مقياس العطش الحقيقي
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> لماذا تذبل نباتاتي في يوم حار ومشمس رغم أن التربة رطبة؟ لأن الجو "يشرب" من النبات أسرع مما تستطيع الجذور التعويض!
        </div>

        <h2>الرطوبة النسبية تخدعك</h2>
        <p>
          معظم المزارعين ينظرون إلى الرطوبة النسبية (RH%) لمعرفة مدى "جفاف" الجو. 
          لكن الرطوبة النسبية <strong>مقياس خادع</strong>. 70% رطوبة في يوم بارد (15°C) 
          تختلف تماماً عن 70% رطوبة في يوم حار (40°C).
        </p>
        <p>
          هنا يأتي دور <strong>عجز الضغط البخاري (Vapor Pressure Deficit — VPD)</strong>. 
          VPD يقيس "قدرة الجو على امتصاص الماء" من النبات. كلما ارتفع VPD، زادت سرعة تبخر الماء 
          من الأوراق (النتح). إذا زاد VPD عن قدرة الجذور على سحب الماء، تنهار النبتة.
        </p>

        <h2>ثلاث مناطق إرشادية حول النطاق الأمثل (للمحاصيل الورقية في الدفيئات)</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          النطاق الأمثل يختلف بالمحصول والمرحلة وشدة الضوء؛ ما يلي إرشادي لمعظم محاصيل الدفيئة الشائعة ولا ينطبق على كل الأنواع.
        </p>
        <ul>
          <li>
            <strong>VPD &lt; 0.4 kPa (منخفض جداً):</strong> الهواء قريب من التشبع. ينخفض النتح وحركة الكالسيوم وبعض العناصر
            مع الماء، ويبقى امتصاص الجذور قائماً بضغط الجذر. خطر الأمراض الفطرية مرتفع. يمكن التهوية إذا كان الهواء الخارجي أكثر جفافاً.
          </li>
          <li>
            <strong>VPD 0.8 — 1.2 kPa (نطاق مرجعي شائع):</strong> نتح متوازن وامتصاص جيد للعناصر. مناسب لمعظم الخضروات الورقية؛
            قد تتحمل الطماطم المثمرة قيماً أعلى قليلاً حسب الإضاءة والري.
          </li>
          <li>
            <strong>VPD &gt; 2.0 kPa (إجهاد جوي):</strong> الطلب على الماء مرتفع جداً. تضيق الثغور أو تغلق جزئياً وقد يغلق بعضها كلياً
            لحماية النبات، فينخفض التمثيل الضوئي والامتصاص بشدة لكنهما لا يتوقفان «تماماً» بالضرورة. حتى مع تربة رطبة قد يعاني النبات إجهاداً.
          </li>
        </ul>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>مثال واقعي:</strong> في تونس، يوم صيفي حار (38°C) برطوبة 30% — الـ VPD يصل إلى نحو 4.6 kPa. 
          هذا يعادل نحو 4 أضعاف النطاق المرجعي (0.8–1.2 kPa). في هذه الظروف، حتى الري المتكرر لا يلغي الإجهاد
          لأن المشكلة ليست في التربة وحدها، بل في الطلب الجوي المرتفع.
        </div>

        {/* المحاكي */}
        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Wind className="text-cyan-500" />
            المحاكي: غرفة التحكم في VPD
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            حرك درجة الحرارة والرطوبة لترى كيف يتغير VPD، ولاحظ متى تغلق الثغور:
          </p>
          <VPDSimulator />
        </div>

        <h2>كيف تتحكم في VPD في الدفيئة؟</h2>
        <p>كمهندس أنظمة، لديك 4 أدوات للتحكم في VPD:</p>
        <ol>
          <li><strong>التهوية (Ventilation):</strong> تفيد عندما يكون الهواء الخارجي أكثر جفافاً من الداخل؛ فتُدخل هواءً أقل رطوبة وترفع VPD. في المناخ الرطب قد يكون الخارج أرطب، فلا تخفض الرطوبة الداخلية بل ربما ترفعها، مع خفض الحرارة.</li>
          <li><strong>التغيم (Fogging):</strong> رش ضباب ناعم جداً يرفع الرطوبة ويخفض VPD بسرعة. قد ينقذ المحاصيل في ساعة الظهيرة الحارة.</li>
          <li><strong>التظليل (Shading):</strong> خفض الإشعاع الشمسي يخفض درجة حرارة الورقة، فيخفض VPD الورقة–الهواء (لا VPD الهواء المحسوب) ويقلل الإجهاد.</li>
          <li><strong>التدفئة (Heating):</strong> رفع الحرارة يخفض الرطوبة النسبية ويرفع VPD — مفيد في الشتاء الرطب، لكن احذر أن يصبح الهواء جافاً أكثر من اللازم.</li>
        </ol>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> لا ترش الماء بناءً على "شعورك" بالعطش. 
          استخدم حساسي حرارة ورطوبة ثم احسب VPD (أو استخدم حساساً/حاسباً يحسبه من القياسين). 
          حافظ على VPD في النطاق المناسب لمحصولك ومرحلته (غالباً نحو 0.8–1.2 kPa للخضروات الورقية) مع مراعاة الإضاءة والري.
        </div>
      </div>

      {/* Navigation Bottom */}
      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-03-systems-engineering/chapter01">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: ساعات البرودة
          </Button>
        </Link>
        <Link to="/agri/book-03-systems-engineering/chapter03">
          <Button className="flex items-center gap-2 bg-amber-700 hover:bg-amber-700">
            التالي: التنفس الضوئي <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
