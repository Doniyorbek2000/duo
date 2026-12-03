import type { QuizQuestion } from './types';

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  // Qur'on
  { id: 'q1', topic: 'quran', question: "Mushafdagi tartib bo'yicha birinchi sura qaysi?", options: ['Ixlos', 'Fotiha', 'Baqara'], answer: 1, explanation: "Fotiha — «Ochuvchi» sura, Qur'onning onasi (Ummul kitob) deb ham ataladi." },
  { id: 'q2', topic: 'quran', question: "Qur'ondagi eng uzun sura qaysi?", options: ['Oli Imron', 'Baqara', 'Niso'], answer: 1, explanation: 'Baqara surasi 286 oyatdan iborat.' },
  { id: 'q3', topic: 'quran', question: "Qur'ondagi eng qisqa sura qaysi?", options: ['Kavsar', 'Asr', 'Ixlos'], answer: 0, explanation: 'Kavsar surasi 3 ta qisqa oyatdan iborat.' },
  { id: 'q4', topic: 'quran', question: "Qur'on necha yil davomida nozil bo'lgan?", options: ['13 yil', '23 yil', '33 yil'], answer: 1, explanation: "Qur'on 23 yil davomida bo'lib-bo'lib nozil qilingan: 13 yil Makkada, 10 yil Madinada." },
  { id: 'q5', topic: 'quran', question: "Qur'onda nechta sura bor?", options: ['114', '112', '120'], answer: 0, explanation: "Qur'oni Karim 114 suradan iborat." },
  { id: 'q6', topic: 'quran', question: "Qur'on necha poraga (juzga) bo'lingan?", options: ['20', '30', '40'], answer: 1, explanation: "Qur'on o'qish qulayligi uchun 30 poraga bo'lingan." },
  { id: 'q7', topic: 'quran', question: "Qaysi sura «Bismilloh» bilan boshlanmaydi?", options: ['Tavba', 'Anfol', 'Yunus'], answer: 0, explanation: 'Tavba (Baro\'a) surasi boshida Basmala yozilmagan.' },
  { id: 'q8', topic: 'quran', question: "Qaysi surada «Bismilloh» ikki marta keladi?", options: ['Naml', 'Kahf', 'Maryam'], answer: 0, explanation: "Naml surasining 30-oyatida Sulaymon (a.s.) maktubida ham Basmala bor." },
  { id: 'q9', topic: 'quran', question: "Qur'onning «qalbi» deb qaysi sura ataladi?", options: ['Yosin', 'Rahmon', 'Mulk'], answer: 0, explanation: "Hadisda: «Har narsaning qalbi bor, Qur'onning qalbi — Yosin»." },
  { id: 'q10', topic: 'quran', question: "Qur'onning uchdan biriga teng deb aytilgan sura qaysi?", options: ['Fotiha', 'Ixlos', 'Nos'], answer: 1, explanation: "Ixlos surasi Qur'onning uchdan biriga tengdir (Buxoriy, 5013)." },
  { id: 'q11', topic: 'quran', question: "Birinchi nozil bo'lgan oyatlar qaysi suradan?", options: ['Fotiha', 'Alaq', 'Muddassir'], answer: 1, explanation: "«Iqro' bismi robbikallazi xolaq» — Alaq surasining dastlabki 5 oyati Hiro g'orida nozil bo'lgan." },
  { id: 'q12', topic: 'quran', question: "Qur'ondagi eng ulug' oyat qaysi?", options: ['Oyatal kursi', 'Nur oyati', "Baqara so'nggi oyati"], answer: 0, explanation: "Ubay ibn Ka'b (r.a.)ga Payg'ambarimiz eng ulug' oyat Oyatal kursi ekanini aytganlar (Muslim, 810)." },
  { id: 'q13', topic: 'quran', question: "Ismi Qur'onda zikr qilingan yagona ayol kim?", options: ['Xadicha', 'Maryam', 'Osiyo'], answer: 1, explanation: "Maryam onamizning ismi Qur'onda 30 dan ortiq marta keladi va bir sura ularning nomi bilan atalgan." },
  { id: 'q14', topic: 'quran', question: "Qabr azobidan qutqaruvchi sura qaysi?", options: ['Mulk', 'Vaqi\'a', 'Kahf'], answer: 0, explanation: "Mulk surasi o'z sohibini qabr azobidan to'suvchidir (Termiziy, 2890)." },
  { id: 'q15', topic: 'quran', question: "Juma kuni o'qish tavsiya qilingan sura qaysi?", options: ['Yosin', 'Kahf', 'Jum\'a'], answer: 1, explanation: "Juma kuni Kahf surasini o'qigan kishiga ikki juma orasida nur bo'ladi." },
  { id: 'q16', topic: 'quran', question: "Qaysi sura «Qur'on kelini» deb ataladi?", options: ['Rahmon', 'Yosin', 'Mulk'], answer: 0, explanation: "Rahmon surasi «Arusul Qur'on» — Qur'on kelini deb ma'lum." },

  // Anbiyo
  { id: 'a1', topic: 'anbiyo', question: 'Qaysi payg\'ambar kema yasagan?', options: ['Muso (a.s.)', 'Nuh (a.s.)', 'Sulaymon (a.s.)'], answer: 1, explanation: "Nuh (a.s.) Allohning amri bilan to'fondan oldin kema yasaganlar." },
  { id: 'a2', topic: 'anbiyo', question: "Baliq qornida qolgan payg'ambar kim?", options: ['Yunus (a.s.)', 'Ilyos (a.s.)', 'Ayyub (a.s.)'], answer: 0, explanation: "Yunus (a.s.) baliq qornida «La ilaha illa anta subhanaka inni kuntu minaz-zolimin» deb duo qilganlar." },
  { id: 'a3', topic: 'anbiyo', question: "Olovga tashlangan, ammo olov unga salqin bo'lgan payg'ambar kim?", options: ['Ibrohim (a.s.)', 'Ismoil (a.s.)', 'Lut (a.s.)'], answer: 0, explanation: "«Ey olov, Ibrohimga salqin va salomat bo'l» (Anbiyo, 69)." },
  { id: 'a4', topic: 'anbiyo', question: "Hayvonlar va jinlar tilini bilgan payg'ambar kim?", options: ['Dovud (a.s.)', 'Sulaymon (a.s.)', 'Yusuf (a.s.)'], answer: 1, explanation: "Sulaymon (a.s.)ga qushlar tili va jinlar ustidan hukmronlik berilgan." },
  { id: 'a5', topic: 'anbiyo', question: "Qur'onda eng ko'p zikr qilingan payg'ambar kim?", options: ['Ibrohim (a.s.)', 'Muso (a.s.)', 'Iso (a.s.)'], answer: 1, explanation: "Muso (a.s.)ning ismi Qur'onda 130 dan ortiq marta keladi." },
  { id: 'a6', topic: 'anbiyo', question: "«Eng go'zal qissa» qaysi payg'ambar haqida?", options: ['Yusuf (a.s.)', 'Yunus (a.s.)', 'Hud (a.s.)'], answer: 0, explanation: "Yusuf surasida: «Biz senga eng go'zal qissani so'zlab beramiz» deyilgan." },
  { id: 'a7', topic: 'anbiyo', question: "Sabr timsoli bo'lgan, uzoq kasallikka chidagan payg'ambar kim?", options: ['Ayyub (a.s.)', 'Zakariyo (a.s.)', 'Shuayb (a.s.)'], answer: 0, explanation: "Ayyub (a.s.) og'ir dardga uzoq yillar sabr qilib, Allohga duo qilganlar." },
  { id: 'a8', topic: 'anbiyo', question: "Qiyomat kuni birinchi bo'lib kim kiyintiriladi?", options: ['Muso (a.s.)', 'Hud (a.s.)', 'Ibrohim (a.s.)'], answer: 2, explanation: "Hadisda: «Qiyomat kuni birinchi kiyintiriladigan kishi Ibrohimdir» (Buxoriy, 3349)." },
  { id: 'a9', topic: 'anbiyo', question: "Ka'bani o'g'li bilan birga qurgan payg'ambar kim?", options: ['Ibrohim (a.s.)', 'Nuh (a.s.)', 'Odam (a.s.)'], answer: 0, explanation: "Ibrohim va Ismoil (a.s.) Ka'ba poydevorini ko'targanlar (Baqara, 127)." },
  { id: 'a10', topic: 'anbiyo', question: "Otasiz tug'ilgan payg'ambar kim?", options: ['Yahyo (a.s.)', 'Iso (a.s.)', 'Ilyos (a.s.)'], answer: 1, explanation: "Iso (a.s.) Allohning qudrati bilan otasiz, Maryam onamizdan tug'ilganlar." },
  { id: 'a11', topic: 'anbiyo', question: "Temirni qo'lida yumshatib, sovut yasagan payg'ambar kim?", options: ['Dovud (a.s.)', 'Sulaymon (a.s.)', 'Idris (a.s.)'], answer: 0, explanation: "«Biz unga temirni yumshoq qilib qo'ydik» (Saba', 10)." },
  { id: 'a12', topic: 'anbiyo', question: "Birinchi payg'ambar kim?", options: ['Nuh (a.s.)', 'Odam (a.s.)', 'Idris (a.s.)'], answer: 1, explanation: "Odam (a.s.) ilk inson va ilk payg'ambardir." },
  { id: 'a13', topic: 'anbiyo', question: "Qavmi tuya mo'jizasiga osiy bo'lgan payg'ambar kim?", options: ['Solih (a.s.)', 'Hud (a.s.)', 'Lut (a.s.)'], answer: 0, explanation: "Samud qavmi Solih (a.s.)ning tuyasini so'yib, halok bo'ldi." },

  // Sira
  { id: 's1', topic: 'sira', question: "Payg'ambarimiz (s.a.v.) qaysi shaharda tug'ilganlar?", options: ['Madina', 'Toif', 'Makka'], answer: 2, explanation: "Payg'ambarimiz (s.a.v.) Fil yili Makkada tug'ilganlar." },
  { id: 's2', topic: 'sira', question: "Payg'ambarimizga (s.a.v.) birinchi vahiy necha yoshlarida kelgan?", options: ['33', '40', '45'], answer: 1, explanation: "Qirq yoshlarida Hiro g'orida Jabroil (a.s.) birinchi vahiyni keltirgan." },
  { id: 's3', topic: 'sira', question: "Islomdagi birinchi muazzin kim?", options: ['Bilol (r.a.)', 'Umar (r.a.)', 'Ali (r.a.)'], answer: 0, explanation: "Bilol ibn Raboh (r.a.) Madinada birinchi bo'lib azon aytgan." },
  { id: 's4', topic: 'sira', question: "Islomni birinchi qabul qilgan ayol kim?", options: ['Oisha (r.a.)', 'Xadicha (r.a.)', 'Fotima (r.a.)'], answer: 1, explanation: "Xadicha (r.a.) — mo'minlarning onasi, birinchi bo'lib iymon keltirgan." },
  { id: 's5', topic: 'sira', question: "Hijrat qaysi yili bo'lgan (milodiy)?", options: ['610', '622', '632'], answer: 1, explanation: "Makkadan Madinaga hijrat milodiy 622 yilda bo'lgan va hijriy taqvim shundan boshlanadi." },
  { id: 's6', topic: 'sira', question: "Hijratda Payg'ambarimizga (s.a.v.) kim hamroh bo'lgan?", options: ['Abu Bakr (r.a.)', 'Usmon (r.a.)', 'Hamza (r.a.)'], answer: 0, explanation: "Abu Bakr Siddiq (r.a.) Savr g'orida ham hamroh bo'lgan." },
  { id: 's7', topic: 'sira', question: "Islomdagi birinchi katta jang qaysi?", options: ['Uhud', 'Xandaq', 'Badr'], answer: 2, explanation: "Badr jangi hijriy 2-yil Ramazon oyida bo'lgan." },
  { id: 's8', topic: 'sira', question: "Payg'ambarimiz (s.a.v.) qaysi qabiladan bo'lganlar?", options: ['Quraysh', 'Avs', 'Xazraj'], answer: 0, explanation: "Payg'ambarimiz Quraysh qabilasining Bani Hoshim urug'idandir." },
  { id: 's9', topic: 'sira', question: "«Asadulloh» — Allohning sheri laqabi kimga berilgan?", options: ['Hamza (r.a.)', 'Xolid (r.a.)', "Sa'd (r.a.)"], answer: 0, explanation: "Hamza ibn Abdulmuttalib (r.a.) — Payg'ambarimizning amakilari, «Allohning sheri»." },
  { id: 's10', topic: 'sira', question: "«Sayfulloh» — Allohning qilichi laqabi kimga berilgan?", options: ['Ali (r.a.)', 'Xolid ibn Valid (r.a.)', 'Umar (r.a.)'], answer: 1, explanation: "Xolid ibn Valid (r.a.)ga Mu'ta jangida bu laqab berilgan." },
  { id: 's11', topic: 'sira', question: "Payg'ambarimiz (s.a.v.) necha yoshda vafot etganlar?", options: ['60', '63', '65'], answer: 1, explanation: "Payg'ambarimiz (s.a.v.) 63 yoshlarida Madinada vafot etganlar." },
  { id: 's12', topic: 'sira', question: "Alloh Payg'ambarimizga (s.a.v.) jannatda bergan daryoning nomi nima?", options: ['Kavsar', 'Tasnim', 'Salsabil'], answer: 0, explanation: "«Albatta, Biz senga Kavsarni berdik» (Kavsar, 1)." },
  { id: 's13', topic: 'sira', question: "Me'roj kechasida qaysi ibodat farz qilingan?", options: ['Ro\'za', 'Besh vaqt namoz', 'Zakot'], answer: 1, explanation: "Isro va Me'roj kechasida besh vaqt namoz farz qilingan." },

  // Ibodat
  { id: 'i1', topic: 'ibodat', question: "Islomning nechta ustuni (rukni) bor?", options: ['4', '5', '6'], answer: 1, explanation: "Shahodat, namoz, zakot, ro'za va haj — Islomning besh ustuni." },
  { id: 'i2', topic: 'ibodat', question: "Qiyomat kuni bandadan birinchi bo'lib qaysi amali so'raladi?", options: ['Zakot', 'Namoz', "Ro'za"], answer: 1, explanation: "«Qiyomat kuni bandadan birinchi hisob qilinadigan amal — namozdir» (Termiziy, 413)." },
  { id: 'i3', topic: 'ibodat', question: "Bir kecha-kunduzda necha rakat farz namoz bor?", options: ['15', '17', '21'], answer: 1, explanation: 'Bomdod 2, Peshin 4, Asr 4, Shom 3, Xufton 4 — jami 17 rakat.' },
  { id: 'i4', topic: 'ibodat', question: "Ramazon ro'zasi hijratning nechanchi yili farz bo'lgan?", options: ['1-yil', '2-yil', '5-yil'], answer: 1, explanation: "Ramazon ro'zasi hijriy 2-yil Sha'bon oyida farz qilingan." },
  { id: 'i5', topic: 'ibodat', question: "Zakot nisobidan necha foiz beriladi?", options: ['2,5%', '5%', '10%'], answer: 0, explanation: "Pul va savdo mollaridan qirqdan bir — 2,5% zakot beriladi." },
  { id: 'i6', topic: 'ibodat', question: "Jamoat namozining savobi yolg'iz o'qilganidan necha daraja ortiq?", options: ['10', '25', '27'], answer: 2, explanation: "«Jamoat namozi yolg'iz namozdan yigirma yetti daraja afzal» (Buxoriy, 645)." },
  { id: 'i7', topic: 'ibodat', question: 'Qadr kechasi qaysi oyda?', options: ['Rajab', "Sha'bon", 'Ramazon'], answer: 2, explanation: "Qadr kechasi Ramazonning oxirgi o'n kunligida, ming oydan yaxshiroqdir." },
  { id: 'i8', topic: 'ibodat', question: "Hanafiy mazhabida vitr namozi hukmi qanday?", options: ['Farz', 'Vojib', 'Mustahab'], answer: 1, explanation: "Imom A'zam Abu Hanifa nazdida vitr namozi vojibdir." },
  { id: 'i9', topic: 'ibodat', question: "Haj qaysi oyda ado etiladi?", options: ['Zulhijja', 'Muharram', 'Shavvol'], answer: 0, explanation: "Haj amallari Zulhijja oyining 8–13 kunlarida bajariladi." },
  { id: 'i10', topic: 'ibodat', question: "Tahoratning farzlari nechta?", options: ['3', '4', '6'], answer: 1, explanation: "Hanafiy mazhabida tahoratning to'rt farzi bor: yuzni yuvish, qo'llarni tirsak bilan, boshga mash, oyoqlarni to'piq bilan yuvish." },
  { id: 'i11', topic: 'ibodat', question: "Ashuro kuni qaysi oyning o'ninchi kuni?", options: ['Muharram', 'Rajab', 'Safar'], answer: 0, explanation: "Ashuro — Muharram oyining 10-kuni, bu kun ro'za tutish sunnat." },
  { id: 'i12', topic: 'ibodat', question: "Jannatning ro'zadorlar kiradigan eshigi nomi nima?", options: ['Rayyon', 'Firdavs', 'Adn'], answer: 0, explanation: "«Jannatda Rayyon degan eshik bor, undan faqat ro'zadorlar kiradi» (Buxoriy, 1896)." },

  // Aqida
  { id: 'q-aq1', topic: 'aqida', question: "Allohning go'zal ismlari (Asmaul husna) nechta deb rivoyat qilingan?", options: ['97', '99', '101'], answer: 1, explanation: "«Allohning to'qson to'qqizta ismi bor, kim ularni yod olsa, jannatga kiradi» (Buxoriy, 2736)." },
  { id: 'q-aq2', topic: 'aqida', question: "Iymonning nechta rukni bor?", options: ['5', '6', '7'], answer: 1, explanation: "Allohga, farishtalarga, kitoblarga, payg'ambarlarga, oxirat kuniga va taqdirga iymon." },
  { id: 'q-aq3', topic: 'aqida', question: "Vahiy keltiruvchi farishta kim?", options: ['Mikoil (a.s.)', 'Jabroil (a.s.)', 'Isrofil (a.s.)'], answer: 1, explanation: "Jabroil (a.s.) payg'ambarlarga vahiy keltiruvchi farishtadir." },
  { id: 'q-aq4', topic: 'aqida', question: "Sur chaluvchi farishta kim?", options: ['Isrofil (a.s.)', 'Azroil', 'Molik'], answer: 0, explanation: "Isrofil (a.s.) Qiyomat kuni Surga puflaydi." },
  { id: 'q-aq5', topic: 'aqida', question: "Jahannam qo'riqchisi bo'lgan farishta kim?", options: ['Rizvon', 'Molik', 'Munkar'], answer: 1, explanation: "«Ey Molik, Robbing bizni o'ldirsin» (Zuxruf, 77). Jannat qo'riqchisi — Rizvon." },
  { id: 'q-aq6', topic: 'aqida', question: "Muso (a.s.)ga nozil qilingan kitob qaysi?", options: ['Zabur', 'Injil', 'Tavrot'], answer: 2, explanation: "Tavrot — Muso (a.s.)ga, Zabur — Dovud (a.s.)ga, Injil — Iso (a.s.)ga nozil qilingan." },
  { id: 'q-aq7', topic: 'aqida', question: 'Jannat ahli eng avval qanday taom yeydi?', options: ['Uzum', 'Baliq jigari', 'Asal'], answer: 1, explanation: "Hadisda: «Jannat ahlining ilk taomi — baliq jigarining qo'shimchasidir» (Buxoriy, 3329)." },

  // Tarix
  { id: 't1', topic: 'tarix', question: "«Sahihi Buxoriy» muallifi Imom Buxoriy qayerda tug'ilgan?", options: ['Samarqand', 'Buxoro', 'Termiz'], answer: 1, explanation: "Imom Muhammad ibn Ismoil al-Buxoriy 810 yilda Buxoroda tug'ilgan." },
  { id: 't2', topic: 'tarix', question: "Imom Buxoriyning maqbarasi qayerda joylashgan?", options: ['Xartang (Samarqand)', 'Buxoro', 'Toshkent'], answer: 0, explanation: "Imom Buxoriy Samarqand yaqinidagi Xartang qishlog'ida dafn etilgan." },
  { id: 't3', topic: 'tarix', question: "«Sunani Termiziy» muallifi Imom Termiziy qaysi shahardan?", options: ['Termiz', 'Qarshi', 'Nasaf'], answer: 0, explanation: "Imom Abu Iyso Termiziy hozirgi Surxondaryo viloyatidagi Termiz shahridan." },
  { id: 't4', topic: 'tarix', question: "Hanafiy mazhabidagi «Hidoya» asari muallifi kim?", options: ['Burhoniddin Marg\'inoniy', 'Abu Mansur Moturidiy', "Imom Nasafiy"], answer: 0, explanation: "«Hidoya» — Farg'ona vodiysidan yetishib chiqqan Burhoniddin Marg'inoniyning mashhur fiqh asari." },
  { id: 't5', topic: 'tarix', question: "Ahli sunna aqidasidagi Moturidiya maktabi asoschisi qaysi shahardan?", options: ['Samarqand', 'Xiva', "Farg'ona"], answer: 0, explanation: "Imom Abu Mansur Moturidiy Samarqandda yashab o'tgan." },
  { id: 't6', topic: 'tarix', question: "Usmon (r.a.) Mushafining qadimiy nusxalaridan biri qaysi shaharda saqlanadi?", options: ['Toshkent', 'Nukus', 'Andijon'], answer: 0, explanation: "«Usmon Mushafi» Toshkentdagi Hazrati Imom majmuasida saqlanadi." },
  { id: 't7', topic: 'tarix', question: "Birinchi xalifa kim bo'lgan?", options: ['Umar (r.a.)', 'Abu Bakr (r.a.)', 'Usmon (r.a.)'], answer: 1, explanation: "Abu Bakr Siddiq (r.a.) Payg'ambarimiz vafotidan so'ng birinchi xalifa bo'ldi." },
  { id: 't8', topic: 'tarix', question: "Qur'onni bitta mushafga jamlashni birinchi bo'lib kim boshlagan?", options: ['Abu Bakr (r.a.)', 'Ali (r.a.)', 'Muoviya (r.a.)'], answer: 0, explanation: "Yamoma jangidan keyin Abu Bakr (r.a.) davrida Zayd ibn Sobit Qur'onni jamlagan, Usmon (r.a.) esa nusxalarini ko'paytirgan." },
];

