import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Gauge } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { TensiometerSim } from "../../../common/simulators/TensiometerSim";

export default function Chapter07() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-03-systems-engineering" className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 7 من 12</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        📡 المستشعرات الذكية: قراءة التربة قبل أن تطلب الماء
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> الفلاح يروي بالعين — إذا رأى التربة جافة من السطح، روى. المشكلة: التربة قد تبدو رطبة من فوق بينما هي أشد جفافاً في منطقة الجذور (والعكس). العين وحدها غير كافية؛
          التينسيومتر يقيس جهد الماء في التربة بدقة في نطاقه المحدد، لكنه يحتاج صيانة وقراءة صحيحة ولا يقيس كل شيء.
        </div>

        <h2>ما هو Tensiometer؟</h2>
        <p>
          Tensiometer (جهاز قياس الشد) هو أنبوب بلاستيكي طويل يُدفن في التربة. طرفه السفلي مسامي (مثل فتيلة)، وطرفه العلوي مغلق بمقياس ضغط (Vacuum Gauge).
        </p>
        <p>
          المبدأ: عندما تجف التربة، تسحب الماء من داخل الأنبوب عبر الطرف المسامي، مما يحدث فراغاً (ضغطاً سالباً) في الأنبوب. يقرأ المقياس هذا الضغط السالب بـ <strong>cBar أو kPa</strong>.
        </p>

        <h2>قراءة المقياس كمهندس:</h2>
        <ul>
          <li><strong>0 - 10 cBar:</strong> تربة مشبعة/غدق. لا حاجة للري، بل انتظر حتى يجف قليلاً (قد يكون الصرف ضعيفاً).</li>
          <li><strong>10 - 30 cBar:</strong> قريب من السعة الحقلية لمعظم المحاصيل في كثير من الترب (السعة الحقلية تختلف بالنسيج، عادة نحو 10-33 kPa). الرطوبة ميسّرة.</li>
          <li><strong>30 - 60 cBar:</strong> بداية الإجهاد المائي — معظم المحاصيل تبدأ تتأثر بالنقص. ابدأ الري في التربة الرملية أو المحاصيل الحساسة.</li>
          <li><strong>60 - 80 cBar:</strong> إجهاد مائي واضح — الجذور تبذل جهداً كبيراً. اروِ الآن؛ لا تنتظر الذبول.</li>
          <li><strong>{'>'} 80 cBar:</strong> يتجاوز عملياً نطاق قياس التينسيومتر العادي (يتجوف الجهاز غالباً فوق ~80-100 kPa). هذا إجهاد شديد جداً،
            وليس نقطة الذبول الدائم؛ نقطة الذبول الدائم تقارب <strong>1500 kPa (15 bar)</strong> وهناك تصبح الماء غير متاح تقريباً.</li>
        </ul>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>استثمار ذكي:</strong> Tensiometer واحد يكلف 30-50 دولاراً. ضع أجهزة في <strong>مواقع تمثيلية</strong> لكل منطقة ري ونوع تربة،
          وغالباً على <strong>عمقين</strong> (منطقة الجذور وأسفلها) لمراقبة الجبهة المائية. العدد يعتمد على تجانس التربة وتقسيمات الري، وليس قاعدة «واحد لكل 5 هكتارات».
          يحتاج الجهاز تعبئة وإزالة هواء وصيانة دورية، ولا يقيس ملوحة التربة — فهو يقيس الجهد الماتريكسي للماء فقط.
        </div>

        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Gauge className="text-stone-600" />
            المحاكي: Tensiometer ولعبة الشد
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            حرك رطوبة التربة وشاهد كيف يتغير الشد على المقياس وفي لعبة "شد الحبل" بين التربة والجذر:
          </p>
          <TensiometerSim />
        </div>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> المشي في الحقل و"تقدير" رطوبة التربة بالعين لعبة مقامرة. استخدم Tensiometer (مع صيانته وقراءته في نطاقه)
          لتعرف متى تروي بدقة في منطقة الجذور. تذكّر أنه يقيس الشد الماتريكسي فقط ولا يصلح لقياس نقطة الذبول الدائم (~1500 kPa).
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-03-systems-engineering/chapter06">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: التسميد الورقي
          </Button>
        </Link>
        <Link to="/agri/book-03-systems-engineering/chapter08">
          <Button className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700">
            التالي: رادار الآفات <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
