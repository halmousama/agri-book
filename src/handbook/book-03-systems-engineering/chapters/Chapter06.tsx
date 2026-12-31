import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, SprayCan as Spray } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { FoliarStomata } from "../../../common/simulators/FoliarStomata";

export default function Chapter06() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-03-systems-engineering" className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 6 من 12</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        🍃 التسميد الورقي الإسعافي (Foliar Feeding): تجاوز التربة نهائياً
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> تربة مزرعتك قلوية (pH &gt; 7.5). أضفت حديداً للتربة — اختفى. أضعافاً — اختفى. الحل: لا تضع السماد في التربة أصلاً. ضعه على الورقة.
        </div>

        <h2>لماذا التسميد الورقي؟</h2>
        <p>
          التربة قد تحتوي على السماد، لكنه "محبوس" لأسباب كيميائية (pH مرتفع، تفاعلات، ارتباط مع كالسيوم). في هذه الحالة، حتى لو أضعفت الكمية، الجذر لا يستطيع امتصاصه.
        </p>
        <p>
          أوراق النبات ليست مجرد ألواح شمسية — إنها أيضاً سطح لامتصاص المحلول الغذائي. 
          سطح الورقة مغطى بطبقة <strong>الكيوتيكل</strong> (شمعية) ومسامات مائية دقيقة، وعلى السطح السفلي عادة توجد
          <strong>الثغور (Stomata)</strong>. يمكن للعناصر الذائبة أن تعبر الكيوتيكل والمسامات المائية، وأيضاً الثغور المفتوحة،
          إلى داخل النسيج الورقي. امتصاص الثغور أحد المسارات وليس المسار الوحيد، وكفاءته تعتمد على العنصر والمركب والتركيز والظروف.
        </p>
        <p>
          التسميد الورقي يحوّل الورقة إلى "فم إضافي" يتجاوز مشاكل التربة تماماً.
        </p>

        <h2>متى نرش؟ (شروط النجاح)</h2>
        <p>
          الثغور تفتح وتغلق أساساً حسب الضوء وCO₂ الداخلي وتوازن الماء (وليس الرطوبة وحدها):
          تفتح عادة في النهار مع الضوء، وتضيق في الظلام أو عند الجفاف أو الإجهاد الحراري. الرطوبة العالية تخفض النتح
          لكنها لا «تفتح» الثغور بذاتها.
        </p>
        <ul>
          <li><strong>ظروف مناسبة غالباً:</strong> الحرارة المعتدلة (أقل من 30-32°C) ورطوبة جيدة (&gt; 60%) وضوء صباحي،
            مع تجنّب الرش قبل المطر أو الصقيع.</li>
          <li><strong>غير مناسبة:</strong> الحر الشديد (&gt; 35°C) أو الجفاف الشديد (&lt; 40% RH) أو الظهيرة المشمسة؛
            تتضيق الثغور وتزيد سرعة تبخر القطرات فيزيد الهدر وخطر لسعة الأملاح.</li>
        </ul>
        <p>
          إذا رششت والظروف غير مناسبة، السماد قد يجف على الأوراق ويتبخر — لا يمتص النبات إلا جزءاً صغيراً،
          وقد تحترق الورقة بفعل تركيز الأملاح بعد تبخر الماء. أنت أهدرت جزءاً من المال والسماد.
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>تطبيق عملي:</strong> في الصيف غالباً يكون الصباح الباكر (قبل اشتداد الشمس) أو المساء بعد انخفاض الحرارة
          أفضل للمرشات. في الشتاء يمكن الرش في ساعات أدفأ من النهار إذا كانت الرطوبة جيدة
          ولا يُتوقع صقيع خلال الساعات التالية؛ القاعدة تُحدد بالحرارة والرطوبة لا بساعة ثابتة.
        </div>

        {/* المحاكي */}
        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Spray className="text-emerald-500" />
            المحاكي: المجهر الورقي والثغور
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            اضبط الحرارة والرطوبة ثم اضغط رش. شاهد بنفسك متى تمتص الورقة ومتى تتناثر القطرات هباءً:
          </p>
          <FoliarStomata />
        </div>

        <h2>أكثر العناصر كفاءة في التطبيق الورقي</h2>
        <p>بعض العناصر تمتص عبر الورقة بكفاءة أعلى بكثير من امتصاصها عبر الجذر:</p>
        <ul>
          <li><strong>الحديد (Fe):</strong> في التربة القلوية يترسب الحديد. ورقياً قد يخفف الاصفرار خلال أيام، لكن الاستجابة ليست مضمونة وتحتاج رشاً متكرراً وتركيزاً مناسباً.</li>
          <li><strong>الزنك (Zn):</strong> لعناصر تتعلق بتقزم الأوراق وتصغير السلاميات.</li>
          <li><strong>البورون (B):</strong> مفيد لعقد الثمار ومنع تشوهها، لكن نطاقه الفسيولوجي ضيق وزيادته سامة؛ التزم بالتركيز والكمية الموصى بهما.</li>
          <li><strong>الكالسيوم (Ca):</strong> الكالسيوم غير متحرك في اللحاء، والرش الورقي لا يوصل كالسيوم كافياً إلى الثمرة. لا يُعتمد عليه لمنع
            <strong>عفن الطرف الزهري (Blossom End Rot)</strong> في الطماطم؛ هذا الاضطراب يُدار بتنظيم الري وتجنب الإفراط في N/K/Mg
            والتسميد المتوازن ومعالجة نقص الكالسيوم في التربة/الماء عند وجوده.</li>
          <li><strong>الأحماض الأمينية:</strong> تُسوّق كمنشطات لتحمل الإجهاد، لكن أدلتها محدودة ومتغيرة وليست عنصراً غذائياً أساسياً؛ لا تُغني عن التسميد المتوازن.</li>
        </ul>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> التسميد الورقي ليس بديلاً عن التسميد الأرضي، بل هو مكمل إسعافي. استخدمه عندما تكون التربة مقفلة، أو عندما تحتاج لتأثير سريع (أيام قليلة، وليس مضموناً دائماً). تجنّب الرش في الظهيرة الحارة المشمسة — قد يحرق الأوراق ويهدر المال.
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-03-systems-engineering/chapter05">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: الزراعة المائية
          </Button>
        </Link>
        <Link to="/agri/book-03-systems-engineering/chapter07">
          <Button className="flex items-center gap-2 bg-amber-700 hover:bg-amber-700">
            التالي: المستشعرات الذكية <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
