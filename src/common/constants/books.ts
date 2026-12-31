import type { Book, LibraryEntry } from "../types/book";

const book03Chapters = [
    { id: "chapter01", title: "الساعة البيولوجية (ساعات البرودة)", path: "/book-03-systems-engineering/chapter01" },
    { id: "chapter02", title: "عجز الضغط البخاري (VPD)", path: "/book-03-systems-engineering/chapter02" },
    { id: "chapter03", title: "التنفس الضوئي (C3 vs C4)", path: "/book-03-systems-engineering/chapter03" },
    { id: "chapter04", title: "التبخر-نتح (Evapotranspiration ETc)", path: "/book-03-systems-engineering/chapter04" },
    { id: "chapter05", title: "الزراعة المائية (Hydroponics)", path: "/book-03-systems-engineering/chapter05" },
    { id: "chapter06", title: "التسميد الورقي الإسعافي (Foliar)", path: "/book-03-systems-engineering/chapter06" },
    { id: "chapter07", title: "المستشعرات الذكية (Tensiometer)", path: "/book-03-systems-engineering/chapter07" },
    { id: "chapter08", title: "وحدات الحرارة المتراكمة (GDD)", path: "/book-03-systems-engineering/chapter08" },
    { id: "chapter09", title: "ميزانية الكربون (Source-Sink)", path: "/book-03-systems-engineering/chapter09" },
    { id: "chapter10", title: "معادلة الإنتاج (Rendement)", path: "/book-03-systems-engineering/chapter10" },
    { id: "chapter11", title: "نقطة التعادل (Break-Even)", path: "/book-03-systems-engineering/chapter11" },
    { id: "chapter12", title: "هندسة ما بعد الحصاد (Post-Harvest)", path: "/book-03-systems-engineering/chapter12" },
];

