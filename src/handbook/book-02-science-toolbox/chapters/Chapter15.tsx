import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Recycle, BadgeCheck, BookOpen, Flame } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { CompostCycle } from "../../../common/simulators/CompostCycle";

export default function Chapter15() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32 font-cairo">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link
          to="/agri/book-02-science-toolbox"
          className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1"
        >
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 15 من 15 (مسك الختام)</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
        دورة التدوير: كيف نصنع "الذهب الأسود"؟
      </h1>

      <div className="prose-custom">
        <p className="lead text-xl text-slate-700 dark:text-slate-300 font-medium">
          في الطبيعة، لا يوجد مصطلح اسمه "قمامة". كل كائن يموت، يصبح طعاماً
          لكائن آخر. هذه هي الدورة التي تجعل الغابات خصبة لملايين السنين دون أن
          يضع فيها أحد حبة سماد.
        </p>

        <div className="bg-stone-50 dark:bg-stone-800/50 p-6 rounded-2xl border-r-4 border-stone-500 my-8">
          <h3 className="text-stone-800 dark:text-stone-200 font-bold text-lg mt-0 mb-2 flex items-center gap-2">
            <Recycle size={20} />
            صناعة الكمبوست (السماد العضوي)
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 mb-0">
            المهندس الفلاحي لا يرمي بقايا التقليم أو الحشائش أو روث الحيوانات.
            هو يضعها في "مفاعل" لتأكلها البكتيريا وتحولها إلى ما يسمى{" "}
            <strong>الذهب الأسود (Compost)</strong>.
          </p>
        </div>

        <div className="my-12">
          <CompostCycle />
        </div>

        <h3>المعادلة السحرية (C:N Ratio)</h3>
        <p>
          لنجاح هذا التفاعل، البكتيريا تشترط عليك "وجبة متوازنة" تتكون من شيئين:
        </p>
        <ul>
          <li>
            <strong>كربون (C):</strong> يعطي البكتيريا الطاقة. يوجد في الأشياء
            الميتة/الجافة عالية نسبة C:N (التبن، أوراق الشجر اليابسة، الخشب). لونها غالباً{" "}
            <strong>بني</strong>.
          </li>
          <li>
            <strong>نيتروجين (N):</strong> يبني أجسام البكتيريا. يوجد في الأشياء
            الحية/الرطبة منخفضة نسبة C:N (الحشائش الخضراء، بقايا الخضروات، روث المواشي). لونها
            غالباً <strong>أخضر</strong>.
          </li>
        </ul>
        <p>
          <strong>الهدف الصحيح:</strong> نسبة الكربون إلى النيتروجين (C:N) في الكومة
          بين <strong>25 و30 إلى 1</strong>. ولأن المواد البنية أغنى بالكربون من الخضراء،
          يُترجم ذلك عملياً إلى نحو <strong>2–3 أجزاء بنية لكل جزء أخضر</strong> (بنسبة
          حجم/كتلة) — أي نحو <strong>67–75% بني و25–33% أخضر</strong> (من الثلثين إلى ثلاثة أرباع).
          لا تخلط بين النسبتين:
          «2:1 بني:أخضر» ليست هي «C:N = 2:1».
        </p>

        <div className="flex items-start gap-4 p-4 border rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm mt-8">
          <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm text-red-600 dark:text-red-400">
            <Flame size={24} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-0">
              دليل النجاح: الحرارة
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-0">
              إذا خلطت المواد بنسبة صحيحة (نحو 2–3 أجزاء بنية لكل جزء أخضر، أي
              نحو 67–75% بني و25–33% أخضر) ورطبتها بالماء وقلبتها للتهوية، ستبدأ البكتيريا
              بالعمل بجنون فترتفع حرارتها إلى <strong>55–65 درجة مئوية</strong>، وقد
              تبلغ القمة نحو <strong>70°م</strong> في قلب الكومة. هذه الحرارة
              تُبستر الكومة فتقضي على معظم بذور الأعشاب والممرضات، لكنها لا «تعقّمها»
              تعقيماً مطلقاً (بعض الأبواغ تبقى ما لم تصل كل أجزاء الكومة للحرارة
              الكافية عبر القلب والترطيب المنتظمين).
            </p>
          </div>
        </div>

        {/* الخاتمة الاحتفالية للكتاب الثاني */}
        <div
          className="mt-16 bg-gradient-to-br from-blue-600 to-indigo-900 p-8 rounded-3xl text-white text-center shadow-2xl relative overflow-hidden"
          style={{ background: "linear-gradient(to bottom, #2563eb, #1e3a8a)" }}
        >
          <BadgeCheck className="mx-auto mb-4 w-16 h-16 text-yellow-400" />
          <h2 className="text-3xl font-bold mb-4 text-white">إنجاز عظيم! 🎉</h2>
          <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
            لقد أتممت "الكتاب الثاني: العدة العلمية". أنت الآن لست مجرد فلاح
            يراقب الطبيعة، بل أصبحت عالِماً يمتلك أدوات الكيمياء، وموازين
            الفيزياء، ودقة الرياضيات للتحكم في هذه الطبيعة.
          </p>

          <div className="flex flex-col md:flex-row justify-center gap-4">
            <Link to="/">
              <Button className="bg-white text-blue-900 hover:bg-blue-50 border-0 w-full md:w-auto">
                العودة للدليل الشامل
              </Button>
            </Link>
            <Link to="/agri/book-03-systems-engineering">
              <Button className="bg-amber-700 hover:bg-amber-700 text-white border-0 w-full md:w-auto flex items-center gap-2 justify-center">
                <BookOpen size={18} />
                الكتاب الثالث: هندسة الأنظمة
              </Button>
            </Link>
          </div>
        </div>

      {/* Navigation Bottom */}
      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/agri/book-02-science-toolbox/chapter14">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> الفصل السابق: وصفة الحياة
          </Button>
        </Link>
        <Link to="/agri/book-03-systems-engineering">
          <Button className="flex items-center gap-2 bg-amber-700 hover:bg-amber-700">
            الكتاب الثالث: هندسة الأنظمة <ArrowLeft size={18} />
          </Button>
        </Link>
      </div>
    </div>
    </div>
  );
}
