export type ConfidenceLevel = "scientific" | "illustrative" | "field";

export interface ChapterNote {
  confidence: ConfidenceLevel;
  assumptions?: string;
  sources: string[];
}

/**
 * Scientific provenance per chapter. "scientific" = established concepts,
 * "illustrative" = simplified teaching models/examples, "field" = local or observational rules.
 */
export const CHAPTER_NOTES: Record<string, ChapterNote> = {
  "book-01-nature-logic/chapter01": {
    confidence: "illustrative",
    assumptions: "مستويات الماء والضغط مؤشرات نسبية (0–100) لا قياسات ضغط خلية.",
    sources: ["Taiz & Zeiger, Plant Physiology and Development", "Nobel, Physicochemical and Environmental Plant Physiology"],
  },
  "book-01-nature-logic/chapter02": {
    confidence: "scientific",
    assumptions: "مؤشر الملوحة نسبي (0–100) بدل تركيزات ppm أو EC حقيقية.",
    sources: ["Taiz & Zeiger, Plant Physiology and Development", "FAO-29 (Ayers & Westcot, 1985) — https://www.fao.org/4/t0234e/T0234E00.htm"],
  },
  "book-01-nature-logic/chapter03": {
    confidence: "scientific",
    assumptions: "VPD ومعدل النتح نموذج مبسط؛ التشبع عند رطوبة قريبة من 100%.",
    sources: ["Taiz & Zeiger, Plant Physiology and Development", "FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm"],
  },
  "book-01-nature-logic/chapter04": {
    confidence: "scientific",
    assumptions: "شدة الضوء والماء مؤشرات نسبية، وCO₂ ppm مقابل نحو 420 ppm في الهواء المحيط.",
    sources: ["Taiz & Zeiger, Plant Physiology and Development", "Farquhar, von Caemmerer & Berry (1980), Planta"],
  },
  "book-01-nature-logic/chapter05": {
    confidence: "scientific",
    assumptions: "مستوى N مؤشر نسبي 0–100، وصورة NH₄/NO₃ مختزلة إلى pH والغسيل فقط.",
    sources: ["Havlin et al., Soil Fertility and Fertilizers", "Brady & Weil, The Nature and Properties of Soils"],
  },
  "book-01-nature-logic/chapter06": {
    confidence: "scientific",
    assumptions: "مستوى P مؤشر نسبي، والعلاقة بالطاقة والجذور وصفية غير كمية.",
    sources: ["Havlin et al., Soil Fertility and Fertilizers", "Vance, Uhde-Stone & Allan (2003), New Phytologist"],
  },
  "book-01-nature-logic/chapter07": {
    confidence: "scientific",
    assumptions: "مستوى K مؤشر نسبي 0–100؛ الزيادات المئوية توضيحية ولا تتنبأ بغلة.",
    sources: ["Havlin et al., Soil Fertility and Fertilizers", "Marschner's Mineral Nutrition of Higher Plants"],
  },
  "book-01-nature-logic/chapter08": {
    confidence: "scientific",
    assumptions: "منحنيات الرمل/الطين والسعة الحقلية مبسطة لأمثلة تعليمية.",
    sources: ["Brady & Weil, The Nature and Properties of Soils", "USDA NRCS Soil Survey Manual"],
  },
  "book-01-nature-logic/chapter09": {
    confidence: "scientific",
    assumptions: "منحنيات توفر العناصر تقريبية ولا يوجد pH تكون فيه جميع العناصر 100%؛ النطاق الأمثل لمعظم المحاصيل نحو 6.0–7.0.",
    sources: ["Havlin et al., Soil Fertility and Fertilizers", "Brady & Weil, The Nature and Properties of Soils"],
  },
  "book-01-nature-logic/chapter10": {
    confidence: "illustrative",
    assumptions: "تصنيف الفطر والبكتيريا والحشرة تشخيصي مبسط ويحتاج تأكيداً مخبرياً.",
    sources: ["Agrios, Plant Pathology", "UC IPM Pest Management Guidelines — https://ipm.ucanr.edu/agriculture/"],
  },
  "book-01-nature-logic/chapter11": {
    confidence: "scientific",
    assumptions: "عدد الفروع وتوقيتها بعد التقليم مؤشرات توضيحية تختلف بالصنف والعمر.",
    sources: ["Taiz & Zeiger, Plant Physiology and Development", "Gilman, An Illustrated Guide to Pruning"],
  },
  "book-01-nature-logic/chapter12": {
    confidence: "illustrative",
    assumptions: "أسعار وإنتاج وأرقام الربح أمثلة حسابية توضيحية لا بيانات سوق.",
    sources: ["Kader, Postharvest Technology of Horticultural Crops", "USDA Agriculture Handbook 66"],
  },

  "book-02-science-toolbox/chapter01": {
    confidence: "scientific",
    assumptions: "نموذج الليغو تمثيل تعليمي مبسط للذرات والروابط.",
    sources: ["OpenStax, Chemistry 2e — https://openstax.org/details/books/chemistry-2e"],
  },
  "book-02-science-toolbox/chapter02": {
    confidence: "scientific",
    assumptions: "شدة الالتصاق والغسيل مؤشرات نسبية، وCEC يصنف نوعياً لا رقمياً.",
    sources: ["Brady & Weil, The Nature and Properties of Soils", "OpenStax, Chemistry 2e — https://openstax.org/details/books/chemistry-2e"],
  },
  "book-02-science-toolbox/chapter03": {
    confidence: "scientific",
    assumptions: "قيم الذوبان والتشبع أمثلة توضيحية لا جدول ذوبان قياسياً.",
    sources: ["OpenStax, Chemistry 2e — https://openstax.org/details/books/chemistry-2e"],
  },
  "book-02-science-toolbox/chapter04": {
    confidence: "scientific",
    assumptions: "فرق الضغط والحركة يعرضان نسبياً دون قيم ضغط مطلقة.",
    sources: ["Çengel & Cimbala, Fluid Mechanics: Fundamentals and Applications"],
  },
  "book-02-science-toolbox/chapter05": {
    confidence: "scientific",
    assumptions: "القطر والسرعة والجريان منحنيات نسبية وفق مبدأ الاستمرارية.",
    sources: ["Çengel & Cimbala, Fluid Mechanics: Fundamentals and Applications"],
  },
  "book-02-science-toolbox/chapter06": {
    confidence: "scientific",
    assumptions: "تغيرات الطور عند الضغط الجوي القياسي: 0°م للانصهار و100°م للغليان.",
    sources: ["NIST Chemistry WebBook — https://webbook.nist.gov/chemistry/", "Çengel & Boles, Thermodynamics: An Engineering Approach"],
  },
  "book-02-science-toolbox/chapter07": {
    confidence: "scientific",
    assumptions: "شدة الطيف نسبية ونطاقات nm تقريبية؛ الاستجابة تختلف بالمحصول والطيف الكامل.",
    sources: ["Taiz & Zeiger, Plant Physiology and Development", "McCree (1972), Agricultural Meteorology"],
  },
  "book-02-science-toolbox/chapter08": {
    confidence: "scientific",
    assumptions: "تبادل الحرارة تقريبي أحادي البعد ولا يمثل ميزانية طاقة دفيئة كاملة.",
    sources: ["Incropera et al., Fundamentals of Heat and Mass Transfer"],
  },
  "book-02-science-toolbox/chapter09": {
    confidence: "scientific",
    assumptions: "الكفاءة الضوئية الحقلية نحو 1–2% وحدّها النظري نحو 4.6–6%.",
    sources: ["Zhu, Long & Ort (2008), Current Opinion in Biotechnology", "Taiz & Zeiger, Plant Physiology and Development"],
  },
  "book-02-science-toolbox/chapter10": {
    confidence: "scientific",
    assumptions: "أمثلة المسافات والكثافات حسابية ولا تراعي الأشكال غير المنتظمة.",
    sources: ["FAO, Irrigation Water Management (Training Manual 5)"],
  },
  "book-02-science-toolbox/chapter11": {
    confidence: "scientific",
    assumptions: "حجم الخزان = الطول×العرض×العمق دون خصم الحجم الميت أو ميل الجدران.",
    sources: ["FAO, Irrigation Water Management (Training Manual 5)"],
  },
  "book-02-science-toolbox/chapter12": {
    confidence: "scientific",
    assumptions: "القاعدة الثلاثية تحسب الجرعة للماء الكلي دون تصحيح تركيز المنتج التجاري.",
    sources: ["UC IPM Pest Management Guidelines — https://ipm.ucanr.edu/agriculture/", "FAO, International Code of Conduct on Pesticide Management — https://www.fao.org/pest-and-pesticide-management/en/"],
  },
  "book-02-science-toolbox/chapter13": {
    confidence: "scientific",
    assumptions: "أعداد الميكروبات ومؤشر التوازن نسبية ولا تمثل تعداداً مطلقاً.",
    sources: ["Madigan et al., Brock Biology of Microorganisms", "Brady & Weil, The Nature and Properties of Soils"],
  },
  "book-02-science-toolbox/chapter14": {
    confidence: "illustrative",
    assumptions: "الصفات أحادية المورث ومبسطة؛ النسل من النوع نفسه لا أنواع فواكه أخرى.",
    sources: ["Klug et al., Concepts of Genetics"],
  },
  "book-02-science-toolbox/chapter15": {
    confidence: "scientific",
    assumptions: "بُنّي:أخضر 2–3:1 حجماً يقابل C:N نحو 25–30:1 لخليط الكمبوست.",
    sources: ["FAO, On-farm Composting Methods (Misra et al., 2003) — https://www.fao.org/3/y5104e/y5104e00.htm"],
  },

  "book-03-systems-engineering/chapter01": {
    confidence: "scientific",
    assumptions: "ساعات البرودة نموذج بسيط (من 0 إلى 7.2°م، أي أقل من 7.2°م)؛ 800 ساعة مثال لصنف عالي البرودة لا قاعدة لكل الأصناف، والأصناف تختلف وقد تحتاج نماذج Utah أو Dynamic.",
    sources: ["Luedeling (2012), Scientia Horticulturae", "UC ANR, Fruit Tree Chilling Models"],
  },
  "book-03-systems-engineering/chapter02": {
    confidence: "scientific",
    assumptions: "VPD محسوب من الحرارة والرطوبة، ونطاق 0.8–1.2 kPa مرجع عام يختلف بالمحصول والمرحلة.",
    sources: ["FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm", "Taiz & Zeiger, Plant Physiology and Development"],
  },
  "book-03-systems-engineering/chapter03": {
    confidence: "scientific",
    assumptions: "التنفس الضوئي مستمر في C3 ويتفاقم بالحرارة ونقص CO₂ الداخلي؛ أرقام C4 توضيحية.",
    sources: ["Taiz & Zeiger, Plant Physiology and Development", "Sage & Kubien (2007), Plant, Cell & Environment"],
  },
  "book-03-systems-engineering/chapter04": {
    confidence: "scientific",
    assumptions: "ETo وفق تبسيط FAO-56 وKc أمثلة عامة؛ 1 مم على هكتار = 10 م³ = 10,000 لتر.",
    sources: ["FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm", "FAO-29 (Ayers & Westcot, 1985) — https://www.fao.org/4/t0234e/T0234E00.htm"],
  },
  "book-03-systems-engineering/chapter05": {
    confidence: "scientific",
    assumptions: "نطاقات EC (1.5–2.5 خس، 2.5–4 طماطم) وحرارة الماء 20–24°م (إجهاد فوق 26°م) وpH 5.5–6.5؛ DO لا يقل عن 4 mg/L والمثالي 6–8، وتشبع O₂ في العذب ≈9.1/8.3/7.0 mg/L عند 20/25/35°م.",
    sources: ["Resh, Hydroponic Food Production", "Sonneveld & Voogt, Plant Nutrition of Greenhouse Crops"],
  },
  "book-03-systems-engineering/chapter06": {
    confidence: "scientific",
    assumptions: "الظروف المناسبة للرش غالباً أقل من 30–32°م ورطوبة >60%، وغير مناسبة فوق 35°م أو تحت 40%؛ العتبات توضيحية والامتصاص يحدث عبر الكيوتيكل والمسامات أيضاً.",
    sources: ["Marschner's Mineral Nutrition of Higher Plants", "Fernández, Sotiropoulos & Brown (2013), Foliar Fertilization: Scientific Principles and Field Practices (IFA)"],
  },
  "book-03-systems-engineering/chapter07": {
    confidence: "scientific",
    assumptions: "قراءة kPa تقريبية: 0–10 مشبع، 10–30 رطوبة ميسّرة، 30–60 بداية إجهاد، 60–80 إجهاد واضح، >80 شديد جداً؛ الذبول الدائم نحو 1500 kPa لا 80 kPa، والتينسيومتر محدود عملياً نحو 85 kPa.",
    sources: ["FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm", "Brady & Weil, The Nature and Properties of Soils"],
  },
  "book-03-systems-engineering/chapter08": {
    confidence: "scientific",
    assumptions: "نموذج UC IPM لفراشة ثمار التفاح: قاعدة 10°م وحد أعلى 31°م و250 درجة-يوم لأول رشة.",
    sources: ["UC IPM Pest Management Guidelines: Apple", "McMaster & Wilhelm (1997), Agricultural and Forest Meteorology"],
  },
  "book-03-systems-engineering/chapter09": {
    confidence: "illustrative",
    assumptions: "قاعدة 40–50 ورقة/ثمرة تفاح إرشادية تقريبية وتختلف بالصنف والحمولة.",
    sources: ["Lakso & Goffinet (eds.), Apple Tree Physiology", "Taiz & Zeiger, Plant Physiology and Development"],
  },
  "book-03-systems-engineering/chapter10": {
    confidence: "illustrative",
    assumptions: "أمثلة الغلة والأسعار توضيحية؛ زيت الزيتون نحو 17% من الوزن الطازج وكثافته ~0.915 كغ/ل.",
    sources: ["International Olive Council, World Olive Oil Figures — https://www.internationaloliveoil.org/", "FAO, FAOSTAT — https://www.fao.org/faostat/en/"],
  },
  "book-03-systems-engineering/chapter11": {
    confidence: "scientific",
    assumptions: "التكاليف والأسعار أمثلة حسابية؛ التعادل سنوي ولا يساوي فترة استرداد رأس المال.",
    sources: ["Kay, Edwards & Duffy, Farm Management"],
  },
  "book-03-systems-engineering/chapter12": {
    confidence: "scientific",
    assumptions: "Q10≈2.5 للتنفس (النطاق الشائع 2–3 لكل +10°م)؛ تخزين CA (O₂ 1–2%، CO₂ 1–3%) يطيل العمر التخزيني.",
    sources: ["Kader, Postharvest Technology of Horticultural Crops", "USDA Agriculture Handbook 66"],
  },

  "book-04-hardware-ai/chapter01": {
    confidence: "illustrative",
    assumptions: "NDVI مشتق توضيحياً من RGB؛ NDVI الحقيقي يحتاج نطاقين ومعايرة إشعاعية.",
    sources: ["Rouse et al. (1974), ERTS Symposium Proceedings", "Sishodia, Ray & Singh (2020), Remote Sensing"],
  },
  "book-04-hardware-ai/chapter02": {
    confidence: "illustrative",
    assumptions: "سرعات الفرز وعدد الصور/الثانية أرقام توضيحية لا مواصفات أجهزة.",
    sources: ["Kamilaris & Prenafeta-Boldú (2018), Computers and Electronics in Agriculture"],
  },
  "book-04-hardware-ai/chapter03": {
    confidence: "scientific",
    assumptions: "وزن الجرار بالطن وعمق الهاردبان نحو 20–40 سم تقديري (قد يمتد حتى ~50 سم في حالات قصوى) ويتأثر بالرطوبة ونوع الإطار.",
    sources: ["Hamza & Anderson (2005), Soil and Tillage Research", "Brady & Weil, The Nature and Properties of Soils"],
  },
  "book-04-hardware-ai/chapter04": {
    confidence: "scientific",
    assumptions: "أمثلة نصف القطر هندسية: 500 م ≈ 78.5 هكتاراً، والتدفق يتناسب مع مربع قطر الفوهة.",
    sources: ["FAO, Irrigation Water Management (Training Manual 5)", "Keller & Bliesner, Sprinkle and Trickle Irrigation"],
  },
  "book-04-hardware-ai/chapter05": {
    confidence: "illustrative",
    assumptions: "أرقام الإنتاج والماء مثالية تفترض إضاءة صناعية وتكثيفاً؛ 1000 م² = 0.1 هكتار.",
    sources: ["Kozai, Niu & Takagaki, Plant Factory: An Indoor Vertical Farming System", "Zhu, Long & Ort (2008), Current Opinion in Biotechnology"],
  },
  "book-04-hardware-ai/chapter06": {
    confidence: "illustrative",
    assumptions: "دقة الليزر وعتبات الثقة غالباً 95–99%+ أو تحقق بمرحلتين؛ القيمة تُشتق من كلفة الخطأ (حرق المحصول مقابل ترك عشبة) لا من نسبة ثابتة.",
    sources: ["Duckett et al. (2018), Agricultural Robotics: The Future of Robotic Agriculture", "IEC 60825-1, Safety of Laser Products"],
  },
  "book-04-hardware-ai/chapter07": {
    confidence: "illustrative",
    assumptions: "نسب التوفير 10–30% تقديرية وتعتمد على تباين الحقل ومعايرة الخريطة.",
    sources: ["Sishodia, Ray & Singh (2020), Remote Sensing", "UC IPM Pest Management Guidelines — https://ipm.ucanr.edu/agriculture/"],
  },
  "book-04-hardware-ai/chapter08": {
    confidence: "field",
    assumptions: "ترددات نبض المضغ وتكلفة النظام أمثلة ميدانية تحتاج تحققاً؛ الكشف يحدد النخلة لا الحشرة.",
    sources: ["FAO, Red Palm Weevil: Guidelines on Management Practices — https://www.fao.org/3/i8346en/i8346en.pdf", "EPPO, Rhynchophorus ferrugineus (EPPO Code RHYPFE)"],
  },

  "book-05-ecosystems-export/chapter01": {
    confidence: "scientific",
    assumptions: "نسبة 1 كغ علف/م² تخص أحواض الوسائط؛ الحلقة شبه مغلقة وتحتاج مكمّلات وعلفاً خارجياً.",
    sources: ["FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf", "Rakocy et al., Aquaponics (SRAC Publication 454)"],
  },
  "book-05-ecosystems-export/chapter02": {
    confidence: "illustrative",
    assumptions: "مكاسب الميكورايزا والتكاليف أمثلة توضيحية مشروطة بالتربة والمحصول؛ المحاكي يستخدم هامش محصول توضيحي 2000€/هكتار وتكلفة سماد 50+10€، وليست أرقام سوق.",
    sources: ["Brady & Weil, The Nature and Properties of Soils", "Thirkell et al. (2017), New Phytologist"],
  },
  "book-05-ecosystems-export/chapter03": {
    confidence: "scientific",
    assumptions: "أمثلة MRL وPHI وفق EU 396/2005 وقاعدة المبيدات الأوروبية؛ انحلال المتبقيات أُسّي تقريبي.",
    sources: ["EU Regulation 396/2005 & EU Pesticides Database — https://eur-lex.europa.eu/eli/reg/2005/396/oj", "FAO/WHO, International Code of Conduct on Pesticide Management — https://www.fao.org/pest-and-pesticide-management/en/"],
  },
  "book-05-ecosystems-export/chapter04": {
    confidence: "illustrative",
    assumptions: "أسعار زيت الزيتون والتكاليف والربح أمثلة سوقية توضيحية بالدينار أو اليورو.",
    sources: ["International Olive Council, World Olive Oil Figures — https://www.internationaloliveoil.org/", "FAO, FAOSTAT — https://www.fao.org/faostat/en/"],
  },
  "book-05-ecosystems-export/chapter05": {
    confidence: "scientific",
    assumptions: "أمثلة خفض الحرارة وإنتاج الكهرباء مستندة إلى دراسات منشورة وتحتاج معايرة للموقع؛ الوحدة MWh/سنة.",
    sources: ["Barron-Gafford et al. (2019), Nature Sustainability", "Dupraz et al. (2011), Renewable and Sustainable Energy Reviews"],
  },
  "book-05-ecosystems-export/chapter06": {
    confidence: "scientific",
    assumptions: "معدلات 0.2–1 tCO₂e/هكتار/سنة، أي 20–100 طن CO₂e/سنة لـ100 هكتار (ليس مئات الأطنان)؛ أسعار الأرصدة توضيحية والوحدة طن CO₂e لا طن كربون.",
    sources: ["IPCC (2019), Climate Change and Land", "FAO, Recarbonizing Global Soils (2021) — https://www.fao.org/3/cb6389en/cb6389en.pdf"],
  },
  "book-05-ecosystems-export/chapter07": {
    confidence: "illustrative",
    assumptions: "البلوكشين يضمن سلامة السجل بعد الإدخال فقط؛ سعر 28.5$/لتر وسيناريو الرفض توضيحيان.",
    sources: ["GS1, EPCIS Standard", "EU Regulation 2023/1115 (EUDR) — https://eur-lex.europa.eu/eli/reg/2023/1115/oj"],
  },
  "book-05-ecosystems-export/chapter08": {
    confidence: "scientific",
    assumptions: "FAO-29 الخطي: طماطم عتبة 2.5 dS/m وخسارة ~10% لكل dS/m؛ الكينوا ~8 والساليكورنيا تقديرية.",
    sources: ["FAO-29 (Ayers & Westcot, 1985) — https://www.fao.org/4/t0234e/T0234E00.htm", "USDA-ARS Salinity Laboratory, Maas–Hoffman Model"],
  },

  "book-03-living-farm/chapter01": {
    confidence: "illustrative",
    assumptions: "أرقام إنتاج تصميمية لمزرعة 100 هكتار قابلة للمعايرة: 110 طن تمر، ~5 طن زيت زيتون، 300 طن خضر، 80 طن أسماك، ~10 طن دواجن، ~200 طن سماد؛ وأرصدة كربونية تقديرية 20–100 طن CO₂e/سنة (0.2–1 طن/هكتار/سنة) تحتاج MRV. ميزان الكتلة والعلف والطاقة تقريبي والمراجع أدناه مفاهيمية لا مصدر للأرقام.",
    sources: ["FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf", "FAO, Livestock's Long Shadow (2006) — https://www.fao.org/4/a0701e/a0701e00.htm", "FAO, Recarbonizing Global Soils (2021) — https://www.fao.org/3/cb6389en/cb6389en.pdf"],
  },
  "book-03-living-farm/chapter02": {
    confidence: "illustrative",
    assumptions: "أمثلة تقنية توضيحية (BIODAF، أكوابونيك، أرانب، تخمير) وليست أرقام جدوى أو تمويل؛ تختلف بالموقع والمدخلات.",
    sources: ["FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf", "FAO, The State of Food and Agriculture 2023 — https://www.fao.org/3/cc7724en/online/cc7724en.html"],
  },
  "book-03-living-farm/chapter03": {
    confidence: "field",
    assumptions: "زمن تكوّن التربة ومؤشرات الخصوبة تقديرات ميدانية تعليمية.",
    sources: ["FAO, Recarbonizing Global Soils (2021) — https://www.fao.org/3/cb6389en/cb6389en.pdf", "Brady & Weil, The Nature and Properties of Soils"],
  },
  "book-03-living-farm/chapter04": {
    confidence: "illustrative",
    assumptions: "ميزانية الطاقة والماء اليومية (بطارية 4 MWh، مضخات، مكثفات) أمثلة تصميمية تقديرية؛ الأحمال 6,300 kWh/يوم مع هامش حتى 7,000، والطاقة الشمسية ~20,000–25,000 kWh/يوم.",
    sources: ["FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm", "FAO, Livestock's Long Shadow (2006) — https://www.fao.org/4/a0701e/a0701e00.htm", "U.S. DOE, Solar Photovoltaic Technology Basics — https://www.energy.gov/eere/solar/solar-photovoltaic-technology-basics"],
  },
  "book-03-living-farm/chapter05": {
    confidence: "field",
    assumptions: "أعداد الحيوانات والروث (12–15 كجم/رأس/يوم) ومعدلات العلف تقديرات ميدانية.",
    sources: ["FAO, Livestock's Long Shadow (2006) — https://www.fao.org/4/a0701e/a0701e00.htm", "FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf"],
  },
  "book-03-living-farm/chapter06": {
    confidence: "field",
    assumptions: "طبقات النبات وأمثلة الإنتاج (سبيرولينا 60–70% بروتين وزناً جافاً) تقديرات ميدانية؛ الطبقات تصنيف تعليمي لا قاعدة ثابتة.",
    sources: ["Brady & Weil, The Nature and Properties of Soils", "FAO, A Review on Culture, Production and Use of Spirulina (Habib et al., 2008) — https://www.fao.org/3/i0424e/i0424e00.htm"],
  },
  "book-03-living-farm/chapter07": {
    confidence: "illustrative",
    assumptions: "تدفقات الحلقة (علف، سماد، غاز حيوي) توضيحية وشبه مغلقة لا مغلقة تماماً.",
    sources: ["FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf", "IPCC (2019), Climate Change and Land"],
  },
  "book-03-living-farm/chapter08": {
    confidence: "field",
    assumptions: "وصفات المناعة والمستخلصات النباتية ملاحظات ميدانية تختلف بالجرعة والمحصول وتحتاج تحققاً؛ ليست بديلاً عن مبيد مرخّص أو تشخيص مخبري.",
    sources: ["WHO, WHO Guidelines on Good Agricultural and Collection Practices (GACP) for Medicinal Plants — https://www.who.int/publications/i/item/9241546271", "FAO, International Code of Conduct on Pesticide Management — https://www.fao.org/pest-and-pesticide-management/en/"],
  },
  "book-03-living-farm/chapter09": {
    confidence: "field",
    assumptions: "أرقام الاستشعار والطقس والأتمتة أمثلة تركيب محلية تعتمد على تغطية الاتصال.",
    sources: ["FAO, The State of Food and Agriculture 2022 (Automation in Agriculture) — https://www.fao.org/3/cc3000en/cc3000en.pdf"],
  },
  "book-03-living-farm/chapter10": {
    confidence: "illustrative",
    assumptions: "حنفيات الدخل الخمس وأسعار التمور والزيت والأرصدة أمثلة اقتصادية توضيحية.",
    sources: ["International Olive Council, World Olive Oil Figures — https://www.internationaloliveoil.org/", "FAO, FAOSTAT — https://www.fao.org/faostat/en/"],
  },
  "book-03-living-farm/chapter11": {
    confidence: "field",
    assumptions: "الدليل المرجعي يجمع أرقاماً تقديرية ميدانية ويحتاج تحديثاً محلياً دورياً.",
    sources: ["FAO, Small-scale Aquaponic Food Production (Somerville et al., 2014) — https://www.fao.org/3/i4021e/i4021e00.pdf", "FAO-56 (Allen et al., 1998) — https://www.fao.org/4/x0490e/x0490e00.htm", "UC IPM Pest Management Guidelines — https://ipm.ucanr.edu/agriculture/"],
  },

  "book-sea/chapter01": {
    confidence: "field",
    assumptions: "أعماق ومنحنيات المد تقديرات محلية؛ المنحدر المفاجئ محلي لا المنحدر القاري.",
    sources: ["NOAA, Tides & Currents — https://tidesandcurrents.noaa.gov/", "IHO, S-44 Standards for Hydrographic Surveys — https://iho.int/en/standards-and-specifications"],
  },
  "book-sea/chapter02": {
    confidence: "field",
    assumptions: "قواعد المد والجزر وسولونار إرشادية محلية بلا ضمان علمي رقمي؛ الهجرة العمودية صعوداً ليلاً.",
    sources: ["NOAA, Tides & Currents — https://tidesandcurrents.noaa.gov/", "FishBase (Froese & Pauly, eds.) — https://www.fishbase.se/"],
  },
  "book-sea/chapter03": {
    confidence: "field",
    assumptions: "عتبات الضغط (1010–1020 hPa) والرياح (5–20 كم/س) إرشادات ميدانية تقريبية؛ حرارة الماء المفضلة تختلف بالنوع والمنطقة (قاروص المتوسط 18–24°م، كنعد الخليج Scomberomorus commerson مقابل كنعد المتوسط Seriola dumerili).",
    sources: ["WMO, Guide to Marine Meteorological Services — https://library.wmo.int/records/item/54487-guide-to-marine-meteorological-services", "FishBase (Froese & Pauly, eds.) — https://www.fishbase.se/"],
  },
  "book-sea/chapter04": {
    confidence: "field",
    assumptions: "أرقام السلامة والمد والمسافات القانونية إرشادات محلية تُراجع مع السلطات؛ الخرائط تعرض أعماقاً مسجلة وقواعد بلدك قد تختلف.",
    sources: ["NOAA, Tides & Currents — https://tidesandcurrents.noaa.gov/", "IHO/UKHO, Admiralty Tide Tables (Mediterranean)", "FAO/ILO, Code of Safety for Fishermen and Fishing Vessels — https://www.fao.org/3/i3108e/i3108e.pdf"],
  },
  "book-sea/chapter05": {
    confidence: "field",
    assumptions: "الأسماء المحلية والعلمية ومقاسات الصيد تحتاج تدقيقاً تصنيفياً؛ في المغرب العربي الكنعد/الدراك غالباً Seriola dumerili (Greater Amberjack)، وفي الخليج والبحر الأحمر غالباً Scomberomorus commerson (Kingfish).",
    sources: ["FishBase (Froese & Pauly, eds.) — https://www.fishbase.se/", "WoRMS Editorial Board, World Register of Marine Species — https://www.marinespecies.org/", "FAO, Fishery and Aquaculture Statistics — https://www.fao.org/fishery/en/statistics"],
  },
  "book-sea/chapter06": {
    confidence: "field",
    assumptions: "النص المرجعي موسوعة عربية/متوسطية بلا أرقام قياسية موحدة؛ قواعده نقاط انطلاق ميدانية تختلف بين الدول.",
    sources: ["NOAA, Tides & Currents — https://tidesandcurrents.noaa.gov/", "FishBase (Froese & Pauly, eds.) — https://www.fishbase.se/", "FAO, Fishery and Aquaculture Statistics — https://www.fao.org/fishery/en/statistics"],
  },
};