export const BOOKS: Record<string, Book> = {
    "book-01-nature-logic": {
        id: "book-01-nature-logic",
        title: "منطق الطبيعة",
        path: "/book-01-nature-logic",
        chapters: [
            { id: "chapter01", title: "ميكانيكا الوقوف: سر البالون المائي", path: "/book-01-nature-logic/chapter01" },
            { id: "chapter02", title: "سنة التوازن: لماذا يقتل \"الكرم\" الزرع؟", path: "/book-01-nature-logic/chapter02" },
            { id: "chapter03", title: "المضخة الطبيعية: كيف يشرب النبات بلا فم؟", path: "/book-01-nature-logic/chapter03" },
            { id: "chapter04", title: "مصنع الرزق: قانون العامل المحدد", path: "/book-01-nature-logic/chapter04" },
            { id: "chapter05", title: "محرك النمو: النيتروجين (دواسة البنزين)", path: "/book-01-nature-logic/chapter05" },
            { id: "chapter06", title: "بطارية الحياة: الفوسفور (مهندس الجذور)", path: "/book-01-nature-logic/chapter06" },
            { id: "chapter07", title: "حارس الجودة: البوتاسيوم (شرطي المرور)", path: "/book-01-nature-logic/chapter07" },
            { id: "chapter08", title: "خزائن الأرض: الرمل والطين والطمي (المصفاة والإسفنجة والتوازن)", path: "/book-01-nature-logic/chapter08" },
            { id: "chapter09", title: "بوابات الغذاء: سر الـ (pH) الغامض", path: "/book-01-nature-logic/chapter09" },
            { id: "chapter10", title: "الدفاع الذاتي: من هو العدو؟ (فطر، بكتيريا، أم حشرة؟)", path: "/book-01-nature-logic/chapter10" },
            { id: "chapter11", title: "هندسة الشكل: الانقلاب على \"الديكتاتور\"", path: "/book-01-nature-logic/chapter11" },
            { id: "chapter12", title: "رياضيات الربح: الحصاد ليس عشوائياً", path: "/book-01-nature-logic/chapter12" },
        ],
    },
    "book-02-science-toolbox": {
        id: "book-02-science-toolbox",
        title: "العدة العلمية",
        path: "/book-02-science-toolbox",
        sections: [
            {
                title: "عالم المادة (الكيمياء)",
                chapters: [
                    { id: "chapter01", title: "المكعبات الصغيرة: العالم عبارة عن \"ليغو\"", path: "/book-02-science-toolbox/chapter01" },
                    { id: "chapter02", title: "الشحنات الخفية: لماذا تجذب التربة الأيونات؟", path: "/book-02-science-toolbox/chapter02" },
                    { id: "chapter03", title: "عصير الطبيعة: الذوبان vs الترسب", path: "/book-02-science-toolbox/chapter03" },
                ],
            },
            {
                title: "قوى الطبيعة (الموائع)",
                chapters: [
                    { id: "chapter04", title: "الدفع والشفط: كيف يتحرك الماء؟", path: "/book-02-science-toolbox/chapter04" },
                    { id: "chapter05", title: "الأنابيب والجريان: سر الخرطوم المثقوب", path: "/book-02-science-toolbox/chapter05" },
                    { id: "chapter06", title: "حالات الماء: من السائل إلى الغاز", path: "/book-02-science-toolbox/chapter06" },
                ],
            },
            {
                title: "الطاقة والضوء (الفيزياء)",
                chapters: [
                    { id: "chapter07", title: "ألوان الطيف: النبات ذواق للضوء", path: "/book-02-science-toolbox/chapter07" },
                    { id: "chapter08", title: "الحرارة والطاقة: كيف نحبس الدفء؟", path: "/book-02-science-toolbox/chapter08" },
                    { id: "chapter09", title: "حفظ الطاقة: كمية الطاقة لا تفنى، لكن جودتها تنخفض", path: "/book-02-science-toolbox/chapter09" },
                ],
            },
            {
                title: "لغة الأرقام (الرياضيات)",
                chapters: [
                    { id: "chapter10", title: "لغة الأرقام (1): قياس الأرض والمساحات", path: "/book-02-science-toolbox/chapter10" },
                    { id: "chapter11", title: "لغة الأرقام (2): قياس الخزان (الأحجام)", path: "/book-02-science-toolbox/chapter11" },
                    { id: "chapter12", title: "لغة الأرقام (3): النسب والخلط (PPM)", path: "/book-02-science-toolbox/chapter12" },
                ],
            },
            {
                title: "العالم الخفي (الأحياء)",
                chapters: [
                    { id: "chapter13", title: "الأصدقاء والأعداء: حرب الميكروبات", path: "/book-02-science-toolbox/chapter13" },
                    { id: "chapter14", title: "وصفة الحياة: خديعة البذور!", path: "/book-02-science-toolbox/chapter14" },
                    { id: "chapter15", title: "دورة التدوير: كيف نصنع \"الذهب الأسود\"؟", path: "/book-02-science-toolbox/chapter15" },
                ],
            },
        ],
        chapters: [
            { id: "chapter01", title: "المكعبات الصغيرة: العالم عبارة عن \"ليغو\"", path: "/book-02-science-toolbox/chapter01" },
            { id: "chapter02", title: "الشحنات الخفية: لماذا تجذب التربة الأيونات؟", path: "/book-02-science-toolbox/chapter02" },
            { id: "chapter03", title: "عصير الطبيعة: الذوبان vs الترسب", path: "/book-02-science-toolbox/chapter03" },
            { id: "chapter04", title: "الدفع والشفط: كيف يتحرك الماء؟", path: "/book-02-science-toolbox/chapter04" },
            { id: "chapter05", title: "الأنابيب والجريان: سر الخرطوم المثقوب", path: "/book-02-science-toolbox/chapter05" },
            { id: "chapter06", title: "حالات الماء: من السائل إلى الغاز", path: "/book-02-science-toolbox/chapter06" },
            { id: "chapter07", title: "ألوان الطيف: النبات ذواق للضوء", path: "/book-02-science-toolbox/chapter07" },
            { id: "chapter08", title: "الحرارة والطاقة: كيف نحبس الدفء؟", path: "/book-02-science-toolbox/chapter08" },
            { id: "chapter09", title: "حفظ الطاقة: كمية الطاقة لا تفنى، لكن جودتها تنخفض", path: "/book-02-science-toolbox/chapter09" },
            { id: "chapter10", title: "لغة الأرقام (1): قياس الأرض والمساحات", path: "/book-02-science-toolbox/chapter10" },
            { id: "chapter11", title: "لغة الأرقام (2): قياس الخزان (الأحجام)", path: "/book-02-science-toolbox/chapter11" },
            { id: "chapter12", title: "لغة الأرقام (3): النسب والخلط (PPM)", path: "/book-02-science-toolbox/chapter12" },
            { id: "chapter13", title: "الأصدقاء والأعداء: حرب الميكروبات", path: "/book-02-science-toolbox/chapter13" },
            { id: "chapter14", title: "وصفة الحياة: خديعة البذور!", path: "/book-02-science-toolbox/chapter14" },
            { id: "chapter15", title: "دورة التدوير: كيف نصنع \"الذهب الأسود\"؟", path: "/book-02-science-toolbox/chapter15" },
        ]
    },
    "book-03-systems-engineering": {
        id: "book-03-systems-engineering",
        title: "هندسة الأنظمة",
        path: "/book-03-systems-engineering",
        sections: [
            {
                title: "هندسة المناخ (Climate Engineering)",
                chapters: [
                    { id: "chapter01", title: "الساعة البيولوجية (ساعات البرودة)", path: "/book-03-systems-engineering/chapter01" },
                    { id: "chapter02", title: "عجز الضغط البخاري (VPD)", path: "/book-03-systems-engineering/chapter02" },
                    { id: "chapter03", title: "التنفس الضوئي (C3 vs C4)", path: "/book-03-systems-engineering/chapter03" },
                ],
            },
            {
                title: "الإدارة المائية والغذائية المتقدمة (Advanced Fertigation)",
                chapters: [
                    { id: "chapter04", title: "التبخر-نتح (Evapotranspiration ETc)", path: "/book-03-systems-engineering/chapter04" },
                    { id: "chapter05", title: "الزراعة المائية (Hydroponics)", path: "/book-03-systems-engineering/chapter05" },
                    { id: "chapter06", title: "التسميد الورقي الإسعافي (Foliar)", path: "/book-03-systems-engineering/chapter06" },
                ],
            },
            {
                title: "الزراعة الدقيقة والتوقع (Precision Agriculture)",
                chapters: [
                    { id: "chapter07", title: "المستشعرات الذكية (Tensiometer)", path: "/book-03-systems-engineering/chapter07" },
                    { id: "chapter08", title: "وحدات الحرارة المتراكمة (GDD)", path: "/book-03-systems-engineering/chapter08" },
                    { id: "chapter09", title: "ميزانية الكربون (Source-Sink)", path: "/book-03-systems-engineering/chapter09" },
                ],
            },
            {
                title: "اقتصاديات المهندس (Agri-Economics)",
                chapters: [
                    { id: "chapter10", title: "معادلة الإنتاج (Rendement)", path: "/book-03-systems-engineering/chapter10" },
                    { id: "chapter11", title: "نقطة التعادل (Break-Even)", path: "/book-03-systems-engineering/chapter11" },
                    { id: "chapter12", title: "هندسة ما بعد الحصاد (Post-Harvest)", path: "/book-03-systems-engineering/chapter12" },
                ],
            },
        ],
        chapters: book03Chapters,
    },
    "book-04-hardware-ai": {
        id: "book-04-hardware-ai",
        title: "هندسة الآلات والذكاء الاصطناعي",
        path: "/book-04-hardware-ai",
        chapters: [
            { id: "chapter01", title: "العيون الفضائية (NDVI & Drones)", path: "/book-04-hardware-ai/chapter01" },
            { id: "chapter02", title: "الرؤية الحاسوبية وفرز المحصول (AI Sorting)", path: "/book-04-hardware-ai/chapter02" },
            { id: "chapter03", title: "ميكانيكا التربة وانضغاطها (Soil Compaction)", path: "/book-04-hardware-ai/chapter03" },
            { id: "chapter04", title: "الري الآلي المحوري (Center Pivot)", path: "/book-04-hardware-ai/chapter04" },
            { id: "chapter05", title: "المزارع العمودية (Vertical Farming & Aeroponics)", path: "/book-04-hardware-ai/chapter05" },
            { id: "chapter06", title: "روبوتات السرب وإبادة الأعشاب (Swarm Robotics)", path: "/book-04-hardware-ai/chapter06" },
            { id: "chapter07", title: "تقنية المعدلات المتغيرة (VRT Sprayer)", path: "/book-04-hardware-ai/chapter07" },
            { id: "chapter08", title: "المستشعرات الصوتية للآفات (Acoustic Detection)", path: "/book-04-hardware-ai/chapter08" },
        ],
    },
    "book-05-ecosystems-export": {
        id: "book-05-ecosystems-export",
        title: "الأنظمة المتكاملة وهندسة التصدير",
        path: "/book-05-ecosystems-export",
        chapters: [
            { id: "chapter01", title: "أكوابونيك (Aquaponics)", path: "/book-05-ecosystems-export/chapter01" },
            { id: "chapter02", title: "الزراعة التجديدية (Regenerative Agriculture)", path: "/book-05-ecosystems-export/chapter02" },
            { id: "chapter03", title: "هندسة التصدير (MRL & PHI)", path: "/book-05-ecosystems-export/chapter03" },
            { id: "chapter04", title: "القيمة المضافة (Value Addition & ROI)", path: "/book-05-ecosystems-export/chapter04" },
            { id: "chapter05", title: "الزراعة الكهروضوئية (Agrivoltaics)", path: "/book-05-ecosystems-export/chapter05" },
            { id: "chapter06", title: "زراعة الكربون (Carbon Farming & Credits)", path: "/book-05-ecosystems-export/chapter06" },
            { id: "chapter07", title: "تكنولوجيا البلوكشين (Blockchain Traceability)", path: "/book-05-ecosystems-export/chapter07" },
            { id: "chapter08", title: "الزراعة الملحية (Biosaline Agriculture)", path: "/book-05-ecosystems-export/chapter08" },
        ],
    },
};

