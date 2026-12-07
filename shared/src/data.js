export const ZONES = [
  { id: 'library', name: { en: 'The Library', ar: 'المكتبة' }, category: { en: 'Tutoring & Notes', ar: 'دروس وملازم' }, color: '#6C5CE7' },
  { id: 'labs', name: { en: 'The Labs', ar: 'المعامل' }, category: { en: 'Tech & Coding Help', ar: 'برمجة وتقنية' }, color: '#0FB5AE' },
  { id: 'cafe', name: { en: 'Cafeteria', ar: 'الكافيتريا' }, category: { en: 'Food & Baking', ar: 'أكل وحلويات' }, color: '#FF6B57' },
  { id: 'dorms', name: { en: 'The Dorms', ar: 'المدن الجامعية' }, category: { en: 'Housing & Moving', ar: 'سكن ونقل عفش' }, color: '#FFB400' },
  { id: 'studio', name: { en: 'Print Studio', ar: 'استوديو الطباعة' }, category: { en: 'Design & Print', ar: 'تصميم وطباعة' }, color: '#EC4899' },
  { id: 'gate', name: { en: 'Main Gate', ar: 'البوابة الرئيسية' }, category: { en: 'Rides & Errands', ar: 'توصيل ومشاوير' }, color: '#2D9CDB' },
];

