import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Bot } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { SwarmWeederSim } from "../../../common/simulators/SwarmWeederSim";

export default function Chapter06() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo overflow-x-hidden">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-04-hardware-ai" className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 6 من 8</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        🤖 روبوتات السرب وإبادة الأعشاب (Swarm Robotics & Laser Weeding)
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> الجرار الثقيل يضغط التربة ويدمر بنيتها. المبيدات تسمم 
          الغذاء والمياه الجوفية. كيف نزيل الأعشاب الضارة دون ضرر للتربة أو البيئة؟
        </div>

        <h2>من الجرار العملاق إلى سرب السلاحف</h2>
        <p>
          شاهدت فيلم "Transformer" حيث تحولت سيارة إلى روبوت عملاق؟ تخيل العكس: 
          بدلاً من آلة زراعية عملاقة تزن 10 أطنان وتدمر التربة، لدينا <strong>سرب من الروبوتات الصغيرة</strong>
          (بحجم السلحفاة) تتجول في الحقل كالنمل.
        </p>
        <p>
          كل روبوت يعمل بالطاقة الشمسية، مزود بكاميرا ذكية (Computer Vision) ونظام تحديد موقع (RTK GPS).
          يتجول الروبوت في الحقل، يصور كل نبات، ويسأل نفسه: <strong>"هل هذا محصول أم عشبة ضارة؟"</strong>
        </p>

        <h2>الفرق بين المحصول والعشبة</h2>
        <p>
          هنا يأتي دور الذكاء الاصطناعي. الروبوت مدرب على آلاف الصور ليعرف الفرق، لكن القاعدة المبسطة
          «قمح رفيع وعشبة عريضة» لا تكفي: كثير من أخطر أعشاب القمح نجيلية الأوراق وتشبه القمح في المراحل المبكرة
          وتنبت داخل الصفوف أيضاً (الزوان، الشوفان البري، الرايغراس). التمييز يحتاج خصائص نوعية
          (غمد الورقة، الأذينات، لسان الورقة، نمط النمو) ونماذج مدربة على مراحل نمو محددة، مع تحقق بشري
          أو عتبات ثقة عالية.
        </p>
        <p>
          إذا كانت ثقة الذكاء الاصطناعي عالية (مثلاً 95%) أن هذا نبات ضار، يطلق الروبوت 
          <strong>شعاع ليزر</strong> دقيق يستهدف نقطة النمو — دون مبيد، 
          ودون ضغط كبير على التربة (مع أثر منخفض جداً وليس صفراً مطلقاً).
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>مشكلة الثقة (Confidence Threshold):</strong> عتبة الثقة مقايضة بين الحساسية والخصوصية:
          خفض العتبة يزيد اكتشاف الأعشاب لكنه يرفع خطر حرق المحصول (False Positive)، ورفعها يقلل الضرر
          لكنه يترك بعض الأعشاب (False Negative). في الليزر، خطأ حرق المحصول مكلف جداً، لذا تُشتق العتبة
          من مصفوفة تكلفة (ثمن ترك عشبة مقابل ثمن حرق نبتة محصول) وغالباً تحتاج دقة/ثقة عالية
          جداً (95-99%+) أو تحققاً بمرحلتين مع منطقة أمان. لا توجد «نسبة ذهبية» ثابتة.
        </div>

        <h2>كيف يعمل الليزر الزراعي؟</h2>
        <p>
          لا تقلق — هذا ليس ليزر Star Wars! إنه ليزر مسحوب/مركز: ديود 5-30 واط يكفي لتجارب صغيرة،
          أما المنصات التجارية فغالباً تستخدم ليزر CO₂ بقدرة عشرات إلى مئات الواط (كثير منها يُصنَّف
          Class 4 وفق IEC 60825-1). ومع ذلك يلزم نظارات مناسبة للطول الموجي وحجب وتوقف آمن وتدريب:
        </p>
        <ol>
          <li>
            <strong>الكاميرا (Camera):</strong> تلتقط صورة للنبات المستهدف.
          </li>
          <li>
            <strong>AI Vision:</strong> يحلل الصورة ويحدد <strong>نقطة النمو (Meristem)</strong> 
            للعشبة — وهي المنطقة التي إن دمرتها تموت كثير من الأعشاب الحولية الحساسة؛
            الأعشاب المعمرة قد تنبت مجدداً من الريزومات/الجذور.
          </li>
          <li>
            <strong>Laser Emitter:</strong> يوجه شعاع ليزر (5-30 واط) إلى نقطة النمو 
            لمدة 0.1-0.5 ثانية. الحرارة تحلل البروتينات في الخلية وتميتها.
          </li>
          <li>
            <strong>التقييم:</strong> الكاميرا تلتقط صورة ثانية للتأكد من التحميص/الذبول (الموت النهائي قد يحتاج أياماً).
          </li>
        </ol>
        <p>
          زمن الاستهداف والحركة والليزر معاً يتجاوز غالباً ثانية للنبات الواحد حسب التصميم والتباعد.
          الروبوت ينتقل للنبات التالي. <strong>لا مبيدات، وضغط منخفض على التربة وآثار تشغيل/تصنيع منخفضة
          (ليست صفراً مطلقاً).</strong>
        </p>

        <h2>مميزات سرب الروبوتات</h2>
        <ul>
          <li><strong>خفيفة الوزن:</strong> كل روبوت يزن 3-5 كغ — ضغط منخفض على التربة (لكن ليس معدوماً).</li>
          <li><strong>طاقة شمسية:</strong> لوح صغير على ظهر الروبوت يعطي ذروة ~10-20 واط فقط وصفراً ليلاً؛
            الليزر (5-30 واط) والحاسوب والكاميرا والمحركات تحتاج نحو 20-60 واط مستمرة. لذلك التصور العملي
            هو عمل نهاري مع شحن/تبديل بطارية في محطة، وليس 24/7.</li>
          <li><strong>قابلة للتوسع:</strong> أرض كبيرة؟ أضف روبوتات أكثر. السرب يتعاون ويتواصل.</li>
          <li><strong>ساعات العمل:</strong> معظم النماذج الحالية تعمل نهاراً (أو على منصات أكبر ببطاريات)؛
            التشغيل الليلي المستمر يحتاج بطارية كبيرة أو تبديل بطاريات.</li>
          <li><strong>صيانة موزعة:</strong> عطل روبوت واحد لا يوقف العملية — باقي السرب يستمر؛
            لكن الصيانة الموزعة وقطع الغيار لها تكلفة.</li>
        </ul>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <strong>ملاحظة:</strong> هذا الوصف تصور بحثي/هندسي للأنظمة الصغيرة، أما الأجهزة التجارية للليزر
          فتكون غالباً منصات مسحوبة/أكبر بكثير. ميزانية طاقة الروبوت الصغير تقديرية: ~20-60 واط
          × ساعات العمل = 0.2-0.7 كيلوواط-ساعة/يوم لكل روبوت.
        </p>

        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Bot className="text-cyan-500" />
            المحاكي: سرب روبوتات إزالة الأعشاب
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            تحكم في دقة AI وشاهد كيف يتعامل السرب مع الأعشاب — وهل سيحرق محصولك بالخطأ؟
          </p>
          <SwarmWeederSim />
        </div>

        <h2>مقارنة مع الطرق التقليدية</h2>
        <table className="w-full border-collapse my-6">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-2 border text-right">العامل</th>
              <th className="p-2 border text-right">مبيدات كيميائية</th>
              <th className="p-2 border text-right">عزيق ميكانيكي</th>
              <th className="p-2 border text-right">ليزر ذكي</th>
            </tr>
          </thead>
          <tbody>
            <tr><td className="p-2 border">تكلفة تقديرية لكل هكتار*</td><td className="p-2 border">$50-150</td><td className="p-2 border">$30-80</td><td className="p-2 border">$20-60 (خدمة/حالة)</td></tr>
            <tr><td className="p-2 border">ضرر للتربة</td><td className="p-2 border">منخفض (أثر كيميائي)</td><td className="p-2 border">كبير</td><td className="p-2 border">منخفض جداً أثناء التشغيل (ليس صفراً في دورة الحياة)</td></tr>
            <tr><td className="p-2 border">تلوث بيئي</td><td className="p-2 border">مرتفع (وقد يكون انتقائياً/موضعياً)</td><td className="p-2 border">منخفض</td><td className="p-2 border">منخفض جداً أثناء التشغيل (تصنيع الألواح/البطاريات له أثر)</td></tr>
            <tr><td className="p-2 border">دقة</td><td className="p-2 border">رش عام أو انتقائي/موضعي</td><td className="p-2 border">متوسطة</td><td className="p-2 border">تُقاس ميدانياً: نسبة إزالة الأعشاب مقابل نسبة حرق المحصول (Precision/Recall) على مجموعة تحقق مستقلة، وتُقارن بتكلفة الخطأ</td></tr>
          </tbody>
        </table>
        <p className="text-xs text-slate-500 dark:text-slate-400 -mt-4 mb-4">
          * أرقام الجدول إرشادية تقديرية حسب المساحة والمحصول وشدة الإصابة ونموذج الخدمة/الشراء، وليست ثوابت موثقة.
        </p>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> الروبوتات الصغيرة العاملة بالسرب هي مستقبل مكافحة الأعشاب.
          ليس لأنها "تقنية عصرية"، بل لأنها تحل مشكلتين في وقت واحد: 
          <strong>تدمير التربة بالجرارات الثقيلة + تسميم البيئة بالمبيدات</strong>.
          المفتاح هو دقة الذكاء الاصطناعي — كلما زادت دقة التعرف، قلّت الأخطاء 
          وزاد توفير المال والموارد.
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-04-hardware-ai/chapter05">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: المزارع العمودية المغلقة
          </Button>
        </Link>
        <Link to="/agri/book-04-hardware-ai/chapter07">
          <Button className="flex items-center gap-2 bg-purple-700 hover:bg-purple-700">
            التالي: تقنية المعدلات المتغيرة <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