export const SEA_BOOKS: Record<string, Book> = {
    "book-sea": {
        id: "book-sea",
        title: "دليل الريّاس وعلوم البحر",
        path: "/sea",
        chapters: [
            { id: "chapter01", title: "قراءة البحر والتضاريس (Bathymetry)", path: "/book-sea/chapter01" },
            { id: "chapter02", title: "علم التوقيت (Solunar & Tides)", path: "/book-sea/chapter02" },
            { id: "chapter03", title: "الطقس ومزاج السمكة (Weather)", path: "/book-sea/chapter03" },
            { id: "chapter04", title: "التجهيزات والتكتيك (Tactics & Gear)", path: "/book-sea/chapter04" },
            { id: "chapter05", title: "الملاحق (Dictionary, Fish Guide, Knots)", path: "/book-sea/chapter05" },
            { id: "chapter06", title: "الدليل المرجعي الشامل (النص الأصلي)", path: "/book-sea/chapter06" },
        ],
    },
};

export const FARM_BOOKS: Record<string, Book> = {
    "book-03-living-farm": {
        id: "book-03-living-farm",
        title: "المزرعة الحية - نظام بيئي لا ينام",
        path: "/book-03-living-farm",
        chapters: [
            { id: "chapter01", title: "كيف تعيش هذه المزرعة؟", path: "/book-03-living-farm/chapter01" },
            { id: "chapter02", title: "دليل الإمكان — هذه المزرعة قيد التشغيل بالفعل", path: "/book-03-living-farm/chapter02" },
            { id: "chapter03", title: "من الموت إلى الحياة — رحلة تحويل الرمال إلى تربة", path: "/book-03-living-farm/chapter03" },
            { id: "chapter04", title: "قلب المزرعة النابض — الشمس، الماء، والطاقة", path: "/book-03-living-farm/chapter04" },
            { id: "chapter05", title: "سكان المزرعة — كل مخلوق بوظيفة", path: "/book-03-living-farm/chapter05" },
            { id: "chapter06", title: "النظام النباتي — من السعف إلى الطحالب", path: "/book-03-living-farm/chapter06" },
            { id: "chapter07", title: "باب السيمفونيات — حين تتحول النوتات إلى ألحان", path: "/book-03-living-farm/chapter07" },
            { id: "chapter08", title: "النظام الصحي — حين تكون المزرعة طبيبة نفسها", path: "/book-03-living-farm/chapter08" },
            { id: "chapter09", title: "العقل الرقمي — الأعصاب، الذاكرة، والدماغ", path: "/book-03-living-farm/chapter09" },
            { id: "chapter10", title: "المائدة وحنفية المال — حصاد الرحلة", path: "/book-03-living-farm/chapter10" },
            { id: "chapter11", title: "الدليل المرجعي الشامل (النص الأصلي)", path: "/book-03-living-farm/chapter11" },
        ],
    },
};