export const SERVICES = [
  { id: 1, zone: 'library', title: { en: 'Calculus II tutoring, 1:1', ar: 'شرح كالكولاس ٢، فردي' }, seller: { en: 'Sara M.', ar: 'سارة م.' }, price: 120, unit: { en: 'EGP / hr', ar: 'ج.م / ساعة' }, when: 'weekday',
    blurb: { en: 'Limits, integrals and series explained with past exam questions. Two years of tutoring experience.', ar: 'النهايات والتكامل والمتسلسلات بشرح مبسط مع أسئلة امتحانات سابقة. خبرة سنتين في الشرح.' } },
  { id: 2, zone: 'library', title: { en: 'Exam notes: Computer Networks', ar: 'ملازم: شبكات الحاسب' }, seller: { en: 'Dina F.', ar: 'دينا ف.' }, price: 80, unit: { en: 'EGP', ar: 'ج.م' }, when: 'anytime',
    blurb: { en: 'Clean typed summary of all chapters, with diagrams. Delivered as a PDF in minutes.', ar: 'ملخص مطبوع لكل الفصول مع رسومات. يوصلك PDF في دقايق.' } },
  { id: 3, zone: 'library', title: { en: 'English essay proofreading', ar: 'تصحيح إنجليزي للمقالات' }, seller: { en: 'Salma R.', ar: 'سلمى ر.' }, price: 40, unit: { en: 'EGP / page', ar: 'ج.م / صفحة' }, when: 'anytime',
    blurb: { en: 'Grammar, structure and clarity feedback within 24 hours.', ar: 'تصحيح القواعد والترتيب والوضوح في أقل من ٢٤ ساعة.' } },
  { id: 4, zone: 'labs', title: { en: 'Python & web basics help', ar: 'مساعدة في بايثون وأساسيات الويب' }, seller: { en: 'Omar K.', ar: 'عمر ك.' }, price: 150, unit: { en: 'EGP / hr', ar: 'ج.م / ساعة' }, when: 'anytime',
    blurb: { en: 'Debugging, HTML/CSS/JS starter help and project guidance.', ar: 'حل أخطاء الكود ومساعدة في HTML و CSS و JavaScript وتوجيه للمشروع.' } },
  { id: 5, zone: 'labs', title: { en: 'Fix your laptop (software)', ar: 'تصليح اللابتوب (سوفت وير)' }, seller: { en: 'Karim A.', ar: 'كريم ع.' }, price: 100, unit: { en: 'EGP', ar: 'ج.م' }, when: 'weekend',
    blurb: { en: 'Windows reinstall, slow laptop clean-up, office setup.', ar: 'تثبيت ويندوز، تنظيف اللابتوب البطيء، وتجهيز أوفيس.' } },
  { id: 6, zone: 'labs', title: { en: 'Arduino project mentoring', ar: 'مساعدة في مشروع الأردوينو' }, seller: { en: 'Hady T.', ar: 'هادي ط.' }, price: 130, unit: { en: 'EGP / hr', ar: 'ج.م / ساعة' }, when: 'weekday',
    blurb: { en: 'Sensors, wiring and code for your embedded course project.', ar: 'الساسورات والتوصيلات والكود لمشروع المادة.' } },
  { id: 7, zone: 'cafe', title: { en: 'Homemade brownies, box of 12', ar: 'براونيز بيتي، علبة ١٢' }, seller: { en: 'Nour A.', ar: 'نور أ.' }, price: 180, unit: { en: 'EGP', ar: 'ج.م' }, when: 'weekday',
    blurb: { en: 'Baked fresh, pickup at 12:00 near the cafeteria.', ar: 'مخبوز طازة، الاستلام ١٢ الضهر جنب الكافيتريا.' } },
  { id: 8, zone: 'cafe', title: { en: 'Meal-prep lunch boxes', ar: 'لانش بوكس وجبات' }, seller: { en: 'Mona S.', ar: 'منى س.' }, price: 55, unit: { en: 'EGP / box', ar: 'ج.م / علبة' }, when: 'weekday',
    blurb: { en: 'Healthy lunches ordered the day before.', ar: 'وجبات صحية بتتطلب قبلها بيوم.' } },
  { id: 9, zone: 'cafe', title: { en: 'Birthday cupcakes (order of 6)', ar: 'كب كيك عيد ميلاد (٦ حبات)' }, seller: { en: 'Yara H.', ar: 'يارا ح.' }, price: 120, unit: { en: 'EGP', ar: 'ج.م' }, when: 'weekend',
    blurb: { en: 'Custom flavours and decoration.', ar: 'بطعم وشكل على ذوقك.' } },
  { id: 10, zone: 'dorms', title: { en: 'Help moving into the dorm', ar: 'مساعدة في نقل العفش للسكن' }, seller: { en: 'Youssef T.', ar: 'يوسف ط.' }, price: 250, unit: { en: 'EGP', ar: 'ج.م' }, when: 'weekend',
    blurb: { en: 'Two people with a trolley, up to 10 boxes.', ar: 'اتنين ومعاهم عربية، لحد ١٠ كراتين.' } },
  { id: 11, zone: 'dorms', title: { en: 'Room deep-clean', ar: 'تنظيف غرفة شامل' }, seller: { en: 'Hana M.', ar: 'هنا م.' }, price: 150, unit: { en: 'EGP', ar: 'ج.م' }, when: 'weekend',
    blurb: { en: 'Full room clean, supplies included.', ar: 'تنظيف الغرفة بالكامل مع أدوات التنظيف.' } },
  { id: 12, zone: 'studio', title: { en: 'Poster and logo design', ar: 'تصميم بوستر ولوجو' }, seller: { en: 'Mariam H.', ar: 'مريم ح.' }, price: 400, unit: { en: 'EGP', ar: 'ج.م' }, when: 'anytime',
    blurb: { en: 'Two concepts and one revision, two-day turnaround.', ar: 'فكرتين وتعديل واحد، التسليم في يومين.' } },
  { id: 13, zone: 'studio', title: { en: 'Report printing and binding', ar: 'طباعة وتغليف التقارير' }, seller: { en: 'Hana R.', ar: 'هنا ر.' }, price: 5, unit: { en: 'EGP / page', ar: 'ج.م / صفحة' }, when: 'weekday',
    blurb: { en: 'Colour or black and white, same-day binding.', ar: 'ألوان أو أبيض وأسود، والتغليف في نفس اليوم.' } },
  { id: 14, zone: 'studio', title: { en: 'Slide deck makeover', ar: 'تظبيط عرض الباوربوينت' }, seller: { en: 'Laila G.', ar: 'ليلى ج.' }, price: 200, unit: { en: 'EGP', ar: 'ج.م' }, when: 'anytime',
    blurb: { en: 'Turn plain slides into a clean presentation.', ar: 'بنحوّل السلايدات العادية لعرض مرتب.' } },
  { id: 15, zone: 'gate', title: { en: 'Ride share to Alexandria', ar: 'مشوار مشترك للإسكندرية' }, seller: { en: 'Ahmed S.', ar: 'أحمد س.' }, price: 60, unit: { en: 'EGP / seat', ar: 'ج.م / فرد' }, when: 'weekend',
    blurb: { en: 'Friday 3 PM from the main gate, 3 seats.', ar: 'الجمعة ٣ العصر من البوابة الرئيسية، ٣ أماكن.' } },
  { id: 16, zone: 'gate', title: { en: 'Errand runner', ar: 'قاضي مشاوير' }, seller: { en: 'Ziad B.', ar: 'زياد ب.' }, price: 50, unit: { en: 'EGP', ar: 'ج.م' }, when: 'weekday',
    blurb: { en: 'Pick up forms, books or parcels around Borg El Arab.', ar: 'استلام أوراق أو كتب أو طرود في برج العرب.' } },
];

export const zoneById = (id) => ZONES.find((z) => z.id === id);
export const serviceById = (id) => SERVICES.find((s) => s.id === Number(id));
export const zoneCount = (id) => SERVICES.filter((s) => s.zone === id).length;
