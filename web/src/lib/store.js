const KEY = {
  reviews: 'campushub.reviews.v1',
  favorites: 'campushub.favorites.v1',
};

function read(key, seed) {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch (e) {
  }
  const fresh = typeof seed === 'function' ? seed() : seed;
  write(key, fresh);
  return fresh;
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
  }
}

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();


function seedReviews() {
  return [
    { id: 'v1', serviceId: 1, rating: 5, author: { en: 'Dina F.', ar: 'دينا ف.' }, at: daysAgo(3),
      text: { en: 'Explained series in one hour after I had failed it twice. Patient and always on time.', ar: 'شرحلي المتسلسلات في ساعة بعد ما سقطت فيها مرتين. صبور ودقيق في المواعيد.' } },
    { id: 'v2', serviceId: 1, rating: 4, author: { en: 'Hady T.', ar: 'هادي ط.' }, at: daysAgo(9),
      text: { en: 'Very good with past exams. The room in the library was a bit loud.', ar: 'شاطر جدًا في أسئلة الامتحانات. المكان في المكتبة كان دوشة شوية.' } },
    { id: 'v3', serviceId: 1, rating: 5, author: { en: 'Salma R.', ar: 'سلمى ر.' }, at: daysAgo(15),
      text: { en: 'I passed the midterm because of these two sessions. Worth every pound.', ar: 'نجحت في الميدتيرم بسبب السيشنين دول. تستاهل كل جنيه.' } },
    { id: 'v4', serviceId: 2, rating: 5, author: { en: 'Nour A.', ar: 'نور أ.' }, at: daysAgo(2),
      text: { en: 'The PDF arrived in ten minutes and the diagrams are clean.', ar: 'الملف وصل في ١٠ دقايق والرسومات واضحة.' } },
    { id: 'v5', serviceId: 2, rating: 4, author: { en: 'Karim A.', ar: 'كريم ع.' }, at: daysAgo(11),
      text: { en: 'Good summary, but chapter 7 is short. Still enough to revise from.', ar: 'ملخص كويس، بس الفصل ٧ مختصر. برضه كفاية للمراجعة.' } },
    { id: 'v6', serviceId: 7, rating: 5, author: { en: 'Mariam A.', ar: 'مريم ع.' }, at: daysAgo(1),
      text: { en: 'Best brownies on campus, and she wrapped them for the bus ride.', ar: 'أحلى براونيز في الكلية، وغلّفتهم عشان الطريق.' } },
    { id: 'v7', serviceId: 7, rating: 5, author: { en: 'Ziad B.', ar: 'زياد ب.' }, at: daysAgo(8),
      text: { en: 'Ordered 3 boxes for a birthday. Everyone asked where they were from.', ar: 'طلبت ٣ علب لعيد ميلاد. كلهم سألوا جبتها منين.' } },
    { id: 'v8', serviceId: 12, rating: 4, author: { en: 'Laila G.', ar: 'ليلى ج.' }, at: daysAgo(5),
      text: { en: 'Two strong concepts and one round of changes. Took three days, not two.', ar: 'فكرتين حلوين وتعديل واحد. خدت ٣ أيام مش يومين.' } },
  ];
}


export function getReviews(serviceId) {
  return read(KEY.reviews, seedReviews)
    .filter((r) => String(r.serviceId) === String(serviceId))
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}

export function addReview(serviceId, { author, rating, text }) {
  const all = read(KEY.reviews, seedReviews);
  const row = { id: 'v' + Date.now(), serviceId: Number(serviceId), rating: Number(rating), author, at: new Date().toISOString(), text };
  const next = [row, ...all];
  write(KEY.reviews, next);
  return next;
}


export function ratingSummary(serviceId) {
  const rows = getReviews(serviceId);
  if (!rows.length) return { count: 0, avg: 0 };
  const sum = rows.reduce((n, r) => n + Number(r.rating || 0), 0);
  return { count: rows.length, avg: Math.round((sum / rows.length) * 10) / 10 };
}


export function getFavorites() {
  return read(KEY.favorites, []);
}

export function isFavorite(id) {
  return getFavorites().includes(Number(id));
}


export function toggleFavorite(id) {
  const list = getFavorites();
  const num = Number(id);
  const next = list.includes(num) ? list.filter((x) => x !== num) : [...list, num];
  write(KEY.favorites, next);
  window.dispatchEvent(new Event('campushub:fav'));
  return next;
}
