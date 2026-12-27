import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, TrendingUp } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { YieldEstimator } from "../../../common/simulators/YieldEstimator";

export default function Chapter10() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-03-systems-engineering" className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 10 من 12</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        📈 معادلة الإنتاج (Rendement): تقدير الغلة قبل الحصاد
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> الفلاح يحصد الزيتون عندما يراه "ناضجاً" — لكن النضج له مراحل. الحصاد المبكر قد يعطي كمية أقل وزيتاً غنياً بالبوليفينول، والحصاد المتأخر كمية أكبر؛
          أما جودة الزيت (الحموضة الحرة والبيروكسيد) فتعتمد أيضاً على سلامة الثمار وسرعة العصر والنظافة والتخزين، لا على موعد الحصاد وحده. متى تحصد لتوازن بين الكمية والجودة والسعر؟
        </div>

        <p>
          <strong>Rendement</strong> (معدل الاستخراج) هو نسبة وزن الزيت إلى وزن الثمار الطازجة. مثلاً: إذا كان rendement 15%،
          فمن 100 كغ زيتون تحصل على نحو 15 كغ زيت. ولتحويل الكيلوغرامات إلى لترات اقسم على كثافة الزيت التقريبية (≈0.915 كغ/لتر).
        </p>

        <h2>مراحل نضج الزيتون:</h2>
        <ul>
          <li><strong>أخضر (Early):</strong> rendement نحو 12%. الزيت غالباً غني بالبوليفينول ونكهة أكثر مرارة/عشبية؛
            الجودة العالية (بكر ممتاز) تحتاج ثماراً سليمة وعصراً سريعاً، وليست مضمونة بمجرد الحصاد المبكر.</li>
          <li><strong>نصف ناضج (Mid):</strong> rendement نحو 17%. توازن شائع بين الكمية والنكهة والجودة.</li>
          <li><strong>أسود ناضج (Late):</strong> rendement نحو 22%. كمية زيت أعلى، ونكهة أنعم وبوليفينول أقل عادةً.
            الحموضة الحرة لا ترتفع حتماً مع التأخر؛ فهي تعتمد على سلامة الثمار وسرعة العصر والتخزين. قد يبقى زيتاً بكراً ممتازاً
            إذا عُصرت الثمار سريعة وسليمة، وقد يناسب الاستهلاك المباشر أيضاً لا التصنيع فقط. الأسعار في المحاكي توضيحية.</li>
        </ul>

        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <TrendingUp className="text-emerald-600" />
            المحاكي: حاسبة الغلة
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            غير مرحلة النضج وشاهد كيف تتغير نسبة الزيت والعائد المالي:
          </p>
          <YieldEstimator />
        </div>

        <h2>تطبيق: معادلة تقدير الغلة التفصيلية</h2>
        <p>لحساب كمية الزيت المتوقعة قبل الحصاد، استخدم هذه المعادلة:</p>
        <p><code>الزيت (كغ) = عدد الأشجار × متوسط الحمل (كغ ثمار/شجرة) × (Rendement / 100)</code></p>
        <p>
          ثم <code>الإيراد = الزيت (كغ) × سعر البيع ($/كغ)</code>، و<code>اللترات = الزيت (كغ) / 0.915</code>.
          مثال: 1000 شجرة × 50 كغ × 17% = <strong>8,500 كغ زيت</strong> (وليست 850,000 كغ؛ لأن النسبة المئوية تُقسم على 100).
        </p>
        <p>
          ولتقدير متوسط الحمل: خذ عينة من 10 أشجار في الحقل، احسب عدد الثمار على كل شجرة، 
          اقسم على 10، ثم اضرب بمتوسط وزن الثمرة.
        </p>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> التوقيت مهم، لكنه ليس كل شيء. حدد هدفك: زيت بكر ممتاز (غالباً حصاد مبكر وجودة تعتمد على العصر السريع)،
          أم كمية أعلى (حصاد متأخر مع ما يناسبها من جودة وسعر)؟ في المثال التوضيحي للمحاكي قد يكون الحصاد المتوسط هو الأعلى إيراداً،
          فاحسب الإيراد = الغلة × السعر لكل مرحلة بدل افتراض ثنائية «مبكر أو متأخر». لا تترك القرار للصدفة.
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-03-systems-engineering/chapter09">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: ميزانية الكربون
          </Button>
        </Link>
        <Link to="/agri/book-03-systems-engineering/chapter11">
          <Button className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700">
            التالي: نقطة التعادل <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
