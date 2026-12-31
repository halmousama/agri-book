import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Fish, Ship } from "lucide-react";
import { Button } from "../../../common/components/ui/Button";
import { MarineKnotsSim } from "../../../common/simulators/MarineKnotsSim";

export default function Chapter05() {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-screen pb-32">
      <div className="flex justify-between items-center mb-8 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/sea/book-sea" className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1">
          <ArrowRight size={16} /> مقدمة الكتاب
        </Link>
        <span>الفصل 5 من 6</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-6">
        الملاحق: قاموس البحر، دليل الأسماك، وعقد الصيد الطرفية
      </h1>

      <div className="prose-custom">
        <p>
          هذا الفصل هو <strong>مرجعك السريع</strong> في الميدان. ثلاثة أقسام مستقلة:
          قاموس للمصطلحات البحرية (مغاربي بالأساس مع مقابلات خليجية حيث توفرت)، دليل لأشهر الأسماك حسب المنطقة، ودليل مصوّر لعقد الصيد الطرفية (مع تحذير: عقد الربط البحرية كربطة الونش والمرساة شيء منفصل).
        </p>

        <h2>📖 القسم الأول: قاموس المصطلحات البحرية</h2>
        <p>
          لغة البحر عالم خاص. معرفة المصطلحات تخولك فهم حديث الصيادين القدامى، وقراءة التقارير الجوية،
          والتواصل مع الصيادين الآخرين. معظم المصطلحات هنا مغاربية (تونس/الجزائر/المغرب) مع مقابلات خليجية حيث وُجدت؛ اسأل صيادي منطقتك عن المقابل المحلي.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Ship size={18} className="text-blue-600 inline ml-2" />
            <strong className="text-slate-800 dark:text-slate-200">Bathymetry:</strong>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">خريطة قاع البحر. تعرف من خلالها على العمق والتضاريس تحت الماء.</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Ship size={18} className="text-blue-600 inline ml-2" />
            <strong className="text-slate-800 dark:text-slate-200">Thermocline:</strong>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">الطبقة الفاصلة بين الماء الدافئ السطحي والماء البارد العميق.</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Ship size={18} className="text-blue-600 inline ml-2" />
            <strong className="text-slate-800 dark:text-slate-200">Solunar:</strong>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">نظرية تربط نشاط الأسماك بموقع الشمس والقمر في السماء.</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Ship size={18} className="text-blue-600 inline ml-2" />
            <strong className="text-slate-800 dark:text-slate-200">Swim Bladder:</strong>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">المثانة الهوائية — عضو الطفو والتوازن في معظم الأسماك العظمية القاعية؛ التونة والإسقمري والقرش والشفنين لا تمتلكها.</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Ship size={18} className="text-blue-600 inline ml-2" />
            <strong className="text-slate-800 dark:text-slate-200">Drop-off:</strong>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">جرف/انخفاض محلي — انتقال مفاجئ في عمق القاع (وليس «المنحدر القاري» الجيولوجي). نقطة ساخنة.</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Ship size={18} className="text-blue-600 inline ml-2" />
            <strong className="text-slate-800 dark:text-slate-200">Trolling:</strong>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">الصيد بالجر — سحب الطعم خلف القارب بسرعة تُضبط حسب النوع والطعم (بطيئة عادة، وقد تكون أسرع للتونة والكنعد).</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Ship size={18} className="text-blue-600 inline ml-2" />
            <strong className="text-slate-800 dark:text-slate-200">Jigging:</strong>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">الصيد بالرفع والتنزيل — حركة رأسية للطعم الصناعي لجذب السمك.</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Ship size={18} className="text-blue-600 inline ml-2" />
            <strong className="text-slate-800 dark:text-slate-200">Slack Tide:</strong>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">فترة ركود المد — الوقت بين المد والجزر حيث الماء ساكن تقريباً.</p>
          </div>
        </div>

        <h2>🐟 القسم الثاني: دليل أشهر الأسماك — حسب المنطقة</h2>
        <p>
          تختلف الأنواع بين المتوسط والمغرب العربي من جهة والخليج والبحر الأحمر من جهة أخرى. تشترك بعض الأنواع (مثل البوري وبعض أسماك السريولا/الكنعد حسب البلد)، بينما تختص أنواع القاروص الأوروبي والورقة والدنيس والحبار بالمتوسط والأطلسي ولا توجد طبيعياً في الخليج أو البحر الأحمر. الأسماء المحلية تختلف من بلد إلى آخر، لذا اعتمد الاسم العلمي والمنطقة عند التحقق أو البيع أو الشراء.
        </p>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-sm border-collapse rounded-xl overflow-hidden">
            <thead>
              <tr className="bg-blue-700 text-white">
                <th className="p-3 text-right">الاسم</th>
                <th className="p-3 text-right">المنطقة/الانتشار</th>
                <th className="p-3 text-right">الاسم العلمي</th>
                <th className="p-3 text-right">الطعم</th>
                <th className="p-3 text-right">الموسم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100 dark:divide-blue-800">
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">القاروص (Sea Bass)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">المتوسط والأطلسي (ليس من أسماك الخليج/البحر الأحمر الشائعة)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Dicentrarchus labrax</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">سردين، حبار، دود</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] rounded-full font-bold">طوال السنة (ذروة الخريف–الربيع)</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الكنعد/الدراك (المغرب العربي)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">المتوسط والمغرب العربي</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Seriola dumerili (Greater Amberjack / Sériole)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">سمك حي، إصبعيات لامعة</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] rounded-full font-bold">ماي–أكتوبر</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الكنعد/الدراك (الخليج وبحر العرب)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">الخليج والبحر الأحمر</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Scomberomorus commerson (Kingfish / Spanish Mackerel)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">سمك حي، إصبعيات لامعة (جَرّ سريع)</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] rounded-full font-bold">موسمي (ربيع–خريف محليًا)</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">البوري (Mullet)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">المتوسط ومعظم المياه العربية (أنواع Mugilidae)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Mugil cephalus (وأنواع قريبة)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">خبز، عجين، دود</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded-full font-bold">طوال العام</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الورقة/الوراطة (Sea Bream)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">المتوسط والأطلسي (ليست من أسماك الخليج/البحر الأحمر الشائعة)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Sparus aurata</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">سردين، جمبري، بلح</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] rounded-full font-bold">سبتمبر–ديسمبر</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الدنيس/الجغالي (Red Porgy)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">المتوسط والأطلسي</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Pagrus pagrus</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">حبار، جمبري، أخطبوط</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded-full font-bold">الربيع–الصيف</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الحبار (Squid)</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">المتوسط والأطلسي</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Loligo vulgaris</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">إصبعيات (Jigs)، جيج رأسي (Vertical Jigging)</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] rounded-full font-bold">الخريف–الشتاء</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الهامور</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">الخليج والبحر الأحمر</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Epinephelus coioides وأنواع Epinephelus/Plectropomus</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">سمك حي كبير، جمبري</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] rounded-full font-bold">طوال العام</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الشعري</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">الخليج والبحر الأحمر</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Lethrinus nebulosus</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">جمبري، حبار</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded-full font-bold">طوال العام</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الفرش/الصبّي</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">الخليج</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Acanthopagrus bifasciatus</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">جمبري، دود</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded-full font-bold">الخريف–الشتاء</span></td>
              </tr>
              <tr className="bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                <td className="p-3 font-bold text-slate-800 dark:text-slate-200">الصافي/السيجان</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">الخليج والبحر الأحمر</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">Siganus canaliculatus</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">طحالب، عجين</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded-full font-bold">طوال العام</span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          تنبيه: القاروص الأوروبي والورقة والدنيس والحبار أنواع متوسطية/أطلسية ولا تُعدّ من أسماك الخليج والبحر الأحمر الشائعة؛ تحقق من المنطقة والنوع قبل اختيار الطعم.
        </p>

        <h3>المشابك الدوارة والخرز المضيء</h3>
        <p>
          <strong>المشبك الدوار (Swivel):</strong> قطعة صغيرة لكنها أساسية. تمنع لف الخيط عندما يدور الطعم أو السمكة.
          استخدمه بين الخيط الرئيسي والترقيعة (Fluorocarbon).
        </p>
        <p>
          <strong>الخرز المضيء (Glowing Beads):</strong> حبات صغيرة تشحنها بالضوء (مصباح الهاتف) ثم تطلق ضوءاً خافتاً تحت الماء.
          قد تساعد في الإضاءة المنخفضة والعمق المحدود؛ فالتوهج خافت ويتلاشى مع العمق ويحتاج شحناً قوياً. ضع واحدة أو اثنتين فوق الصنارة مباشرة.
        </p>

        <h2>🪢 القسم الثالث: عقد الصيد الطرفية</h2>
        <p>
          العقدة الجيدة تفرق بين سمكة في اليد وسمكة "كانت في اليد". أقل من دقيقة تربط عقدة متقنة،
          لكنها تحتاج تدريباً. هذا المحاكي يعلّمك <strong>عقدة الكلينش المحسّنة (Improved Clinch Knot)</strong> —
          وهي غير عقدة بالومار (Palomar Knot)؛ خطوات بالومار وربطات أخرى مفصّلة في الفصل المرجعي.
        </p>

        <div className="my-12">
          <MarineKnotsSim />
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/30 border-r-4 border-amber-400 dark:border-amber-500 p-4 my-6">
          <strong>نصيحة ختامية عن العقد:</strong> بلل العقدة قبل الشد — دائماً. الماء يمنع الاحتكاك الذي يضعف الخيط.
          اختبر العقدة قبل الرمي — بعد أن تجف، اشدّها بشدّ حازم للتأكد أنها محكمة. تدرب في البيت — اربط كل عقدة 10 مرات حتى تصبح حركة يديك تلقائية.
          قص الأطراف بدقة — اترك 2-3 مم من الطرف بعد القص.
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-8 my-10 text-center">
          <Fish size={48} className="text-blue-500 mx-auto mb-4" />
          <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mb-4">
            خلاصة الدليل كاملاً
          </h3>
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
            بدأت هذا الدليل وأنت تسأل عن أماكن السمك، وانتهيت وقد صرت <strong>"تعرف"</strong>.
            تعرف لماذا يوجد السمك هنا وليس هناك، وتعرف متى يجوع ومتى ينام،
            وتعرف كيف تقرأ البحر بعينيك وأذنيك.
          </p>
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mt-4">
            أنت الآن لا تصطاد لأن البحر "هاني"، بل تصطاد لأنك <strong>خططت، حللت، وخرجت وأنت تعرف أن اليوم هو اليوم</strong>.
            هذا هو الصياد الذكي.
          </p>
          <div className="mt-6 text-blue-600 dark:text-blue-400 font-bold text-sm">
            بحرك عامر، وصيدك دائم، ورزقك واسع. سلامة. 🤝
          </div>
        </div>
      </div>

      <div className="mt-16 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-8">
        <Link to="/sea/book-sea/chapter04">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowRight size={18} /> السابق: التجهيزات
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/sea/book-sea">
            <Button variant="outline" className="flex items-center gap-2">
              العودة إلى مقدمة الكتاب
            </Button>
          </Link>
          <Link to="/sea/book-sea/chapter06">
            <Button className="flex items-center gap-2">
              التالي: الدليل المرجعي الشامل <ArrowLeft size={18} />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
