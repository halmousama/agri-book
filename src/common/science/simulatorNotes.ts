export interface SimulatorNote {
  name: string;
  purpose: string;
  units: string;
  assumptions: string;
  limits: string;
  source?: string;
}
/**
 * Pedagogical "model card" for every simulator: purpose, units, assumptions, limits.
 * Units are the ones actually displayed; dimensionless displays say so explicitly.
 */

export const SIMULATOR_NOTES: Record<string, SimulatorNote> = {
  TurgorSimulator: {
    name: "ضغط الامتلاء", purpose: "يوضح كيف يحفظ امتلاء الخلية انتصاب النبات.",
    units: "مستوى ماء ونسبة انتصاب (0–100%)", assumptions: "علاقة مباشرة مبسطة بين الماء والانتصاب.",
    limits: "لا يحسب الجهد المائي للتربة ولا الضغط الأسموزي.", source: "Taiz & Zeiger, Plant Physiology and Development",
  },
  OsmosisSimulator: {
    name: "التناضح", purpose: "يقارن تركيز الأملاح خارج الجذر وداخله وأثر الماء.",
    units: "مؤشر ملوحة نسبي (0–100)", assumptions: "الماء يتحرك نحو الجانب الأعلى تركيزاً أسموزياً.",
    limits: "لا يمثل تركيزات ppm أو EC حقيقية ولا يحسب ضغط الامتلاء كمياً.", source: "Taiz & Zeiger, Plant Physiology and Development",
  },
  TranspirationSimulator: {
    name: "النتح", purpose: "يحسب مؤشر النتح من الحرارة والرطوبة عبر VPD.",
    units: "درجة مئوية، رطوبة %، معدل نسبي", assumptions: "حرارة الورقة تساوي حرارة الهواء تقريباً.",
    limits: "لا يمثل الرياح ولا إغلاق الثغور بسبب إجهاد التربة.", source: "FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm",
  },
  PhotosynthesisSimulator: {
    name: "التركيب الضوئي", purpose: "يعرض قانون العامل المحدد للضوء والماء وCO₂.",
    units: "شدة ضوء %، ماء %، CO₂ ppm", assumptions: "الحد الأدنى نسبي بين المدخلات الثلاثة؛ الهواء المحيط ~420 ppm والتدعيم الشائع 700–1000 ppm والمؤشر النسبي 100% عند ~1000 ppm.",
    limits: "لا يحاكي الحرارة أو التغذية المعدنية ولا التراكم الزمني؛ الضوء الزائد يوصف بأنه غير مستغل بسبب العامل المحدد لا «إجهاد حراري».", source: "Farquhar, von Caemmerer & Berry (1980), Planta",
  },
  NitrogenSimulator: {
    name: "النيتروجين", purpose: "يربط مستوى N وpH والغسيل بنمو خضري أو نقص.",
    units: "مستوى نسبي %، pH، شدة غسيل %", assumptions: "النطاق المثالي التقريبي 40–70%؛ فوق 70% إفراط، وتقسيم NH₄/NO₃ مبسط حسب pH والغسيل مع مؤشر سمية أمونيوم عند NH₄>50% وpH<6.0.",
    limits: "لا يحسب المادة العضوية ولا نشاط الميكروبات ولا الوقت؛ المؤشرات نسبية لا تراكيز تربة.", source: "Havlin et al., Soil Fertility and Fertilizers",
  },
  PhosphorusSimulator: {
    name: "الفوسفور", purpose: "يعرض دور P في الجذور والطاقة وخطر زيادته.",
    units: "مستوى نسبي (0–100%)", assumptions: "نقص تحت 40%، نطاق مثالي 40–80%، وإفراط فوق 80% مع تثبيط محتمل للزنك والحديد.",
    limits: "لا يمثل pH أو جير التربة ولا التثبيت الفوسفاتي الكمي.", source: "Marschner's Mineral Nutrition of Higher Plants",
  },
  PotassiumSimulator: {
    name: "البوتاسيوم", purpose: "يربط K بالتنظيم والنقل وجودة الثمار عبر مؤشر نسبي.",
    units: "مستوى نسبي (0–100%)", assumptions: "نقص تحت 35%، نطاق مثالي 35–<80%، وإفراط عند 80% أو أكثر؛ زيادته قد تعيق Ca/Mg.",
    limits: "لا يحسب رصيد K في التربة ولا نوع الطين.", source: "Havlin et al., Soil Fertility and Fertilizers",
  },
  SoilSimulator: {
    name: "هيدرولوجيا التربة", purpose: "يقارن نسيج التربة والسعة الحقلية ونقطة الذبول والتشبع.",
    units: "رطوبة %، منحنى زمني نسبي", assumptions: "قيم حدودية مبسطة ممثلة للرمل والطين والطمي.",
    limits: "لا يمثل التبخر والنتح ولا التغير في نسيج التربة.", source: "Brady & Weil, The Nature and Properties of Soils",
  },
  PhSimulator: {
    name: "مختبر pH", purpose: "يعرض توفر العناصر التقريبي حسب درجة حموضة التربة.",
    units: "pH ومنحنيات توفر نسبية %", assumptions: "النطاق الأمثل لمعظم المحاصيل نحو 6.0–7.0؛ المنحنيات توفر توضيحية تقريبية لا ثوابت.",
    limits: "لا يمثل السمية النوعية ولا تثبيت الفوسفات ولا نوع المحصول.", source: "Havlin et al., Soil Fertility and Fertilizers",
  },
  ProtectionSimulator: {
    name: "المجهر التشخيصي", purpose: "يقارن علامات الإصابة الفطرية والبكتيرية والحشرية.",
    units: "تصنيف تشخيصي (بلا وحدات)", assumptions: "مجموعة علامات نموذجية لكل فئة مسبب.",
    limits: "لا يحسم التشخيص الميداني ولا يستبدل التحليل المخبري.", source: "Agrios, Plant Pathology",
  },
  PruningSimulator: {
    name: "التقليم والسيادة القمية", purpose: "يوضح كيف يرفع القص نمو البراعم الجانبية.",
    units: "مستوى سيادة ونمو نسبي (0–100%)", assumptions: "الاستجابة فورية ونموذجية لقطع القمة.",
    limits: "لا يراعي الموسم ولا الصنف ولا عمر الشجرة.", source: "Gilman, An Illustrated Guide to Pruning",
  },
  HarvestSimulator: {
    name: "حاسبة الحصاد", purpose: "تعرض مراحل النضج المناسبة للشحن وربح مثالاً حسابياً.",
    units: "نضج %، كغ/شجرة، د.ت/كغ", assumptions: "عدد الأشجار وإنتاج الشجرة والسعر مدخلات توضيحية.",
    limits: "لا تتنبأ بالسوق ولا بجودة الثمرة الفعلية.", source: "Kader, Postharvest Technology of Horticultural Crops",
  },
  LegoAtom: {
    name: "بناء الماء", purpose: "يبني جزيء H₂O من ذرات هيدروجين وأكسجين.",
    units: "عدد ذرات H وO", assumptions: "الذرتان وكرة الربط تمثيل تعليمي مبسط.",
    limits: "لا يمثل الروابط الأيونية ولا باقي المركبات.", source: "OpenStax, Chemistry 2e",
  },
  IonMagnet: {
    name: "الأيونات والغسيل", purpose: "يوضح تمسك الأيونات بـ CEC وغسلها بالمطر.",
    units: "شدة غسيل %، نوع تربة", assumptions: "التربة الطينية تحتفظ أكثر والرملية تغسل أسرع.",
    limits: "لا يحسب نوع الأيون ولا pH بدقة.", source: "Brady & Weil, The Nature and Properties of Soils",
  },
  SolutionMixer: {
    name: "الذوبان والتشبع", purpose: "يعرض ذوبان السماد في الماء حتى حد التشبع.",
    units: "كمية ومؤشر تشبع نسبي", assumptions: "ذوبان متجانس يعتمد على كمية السماد والماء.",
    limits: "لا يمثل حرارة الماء ولا تفاعلات الترسيب الحقيقية.", source: "OpenStax, Chemistry 2e",
  },
  PressureSyringe: {
    name: "الضغط والشفط", purpose: "يربط حركة المكبس باتجاه حركة الماء والضغط.",
    units: "موضع مكبس %، ضغط نسبي", assumptions: "سائل غير قابل للانضغاط وتجاهل احتكاك المكبس.",
    limits: "لا يعطي قيم ضغط مطلقة ولا يمثل الهواء.", source: "Çengel & Cimbala, Fluid Mechanics",
  },
  FlowPipe: {
    name: "الجريان في الأنابيب", purpose: "يعرض أثر تضييق الأنبوب على السرعة وفقد الضغط.",
    units: "قطر نسبي %، سرعة وفقد نسبيان", assumptions: "علاقة استمرارية وتبسيط فقد هازن–ويليامز.",
    limits: "لا يحسب اللزوجة ولا الأجزاء ولا نوع المائع.", source: "Çengel & Cimbala, Fluid Mechanics",
  },
  StateChange: {
    name: "حالات الماء", purpose: "يعرض تجمد الماء عند 0°م وغليانه عند 100°م.",
    units: "درجة حرارة °م", assumptions: "الضغط الجوي القياسي وحركة حرارية بطيئة.",
    limits: "لا يمثل ضغطاً منخفضاً ولا شوائب ولا تبخراً كمياً.", source: "NIST Chemistry WebBook",
  },
  LightPrism: {
    name: "طيف الضوء", purpose: "يقارن فاعلية ألوان الطيف في التمثيل الضوئي.",
    units: "طول موجي nm، شدة نسبية %", assumptions: "استجابة طيفية مبسطة ونطاقات طول موجي مبدئية.",
    limits: "لا يحسب DLI ولا تفاعل الطيف الكامل مع المحصول.", source: "Taiz & Zeiger, Plant Physiology and Development",
  },
  HeatExchange: {
    name: "تبادل الحرارة", purpose: "يعرض فقد حرارة الدفيئة حسب الغطاء وفرق الحرارة.",
    units: "°م، دقائق محاكاة، عزل نسبي", assumptions: "توصيل حراري مبسط أحادي البعد دون رياح.",
    limits: "لا يحسب الرطوبة ولا الإشعاع ولا التهوية.", source: "Incropera et al., Fundamentals of Heat and Mass Transfer",
  },
  EnergyTransform: {
    name: "سلسلة الطاقة", purpose: "يظهر أن كفاءة تحويل ضوء الشمس إلى طاقة كيميائية منخفضة.",
    units: "% كفاءة وميجاجول/م²/يوم", assumptions: "إشعاع يومي 21.6 MJ/م² وكفاءة حقلية 1–6%.",
    limits: "لا يحسب الظل ولا الحرارة ولا التنفس.", source: "Zhu, Long & Ort (2008), Current Opinion in Biotechnology",
  },
  AreaCalculator: {
    name: "المساحات والكثافة", purpose: "يحسب عدد النباتات والكثافة من المساحة والمسافات.",
    units: "م²، م، نبات/هكتار", assumptions: "شبكة منتظمة ومستطيلة بلا مسارات.",
    limits: "لا يحسب مسارات الجرار ولا الأشكال غير المنتظمة.", source: "FAO, Irrigation Water Management (Training Manual 5)",
  },
  VolumeTank: {
    name: "حجم الخزان", purpose: "يحسب حجم الخزان بالمتر المكعب واللتر.",
    units: "م، م³، لتر", assumptions: "شكل متوازي مستطيلات؛ الحجم الهندسي كامل والسعة الفعالة ≈90% منه بعد خصم نحو 10% حجم ميت/هامش أمان.",
    limits: "لا يمثل ميل الجدران ولا التقسيم الداخلي؛ المجسم ثلاثي الأبعاد توضيحي (مقياس العمق البصري يتشبع عند 5 م بينما المدى حتى 10 م).", source: "FAO, Irrigation Water Management (Training Manual 5)",
  },
  RatioBlender: {
    name: "القاعدة الثلاثية", purpose: "يحسب الجرعة الصحيحة للمبيد من خزان الماء الفعلي.",
    units: "مل، لتر، هامش ±مل", assumptions: "تركيز المبيد في المنتج التجاري موحد.",
    limits: "لا يمثل خلط عدة مبيدات ولا توافقها.", source: "UC IPM Pest Management Guidelines — https://ipm.ucanr.edu/agriculture/",
  },
  MicrobePetri: {
    name: "توازن الميكروبات", purpose: "يعرض تنافس النافعة والضارة وأثر التعقيم الشامل.",
    units: "عدد وحدات نسبي", assumptions: "التنافس يعتمد على الغلبة العددية في الطبق.",
    limits: "لا يمثل الأمراض ولا التربة الحقيقية.", source: "Madigan et al., Brock Biology of Microorganisms",
  },
  GeneticSeed: {
    name: "الوراثة والبذور والعقل", purpose: "يقارن التنوع الوراثي للبذور بثبات العقل.",
    units: "عدد بذور وعقل، صفات نوعية", assumptions: "النوع واحد والصفات أحادية المورث مبسطة.",
    limits: "لا يمثل تربية الأصناف ولا الوراثة المتعددة.", source: "Klug et al., Concepts of Genetics",
  },
  CompostCycle: {
    name: "الكمبوست", purpose: "يوضح موازنة المواد البنية والخضراء ونسبة C:N.",
    units: "نسب حجم %، مؤشر C:N نسبي، حرارة °م، رطوبة %", assumptions: "خليط بني:أخضر 2–3:1 حجماً يقابل C:N نحو 25–30:1؛ النطاق الصحيح هو 2–3:1 وليس 1.5–2.5 فقط.",
    limits: "لا يمثل الرطوبة والتهوية كمدخلين مستقلين (يستنتجهما تقريباً من نسبة البني:الأخضر) ولا الزمن/معدل التحلل الحقيقي.", source: "FAO, On-farm Composting Methods (Misra et al., 2003) — https://www.fao.org/3/y5104e/y5104e00.htm",
  },
  EcoCycleSim: {
    name: "دورة المزرعة الحية", purpose: "يعرض 14 خطوة مترابطة من الشمس إلى الغذاء والسماد.",
    units: "خطوات ودورة تقدم نسبية %", assumptions: "تدفق مواد توضيحي في حلقة شبه مغلقة.",
    limits: "لا يحسب الكتلة ولا الطاقة ولا الفواقد.", source: "FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf",
  },
  SoilGenesisSim: {
    name: "تكوّن التربة", purpose: "يعرض تحسن التربة وخصوبتها خلال خمس سنوات تعليمية.",
    units: "سنة، مؤشر خصوبة نسبي", assumptions: "إضافات عضوية منتظمة ومعدل تحول تقريبي.",
    limits: "لا يعتمد على تحليل تربة ولا مناخ محدد.", source: "Brady & Weil, The Nature and Properties of Soils",
  },
  EnergyWaterSim: {
    name: "الطاقة والماء", purpose: "يوازن إنتاج الطاقة الشمسية والغاز الحيوي مع الأحمال.",
    units: "kWh/يوم، مكافئ بقري، %", assumptions: "49 مكافئاً بقرياً ≈ 740 كجم روث يومياً؛ أحمال تقديرية 6,300 kWh/يوم وشمس ~20,000 kWh/يوم وبطارية/غاز احتياطيان.",
    limits: "لا يحسب سعات بطاريات دقيقة ولا فقد التوزيع؛ حالة الليل/التخزين تقديرية وتعتمد على الأحمال اللحظية.", source: "FAO, Livestock's Long Shadow (2006) — https://www.fao.org/4/a0701e/a0701e00.htm ؛ U.S. DOE, Solar Photovoltaic Technology Basics — https://www.energy.gov/eere/solar/solar-photovoltaic-technology-basics",
  },
  FarmResidentsSim: {
    name: "سكان المزرعة", purpose: "يعرض سبع وحدات حيوانية ووظائفها في الحلقة.",
    units: "كجم روث/رأس/يوم، % بروتين", assumptions: "قيم إرشادية لأنواع الحيوانات ومخرجاتها.",
    limits: "لا يحسب العلف ولا الماء ولا الرعاية الفعلية.", source: "FAO, Livestock's Long Shadow (2006) — https://www.fao.org/4/a0701e/a0701e00.htm",
  },
  PlantLayersSim: {
    name: "الطبقات النباتية", purpose: "يصنف النبات في أربع طبقات حسب الوظيفة والظل.",
    units: "طبقات ووظائف (مؤشر نسبي)", assumptions: "تصنيف تعليمي مبسط للطبقات الشجرية والسفلية.",
    limits: "لا يحسب المنافسة ولا الإنتاج الكمي ولا الدورة.", source: "Brady & Weil, The Nature and Properties of Soils",
  },
  CircularSymphonySim: {
    name: "السمفونية الدائرية", purpose: "يربط مخلفات المزرعة واليرقات والدجاج والأشجار في حلقة.",
    units: "مراحل تدفق نسبية %", assumptions: "التدفقات متسلسلة ونسبها توضيحية.",
    limits: "لا يحسب الفواقد ولا الطاقة ولا الجدوى.", source: "FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf",
  },
  FarmHealthSim: {
    name: "صحة المزرعة", purpose: "لعبة تشخيص الآفات واختيار العلاج الوقائي المناسب.",
    units: "نقاط ونسبة حماية %", assumptions: "قائمة آفات محدودة وإجابات تدريبية.",
    limits: "لا يمثل تشخيصاً حقلياً ولا جرعات مبيدات.", source: "UC IPM Pest Management Guidelines — https://ipm.ucanr.edu/agriculture/",
  },
  AiBrainSim: {
    name: "العقل الرقمي", purpose: "يعرض مساعداً محلياً لجدولة الري وقراءة تنبيهات المزرعة.",
    units: "توضيحي (بلا وحدات)", assumptions: "سجلات وتحليلات نصية ثابتة تمثل عمل النظام.",
    limits: "لا يتصل فعلياً بمستشعرات ولا ينفذ أوامر حقيقية.", source: "FAO, E-agriculture in Action (2017) — https://www.fao.org/3/i8302e/i8302e.pdf",
  },
  RevenueFaucetsSim: {
    name: "حنفيات الإيراد", purpose: "يعرض خمسة مصادر دخل ومقاومتها لانهيار سوق واحد.",
    units: "مستوى إيراد نسبي %", assumptions: "أسهم الإيراد وتأثير الصدمة توضيحيان.",
    limits: "لا يحسب التكاليف ولا الضرائب ولا التمويل.", source: "FAO, FAOSTAT — https://www.fao.org/faostat/en/",
  },
  ChillingHoursSim: {
    name: "ساعات البرودة", purpose: "يتراكم ساعات البرودة ويقارنها بعتبة 800 ساعة (مثال صنف عالي البرودة).",
    units: "ساعة برودة، يوم", assumptions: "نموذج بسيط: يحسب الساعات تحت 7.2°م (من 0 إلى 7.2°م)؛ المحاكي لا يختار صنفاً بل يعرض عتبة ثابتة 800 ساعة ومعدل تراكم تقريبي 8–12 ساعة/يوم شتاءً.",
    limits: "لا يمثل Utah أو Dynamic ولا ضرر الصقيع ولا فروق الأصناف (بعض الأصناف مثل Gala ~400–700 ساعة).", source: "Luedeling (2012), Scientia Horticulturae",
  },
  VPDSimulator: {
    name: "عجز الضغط البخاري", purpose: "يحسب VPD من الحرارة والرطوبة ويصف نطاقه.",
    units: "°م، رطوبة %، kPa", assumptions: "معادلة تيتنس وحرارة ورقة مساوية للهواء.",
    limits: "النطاق الأمثل يختلف بالمحصول والضوء والمرحلة.", source: "FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm",
  },
  RubiscoEngine: {
    name: "Rubisco: C3 مقابل C4", purpose: "يقارن كفاءة C3 وC4 وتأثرها بالحرارة والتنفس الضوئي.",
    units: "°م، كفاءة نسبية %", assumptions: "منحنيان تقريبيان لنباتين نموذجيين.",
    limits: "لا يمثل CO₂ ولا الإضاءة ولا الماء ولا الصنف.", source: "Sage & Kubien (2007), Plant, Cell & Environment",
  },
  EtcWeatherSim: {
    name: "ETo وETc", purpose: "يحسب ETo ثم ETc بـ Kc ويقارن المخزون المائي بعتبة MAD.",
    units: "مم/يوم، لتر/هكتار، °م، %", assumptions: "FAO-56 مبسط؛ 1 مم على هكتار = 10 م³ = 10,000 لتر؛ وعند بلوغ MAD (50%) يفتح النظام المحبس تلقائياً ويعيد الملء للسعة الحقلية.",
    limits: "لا يمثل خصائص التربة ولا كفاءة الري ولا الصرف؛ ETo عند أطراف المدخلات القصوى قد يخرج عن مدى FAO-56.", source: "FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm",
  },
  HydroponicNFT: {
    name: "الزراعة المائية NFT", purpose: "يوازن DO وEC والحرارة والجريان لنظام الغشاء المغذي.",
    units: "°م، dS/m (mS/cm)، mg/L، جريان %", assumptions: "ذوبانية/تشبع O₂ دالة للحرارة والملوحة (≈9.1/8.3/7.0 mg/L عند 20/25/35°م في العذب)؛ الجريان/التهوية يحددان الاقتراب من التشبع. EC: 1.5–2.5 للخس و2.5–4.0 للطماطم، والحرارة المثالية 20–24°م مع خطر إجهاد فوق 26°م.",
    limits: "لا يحسب استهلاك المغذيات ولا الترسبات الحيوية ولا فروق الأنواع الدقيقة؛ الحد الأدنى المقبول DO ≈4 mg/L والمثالي 6–8 mg/L تقديريان.", source: "Sonneveld & Voogt, Plant Nutrition of Greenhouse Crops",
  },
  FoliarStomata: {
    name: "التسميد الورقي", purpose: "يربط ملاءمة الرش بالحرارة والرطوبة وبخسارة الرش الفاشل.",
    units: "°م، %، عدد رشّات، دولار", assumptions: "الرش في ظروف مناسبة غالباً يُمتص والفاشل يُهدر؛ الظروف المناسبة تقريباً حرارة <30–32°م ورطوبة >60% نهاراً، وغير مناسبة فوق 35°م أو تحت 40% رطوبة.",
    limits: "يفترض ضوءاً نهاريّاً ولا يمثل تركيب المحلول ولا امتصاص الكيوتيكل الكمي؛ الحالة مؤشر ملاءمة تقريبي لا قياس ثغور.", source: "Fernández, Sotiropoulos & Brown (2013), Foliar Fertilization (IFA)",
  },
  TensiometerSim: {
    name: "التنسيومتر", purpose: "يحول رطوبة التربة إلى شد تقريبي بـ kPa ويصنف الإجهاد.",
    units: "رطوبة %، kPa", assumptions: "علاقة خطية تقريبية وحدود الفصل: 0–10 مشبع، 10–30 رطوبة ميسّرة، 30–60 بداية إجهاد، 60–80 إجهاد واضح، >80 شديد جداً وخارج نطاق الجهاز العملي (~85 kPa).",
    limits: "العلاقة تعتمد على نسيج التربة ولا يقيس الملوحة ولا يصل إلى نقطة الذبول الدائم (~1500 kPa).", source: "FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm",
  },
  GDDPestRadar: {
    name: "رادار الآفات", purpose: "يجمع درجات النمو اليومية ويقارنها بعتبة فقس فراشة التفاح.",
    units: "°م، درجة-يوم", assumptions: "قاعدة 10°م، حد أعلى 31°م، عتبة 250 DD.",
    limits: "لا يمثل biofix الفعلي ولا ضغط الآفة ولا الرش.", source: "UC IPM Pest Management Guidelines: Apple",
  },
  SourceSinkBalance: {
    name: "ميزانية الكربون", purpose: "يعرض نسبة الأوراق إلى الثمار مقابل قاعدة التفاح الإرشادية.",
    units: "أوراق، ثمار، أوراق/ثمرة", assumptions: "كل ورقة تنتج وحدات سكر نسبية متساوية.",
    limits: "لا يمثل Brix ولا المصادر الأخرى ولا الصنف.", source: "Lakso & Goffinet (eds.), Apple Tree Physiology",
  },
  YieldEstimator: {
    name: "تقدير غلة الزيت", purpose: "يحسب زيت الزيتون واللترات والإيراد حسب مرحلة الحصاد.",
    units: "كغ/طن، %، لتر، دولار", assumptions: "rendement % من الوزن الطازج وكثافة 0.915 كغ/ل.",
    limits: "أسعار وجودة وسلامة الثمار توضيحية لا تنبؤ سوق.", source: "International Olive Council, World Olive Oil Figures",
  },
  BreakEvenChart: {
    name: "نقطة التعادل", purpose: "يحسب كمية التعادل من التكاليف الثابتة والمتغيرة والسعر.",
    units: "دولار، وحدة، سنة", assumptions: "نموذج سنوي أحادي المنتج وهامش مساهمة ثابت.",
    limits: "لا يمثل سنوات عدم الإثمار ولا التمويل ولا الضرائب.", source: "Kay, Edwards & Duffy, Farm Management",
  },
  ColdChainSim: {
    name: "سلسلة التبريد", purpose: "يربط الحرارة والرطوبة وCA والإيثيلين بجودة التفاح ومدته.",
    units: "°م، %، أيام، جودة %", assumptions: "Q10 ≈ 2.5 للتنفس (نطاق شائع 2–3 لكل +10°م)، والتفاح المثالي 0–2°م (الهدف 1°م)؛ CA: O₂ 1–2% وCO₂ 1–3%.",
    limits: "لا يمثل أمراض التخزين ولا أصنافاً أخرى ولا فقد الماء.", source: "USDA Agriculture Handbook 66",
  },
  DroneNdviSim: {
    name: "مسح الطائرة وNDVI", purpose: "يقارن الرؤية المرئية بخرائط NDVI ونشر المرض دون تدخل.",
    units: "مؤشر NDVI نسبي، أيام إهمال", assumptions: "NDVI مرتبط بشدة الإجهاد في نموذج توضيحي.",
    limits: "لا يمثل معايرة إشعاعية ولا SAVI/NDRE ولا إنتاجاً كمياً.", source: "Rouse et al. (1974), ERTS Symposium Proceedings",
  },
  AiSortingSim: {
    name: "الفرز الذكي", purpose: "يوازن صرامة الفرز بين تسرب الفاسد وهدر السليم.",
    units: "صرامة 0–100%، نسب جودة/هدر", assumptions: "علاقة عكسية مبسطة بين الصرامة ونوعي الخطأ.",
    limits: "لا يمثل دقة نموذج حقيقي ولا سرعة خط الإنتاج.", source: "Kamilaris & Prenafeta-Boldú (2018), Computers and Electronics in Agriculture",
  },
  TractorCompactionSim: {
    name: "انضغاط التربة", purpose: "يعرض أثر الوزن والرطوبة وعرض الإطار على الانضغاط والهاردبان.",
    units: "طن، مؤشر انضغاط %، سم", assumptions: "التربة الرطبة والأحمال الأثقل تزيد الانضغاط.",
    limits: "لا يحسب ضغط التلامس بدقة ولا الرحلات المتكررة.", source: "Hamza & Anderson (2005), Soil and Tillage Research",
  },
  CenterPivotSim: {
    name: "الري المحوري", purpose: "يقارن فوهات موحدة أو متدرجة لتحقيق عمق ري متساوٍ.",
    units: "%، مم/رشة، معامل انتظام %", assumptions: "العمق يتناسب مع المساحة الحلقية ويتغير بالسرعة.",
    limits: "لا يحسب الرياح ولا التبخر ولا هندسة الذراع الحقيقية.", source: "Keller & Bliesner, Sprinkle and Trickle Irrigation",
  },
  AeroponicLightSim: {
    name: "الإضاءة الهوائية", purpose: "يربط نسب الأحمر والأزرق والأحمر البعيد ورش الضباب بالنمو.",
    units: "% ألوان، دقيقة رش", assumptions: "نطاقات نسب لونية توضيحية: أحمر/أزرق بنحو 60:40 وفوق البنفسجي البعيد ~10–20% من إجمالي الفوتونات؛ شرائح المحاكي نسب مستقلة تقريبية.",
    limits: "لا يمثل DLI ولا PPFD ولا استهلاك الطاقة ولا زمن الجفاف الحقيقي بالدقائق.", source: "Taiz & Zeiger, Plant Physiology and Development",
  },
  SwarmWeederSim: {
    name: "سرب إزالة الأعشاب", purpose: "يحاكي مسح روبوتات بالليزر ونجاح القتل وحرق المحصول.",
    units: "% ثقة، دورات، نباتات", assumptions: "الليزر يستهدف بناءً على ثقة النموذج فقط؛ النجاح يتطلب إزالة كل الأعشاب دون حرق محصول، وعتبة عالية 95–99%+ أو تحقق بمرحلتين.",
    limits: "لا يمثل شكل الأعشاب ولا سلامة الليزر (IEC 60825-1) ولا زمن المعالجة؛ النموذج احتمالي تعليمي.", source: "Duckett et al. (2018), Agricultural Robotics",
  },
  VrtSprayerSim: {
    name: "الرش المتغير", purpose: "يقارن الرش التقليدي الأعمى بالرش حسب خريطة الإجهاد.",
    units: "معدل %، وفر نسبي %", assumptions: "مناطق الخريطة تعكس حاجة حقيقية للرش.",
    limits: "لا يحسب معايرة الفوهات ولا انجراف الرذاذ.", source: "Sishodia, Ray & Singh (2020), Remote Sensing",
  },
  AcousticWeevilSim: {
    name: "الاستماع الصوتي للسوسة", purpose: "يعرض تمييز نمط مضغ السوسة عن الضوضاء بفلتر.",
    units: "قوة إشارة %، كشف نعم/لا", assumptions: "نمط مضغ منتظم قابل للتمييز بعد الفلترة.",
    limits: "لا يحسب المسافة ولا الضوضاء الحقلية ولا نوع الحشرة.", source: "FAO, Red Palm Weevil: Guidelines on Management Practices — https://www.fao.org/3/i8346en/i8346en.pdf",
  },
  AquaponicsCycleSim: {
    name: "الأكوابونيك", purpose: "يوازن علف الأسماك والنباتات والحرارة والدورة النتروجينية.",
    units: "كجم/يوم، °م، مؤشرات نسبية % (أمونيا/نتريت/نترات/DO)", assumptions: "دورة أمونيا→نتريت→نترات مبسطة مع حدود إنذار/خطر نسبية للأمونيا والنتريت والأكسجين وpH والحرارة؛ التغذية الزائدة قد تصل إلى حالة حرجة.",
    limits: "لا يمثل الأنواع الحقيقية ولا التكاثر ولا المكمّلات التفصيلية؛ العتبات مؤشرات نموذجية لا تراكيز mg/L.", source: "FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf",
  },
  MycorrhizaeNetworkSim: {
    name: "شبكة الميكورايزا", purpose: "يعرض أثر الحراثة والغطاء والكمبوست على الشبكة والتكلفة.",
    units: "أشهر، €/هكتار، مكاسب نسبية %", assumptions: "قطع الشبكة بالحراثة وعودتها التدريجية بالغطاء والكمبوست؛ هامش محصول توضيحي 2000€/هكتار وتكلفة سماد 50+10€.",
    limits: "لا يمثل أنواع الفطر ولا التربة الحقيقية ولا الأثر الكمي؛ مدة التعافي تقديرية ومحدودة بالأشهر المعروضة.", source: "Thirkell et al. (2017), New Phytologist",
  },
  ExportCustomsSim: {
    name: "المتبقيات والتصدير", purpose: "يوازن اضمحلال المبيد مع MRL وPHI والقرار الجمركي.",
    units: "ppm، أيام، €", assumptions: "اضمحلال أُسّي تقريبي ومطر وإعادة رش يضيفان متبقيات؛ الحد الافتراضي 0.01 mg/kg للمواد غير المصرح بها (لائحة 396/2005)، وPHI شرط مستقل عن MRL.",
    limits: "جدول المبيدات توضيحي ولا يمثل جميع المبيدات ولا قواعد كل دولة؛ الفحص للمتبقيات وPHI فقط ولا يحكم على قانونية تسجيل المبيد في السوق الهدف.", source: "EU Regulation 396/2005 & EU Pesticides Database — https://eur-lex.europa.eu/eli/reg/2005/396/oj",
  },
  ValueAdditionRoiSim: {
    name: "القيمة المضافة والعائد", purpose: "يحسب الإيراد والتكلفة والربح والعائد من مراحل التصنيع.",
    units: "€/د.ت، نسب ROI %", assumptions: "قيم المراحل والأسواق توضيحية قابلة للتغيير بالعملة؛ الربح والتكلفة لكل وحدة والتكاليف الثابتة (~100€) تظهر في حساب التعادل.",
    limits: "لا يمثل ضرائب ولا تمويلاً ولا طلب سوق حقيقياً؛ احسب التكاليف الثابتة على دفعة/حجم إنتاج قبل قرار الاستثمار.", source: "FAO, FAOSTAT — https://www.fao.org/faostat/en/",
  },
  AgrivoltaicSim: {
    name: "الزراعة الكهروضوئية", purpose: "يعرض أثر الظل وتبريد الألواح على النبات والكهرباء.",
    units: "°م، درجة ميل، % صحة وكفاءة", assumptions: "تبريد وظل توضيحيان يعتمدان على الميل والحرارة.",
    limits: "لا يحسب الموقع والظل الفصلي ولا المحصول النوعي.", source: "Barron-Gafford et al. (2019), Nature Sustainability",
  },
  CarbonCreditSim: {
    name: "أرصدة الكربون", purpose: "يقارن تخزين الكربون في الحراثة وعدمها والمحاصيل الغطائية.",
    units: "tCO₂e/هكتار/سنة، tCO₂e، % SOC", assumptions: "100 هكتار وعمق 0–30 سم؛ SOC أولي 1.5% وسعر 15$/طن؛ المعدل الواقعي شبه الجاف 0.2–1 tCO₂e/هكتار/سنة (20–100 طن/سنة لـ100 هكتار).",
    limits: "لا يمثل الإضافية ولا الدوام ولا الاحتياطي ولا MRV؛ التغير السنوي في المحاكي تعليمي وقد يخرج عن نطاق 0.2–1.", source: "IPCC (2019), Climate Change and Land؛ FAO, Recarbonizing Global Soils (2021) — https://www.fao.org/3/cb6389en/cb6389en.pdf",
  },
  BlockchainQrSim: {
    name: "تتبع البلوكشين", purpose: "يعرض سلامة سجل الشحنة وكشف التلاعب بالهاش.",
    units: "$/لتر، أحداث سلسلة", assumptions: "البيانات المدخلة صادقة والهاش يربط الكتل.",
    limits: "لا يحل مشكلة أوراكل ولا يثبت العضوية بنفسه.", source: "GS1, EPCIS Standard",
  },
  BiosalineSim: {
    name: "الزراعة الملحية", purpose: "يعرض استجابة الغلة للملوحة ومعامل الغسيل المطلوب.",
    units: "dS/m، غلة نسبية %، معامل غسيل %", assumptions: "منحنيات FAO-29 الخطية: طماطم عتبة 2.5 (انحدار 9.9%) وكينوا ~8 (5.2%) والساليكورنيا ~25 تقديرية؛ الغسيل الأساسي 2% والفعلي 15%، والعلاقة ECe = ECw(1+1/LF)/5.",
    limits: "لا يمثل الأملاح النوعية ولا الصرف ولا الساليكورنيا بدقة؛ ECe قد تنخفض تحت ECw عند LF>25% لكنها لا تصل للصفر، وطلب LF>100% يعني عملياً عدم إمكانية بلوغ العتبة بهذا الماء.", source: "FAO-29 (Ayers & Westcot, 1985) — https://www.fao.org/4/t0234e/T0234E00.htm",
  },
  BathymetrySim: {
    name: "التضاريس البحرية", purpose: "يعرض أثر المد والتضاريس على توزيع الأسماك ونشاطها.",
    units: "مد نسبي %، منطقة", assumptions: "المد يغمر مناطق جديدة وتجمع الأسماك حسب النمط والتضاريس؛ الحركة توضيحية.",
    limits: "لا يمثل خريطة موقع حقيقية ولا توقيت مد محلي ولا توزيع أنواع دقيقاً.", source: "NOAA, Tides & Currents — https://tidesandcurrents.noaa.gov/ ؛ FishBase (Froese & Pauly, eds.) — https://www.fishbase.se/",
  },
  SolunarWeatherSim: {
    name: "الطقس والصيد", purpose: "يجمع الضغط والرياح والسحاب وحرارة الماء ونوع السمك.",
    units: "hPa، كم/س، °م، % سولونار", assumptions: "اتجاه الضغط والرياح ونطاق حرارة النوع يحدد التقييم؛ النطاقات حرارية تقريبية للنوع والمنطقة (كنعد المتوسط Seriola dumerili مقابل كنعد الخليج Scomberomorus commerson).",
    limits: "تقدير تقليدي إرشادي ولا يتنبأ بالصيد يقيناً؛ السولونار غير مثبت علمياً ولا يعوض قياس الضغط أو السلامة البحرية.", source: "WMO, Guide to Marine Meteorological Services — https://library.wmo.int/records/item/54487-guide-to-marine-meteorological-services ؛ FishBase (Froese & Pauly, eds.) — https://www.fishbase.se/",
  },
  PolarizedGlassesSim: {
    name: "النظارات المستقطبة", purpose: "يعرض أثر النظارة المستقطبة على الوهج والرؤية تحت الماء.",
    units: "ارتفاع الشمس °، وضوح نسبي %", assumptions: "استقطاب الضوء المنعكس عن الماء يبلغ ذروته قرب زاوية بروستر (~53° عن العمود، أي ارتفاع شمس ~37°).",
    limits: "لا يمثل نوع العدسة ولا حالة البحر ولا اتجاه الشمس.", source: "Hecht, Optics (5th ed.), Pearson",
  },
  MarineKnotsSim: {
    name: "عقدة الصيد الطرفية", purpose: "يعرض خطوات عقدة الكلينش المحسنة واختبار شدها.",
    units: "خطوات، مؤشر إحكام %", assumptions: "اتباع الخطوات والشد وسلامة الخيط يحددان الجودة.",
    limits: "لا يمثل عقدة بالومار ولا ربطات المرساة الثقيلة.", source: "C. W. Ashley, The Ashley Book of Knots (1944)",
  },
};