/** Fisher–Yates shuffle with an injectable RNG (testable). */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    const temp = copy[index] as T;
    copy[index] = copy[swap] as T;
    copy[swap] = temp;
  }
  return copy;
}

export type QuizTopic = QuizQuestion['topic'];

export interface QuizTopicInfo {
  id: QuizTopic;
  title: string;
  subtitle: string;
}

export const QUIZ_TOPICS: readonly QuizTopicInfo[] = [
  { id: 'quran', title: "Qur'on", subtitle: 'Suralar va oyatlar' },
  { id: 'anbiyo', title: "Payg'ambarlar", subtitle: 'Anbiyolar qissalari' },
  { id: 'sira', title: 'Siyrat', subtitle: "Payg'ambarimiz hayoti" },
  { id: 'ibodat', title: 'Ibodat', subtitle: 'Namoz, ro\'za, zakot, haj' },
  { id: 'aqida', title: 'Aqida', subtitle: 'Iymon asoslari' },
  { id: 'tarix', title: 'Tarix', subtitle: 'Islom tarixi va olimlar' },
];

export function isQuizTopic(value: string): value is QuizTopic {
  return QUIZ_TOPICS.some((topic) => topic.id === value);
}

/** Shuffles a question's options and remaps the correct answer index. */
export function shuffleOptions(question: QuizQuestion, random: () => number = Math.random): QuizQuestion {
  const order = shuffle([0, 1, 2] as const, random);
  const options = order.map((index) => question.options[index]) as [string, string, string];
  const answer = order.indexOf(question.answer) as 0 | 1 | 2;
  return { ...question, options, answer };
}

export function countByTopic(topic: QuizTopic): number {
  return QUIZ_QUESTIONS.filter((question) => question.topic === topic).length;
}

export function pickQuizRound(count: number, random: () => number = Math.random, topic?: QuizTopic): QuizQuestion[] {
  const pool = topic ? QUIZ_QUESTIONS.filter((question) => question.topic === topic) : QUIZ_QUESTIONS;
  return shuffle(pool, random)
    .slice(0, Math.min(count, pool.length))
    .map((question) => shuffleOptions(question, random));
}