export const LIBRARY: LibraryEntry[] = [
    {
        id: "agri",
        title: "الدليل الشامل للمهندس الفلاحي",
        subtitle: "AgriBooks",
        description: "منصة تعليمية تفاعلية تدمج علم الأحياء بهندسة الأنظمة — من الخلية إلى الحصاد، ومن الكيمياء إلى الاقتصاد.",
        path: "/agri",
        icon: "Sprout",
        books: BOOKS,
    },
    {
        id: "farm",
        title: "المزرعة الحية - نظام بيئي لا ينام",
        subtitle: "SmartFarm",
        description: "مزرعة ذكية في قلب الصحراء — من حبة رمل إلى نظام بيئي يكتفي ذاتيًا: تربة حية، طاقة شمسية، ماء معاد تدويره، وعقل رقمي يدير كل شيء.",
        path: "/farm",
        icon: "Leaf",
        books: FARM_BOOKS,
    },
    {
        id: "sea",
        title: "دليل الريّاس وعلوم البحر",
        subtitle: "SeaMaster",
        description: "دليلك المتكامل لفهم البحر وعلوم الصيد — من قراءة المد والجزر إلى ربط العقد البحرية.",
        path: "/sea",
        icon: "Ship",
        books: SEA_BOOKS,
    },
];
