import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Crosshair } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { GDDPestRadar } from "../../../common/simulators/GDDPestRadar";

export default function Chapter08() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/agri/book-03-systems-engineering" className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 8 من 12</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        🐛 رادار الآفات (GDD): تنبأ بهجوم الحشرات قبل أن تفقس البيوض
      </h1>

      <div className="prose-custom">
        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>المشكلة الهندسية:</strong> الفلاح يرش المبيد فقط عندما يرى الحشرات على الأوراق. في تلك اللحظة، تكون اليرقات قد أكلت بالفعل جزءاً من المحصول. ماذا لو استطعت التنبؤ بموعد الفقس من تراكم الحرارة ورشّيت في التوقيت المناسب؟
        </div>

        <h2>وحدات الحرارة المتراكمة (Growing Degree Days)</h2>
        <p>
          الكائنات متغيرة الحرارة (حشرة، نبات، بكتيريا) تحتاج إلى كمية محددة من "الدفء" لتطوير مرحلة حياتها؛
          أما الكائنات ذات الدم الحار فدرجة حرارتها الداخلية منظمة ولا يُطبق عليها نموذج GDD بهذه الصورة.
          الكمية تقاس بـ <strong>وحدات الحرارة المتراكمة (Growing Degree Days)</strong>.
        </p>

        <h2>معادلة GDD اليومية (مع حدّين):</h2>
        <p>
          <code>GDD = max(0, (Tmax′ + Tmin′)/2 − Tbase)</code>
        </p>
        <p>
          حيث يتم قصّ Tmax عند الحد الأعلى (Tupper) ورفع Tmin إلى الحد الأدنى Tbase قبل المتوسط،
          لأن التطور يتوقف تحت القاعدة ويتباطأ/يتوقف فوق الحد الأعلى للحشرة.
          تحت Tbase لا يتراكم شيء (GDD = 0)، ولا تُنتج القيم «السالبة» تراكماً عكسياً.
          كما تحتاج معظم النماذج إلى <code>biofix</code> (تاريخ بداية الرصد، مثل أول رصد للفراشة) لتحديد نقطة الصفر،
          وإلى مرحلة هدف محددة (فقس، يرقة، جيل).
        </p>
        <p>
          دودة ثمار التفاح (Codling Moth) في نموذج UC IPM: القاعدة 50°F (10°C)، الحد الأعلى 88°F (31°C)،
          ويبدأ التراكم من biofix. كثير من برامج المكافحة تستهدف أول رشة عند نحو 250 DD (وقد تُبكّر إلى نحو 160 DD
          عند ضغط إصابة مرتفع/بداية فقس مبكرة)، والفقس تدريجي على دفعات وليس لحظة واحدة.
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/30 border-r-4 border-blue-400 dark:border-blue-500 p-4 my-6">
          <strong>التوفير المحتمل:</strong> الرش في التوقيت المناسب حسب عتبة IPM (عند بداية الفقس/مرحلة اليرقات الحساسة)
          قد يقلل عدد الرشات وتكاليف المبيد والعمالة مقارنة بالرش العشوائي أو المتأخر؛
          مقدار التوفير يختلف بالآفة والمبيد والضغط والمناخ ولا يُثبّت بنسبة واحدة. ويجب اختيار مبيد مسجل
          واحترام فترة ما قبل الحصاد وحماية النحل.
        </div>

        <div className="my-12">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <Crosshair className="text-rose-500" />
            المحاكي: رادار GDD
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            أضف درجات حرارة يومية وشاهد وحدات GDD تتراكم. عندما تصل العتبة — تفقس البيوض:
          </p>
          <GDDPestRadar />
        </div>

        <h2>تطبيق عملي لأنظمة الإنذار المبكر:</h2>
        <ol>
          <li>اشترِ محطة أرصاد رخيصة (100-200 دولار) تسجل الحرارة كل ساعة.</li>
          <li>حمّل تطبيقاً يحسب GDD تلقائياً (أو استخدم Excel).</li>
          <li>حدد العتبة الحرارية (Tbase والحد الأعلى) و biofix للآفة المستهدفة؛ لكل آفة نموذجها وعتباتها.</li>
          <li>عندما يقترب GDD من عتبة برنامج IPM المحلي (مثل ~250 DD لأول رشة في دودة ثمار التفاح، أو 160 DD تحت ضغط مرتفع) — جهّز قرار المكافحة حسب المرحلة والضغط الاقتصادي والمبيد المسجل.</li>
        </ol>

        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-r-4 border-emerald-400 dark:border-emerald-500 p-4 my-6">
          <strong>الخلاصة الهندسية:</strong> لا تنتظر رؤية الضرر. استخدم GDD كرادار إنذار مبكر، واربطه بنموذج الآفة والعتبات المحلية ومرحلة اليرقة الحساسة.
          الرش في التوقيت المناسب قد يقلل عدد الرشات وتكاليفها ويحمي المحصول، لكنه لا يضمن نسبة توفير ثابتة.
          الفرق بين مهندس يخطط وفلاح يندم.
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-03-systems-engineering/chapter07">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: Tensiometer
          </Button>
        </Link>
        <Link to="/agri/book-03-systems-engineering/chapter09">
          <Button className="flex items-center gap-2 bg-amber-700 hover:bg-amber-700">
            التالي: ميزانية الكربون <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
