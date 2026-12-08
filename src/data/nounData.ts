import { predictGenderFromEnding } from '@utils/gender';
import type { Gender, NounGender } from '@/types/grammar';

/**
 * Hangi kelimelerin isim olduğu ve cinsiyetleri.
 *
 * Kelime verisinde sözcük türü alanı yok, bu yüzden isimler burada id ile
 * sayılır. Sayılar (jedan, dva...) ve zarflar (danas, sutra, ujutru...) isim
 * değildir ve listeye alınmaz — onlara cinsiyet sormak yanlış olurdu.
 *
 * Cinsiyetin KENDİSİ burada tutulmaz: `utils/gender.ts` içindeki kural sondan
 * türetir, yalnızca kuralın yanıldığı 12 kelime aşağıda istisna olarak yazılıdır.
 */

/** Bu kategorilerin tamamı isimdir. */
const NOUN_CATEGORIES = [
  'food',
  'objects',
  'family',
  'body',
  'calendar',
  'places',
  'produce',
  'jobs',
  'home',
  'animals',
  'nature',
  'countries',
  'freetime',
  'city',
  'schoolwork',
  'wellbeing',
  'kitchen',
  'clothing',
  'technology',
  'journeys',
  'furniture',
  'household',
  'life',
] as const;

/** Hava kategorisi çoğunlukla kalıp ve zarf ("Pada kiša", "sunčano"); yalnızca gerçek isimler alınır. */
const NOUN_IDS_IN_WEATHER = new Set([
  'weather_010', // Magla
  'weather_011', // Oluja
  'weather_012', // Stepen
  'weather_013', // Prognoza
  'weather_014', // Led
]);

/** Sıfat kategorisindeki tek isim. */
const NOUN_IDS_IN_ADJECTIVES = new Set(['adjectives_019']); // Boja

/**
 * Durum kategorileri (restoran, doktor, alışveriş, yolculuk) karışık: kalıplar
 * ("Boli me glava", "Koliko košta?"), sıfatlar (skupo, bolestan) ve yön
 * zarfları (levo, desno) isim değildir. Yalnızca gerçek isimler alınır.
 */
const NOUN_IDS_IN_SITUATIONS = new Set([
  ...['001', '002', '003', '004', '005', '006', '007', '008', '009', '010', '011'].map((n) => `restaurant_${n}`),
  ...['001', '002', '003', '004', '007', '008', '010', '011', '012'].map((n) => `health_${n}`),
  ...['001', '002', '003', '007', '008', '009', '010', '011', '012', '013', '014'].map((n) => `shopping_${n}`),
  ...['001', '002', '003', '004', '005', '009', '010', '011'].map((n) => `travel_${n}`),
]);

/**
 * numbers kategorisi karışık: sayı, zarf ve isim bir arada. Yalnızca gerçek
 * isimler alınır (sat, dan, godina...); "jedan/dva" sayı, "danas/sutra" zarftır.
 */
const NOUN_IDS_IN_NUMBERS = new Set([
  'numbers_001', // Nula
  'numbers_014', // Hiljada
  'numbers_015', // Sat
  'numbers_016', // Minut
  'numbers_017', // Dan
  'numbers_018', // Nedelja
  'numbers_019', // Mesec
  'numbers_020', // Godina
  'numbers_027', // Podne
  'numbers_028', // Ponoć
  'numbers_029', // Vreme
  'numbers_030', // Trenutak
]);

/**
 * errands (resmî işler, 25 Kasım) karışık kategori: 33 isim, 12 fiil, 4 sıfat, 1 zarf.
 * Yalnızca isimler (errands_001-033) alınır.
 */
const NOUN_IDS_IN_ERRANDS = new Set(Array.from({ length: 33 }, (_, index) => `errands_${String(index + 1).padStart(3, '0')}`));

/** feelings (duygular, 26 Kasım): 20 isim (feelings_001-020), 15 sıfat, 12 fiil, 3 zarf. */
const NOUN_IDS_IN_FEELINGS = new Set(Array.from({ length: 20 }, (_, index) => `feelings_${String(index + 1).padStart(3, '0')}`));

/**
 * directions (yol tarifi, 26 Kasım): 21 isim (directions_001-021), 15 fiil, 4 sıfat, 5 zarf.
 * Öbekler (red vožnje, pešački prelaz, povratna karta) isim sayılmaz: hâl sorusuna girmezler.
 */
const NOUN_IDS_IN_DIRECTIONS = new Set(Array.from({ length: 21 }, (_, index) => `directions_${String(index + 1).padStart(3, '0')}`));

/**
 * routine (gün düzeni, 26 Kasım): 14 isim (routine_001-014), 18 fiil, 5 sıfat, 8 zarf / bağlaç.
 * Öbekler (U koliko sati?, pola osam, četvrt do devet, slobodno vreme, pasta za zube) isim sayılmaz.
 */
const NOUN_IDS_IN_ROUTINE = new Set(Array.from({ length: 14 }, (_, index) => `routine_${String(index + 1).padStart(3, '0')}`));

/**
 * work (iş ve ofis, 27 Kasım, A2'nin ilk partisi): 22 isim (work_001-022), 13 fiil, 9 sıfat, 2 zarf.
 * Öbekler (službeni put, puno radno vreme, dati otkaz, radno mesto) isim sayılmaz.
 */
const NOUN_IDS_IN_WORK = new Set(Array.from({ length: 22 }, (_, index) => `work_${String(index + 1).padStart(3, '0')}`));

/**
 * education (okul ve üniversite, 28 Kasım, A2'nin ikinci partisi): 28 isim (education_001-028), 10 fiil, 7 sıfat.
 * Öbekler (prijemni ispit, studentski dom, Na kojoj si godini?…) isim sayılmaz.
 */
const NOUN_IDS_IN_EDUCATION = new Set(Array.from({ length: 28 }, (_, index) => `education_${String(index + 1).padStart(3, '0')}`));

/**
 * media (medya ve iletişim, 28 Kasım, A2'nin üçüncü partisi): 30 isim (media_001-030), 10 fiil, 6 sıfat.
 * uživo zarf; öbekler (društvene mreže, crtani film, Šta ima novo?) isim sayılmaz.
 */
const NOUN_IDS_IN_MEDIA = new Set(Array.from({ length: 30 }, (_, index) => `media_${String(index + 1).padStart(3, '0')}`));

/**
 * relationships (ilişkiler ve insanlar, 28 Kasım, A2'nin dördüncü partisi): 28 isim (relationships_001-028), 12 fiil, 7 sıfat.
 * Öbekler (na prvi pogled, Kako ste se upoznali?, Sve najbolje!) isim sayılmaz.
 */
const NOUN_IDS_IN_RELATIONSHIPS = new Set(Array.from({ length: 28 }, (_, index) => `relationships_${String(index + 1).padStart(3, '0')}`));

/**
 * sport (spor ve sağlıklı yaşam, 28 Kasım, A2'nin beşinci partisi): 28 isim (sport_001-028), 12 fiil, 7 sıfat.
 * Öbekler (Ko vodi?, Koji je rezultat?, Idemo!) isim sayılmaz.
 */
const NOUN_IDS_IN_SPORT = new Set(Array.from({ length: 28 }, (_, index) => `sport_${String(index + 1).padStart(3, '0')}`));

/**
 * environment (çevre ve iklim, 28 Kasım, A2'nin altıncı partisi): 28 isim (environment_001-028), 12 fiil, 7 sıfat.
 * Öbekler (Životna sredina, Klimatske promene, Globalno zagrevanje) isim sayılmaz.
 */
const NOUN_IDS_IN_ENVIRONMENT = new Set(Array.from({ length: 28 }, (_, index) => `environment_${String(index + 1).padStart(3, '0')}`));

/**
 * celebrations (bayram ve gelenek, 29 Kasım, A2'nin yedinci partisi): 28 isim (celebrations_001-028), 12 fiil, 6 sıfat.
 * Öbekler (Srećan rođendan!, Srećna Nova godina!, Živeli!, Srećan Bajram!) isim sayılmaz.
 */
const NOUN_IDS_IN_CELEBRATIONS = new Set(Array.from({ length: 28 }, (_, index) => `celebrations_${String(index + 1).padStart(3, '0')}`));

/**
 * abstract (soyut kavramlar, 29 Kasım, A2'nin onuncu partisi): 30 isim (abstract_001-030), 10 fiil, 6 sıfat.
 * Öbekler (Po mom mišljenju, Nemam pojma, Bez sumnje, Nema veze) isim sayılmaz.
 */
const NOUN_IDS_IN_ABSTRACT = new Set(Array.from({ length: 30 }, (_, index) => `abstract_${String(index + 1).padStart(3, '0')}`));

/**
 * cooking (yemek pişirme, 29 Kasım, 2300 planının ilk partisi): 22 isim (cooking_001-022), 16 fiil, 7 sıfat.
 * Öbekler (Beli luk, Mleveno meso, Na laganoj vatri, Po ukusu, Prašak za pecivo) isim sayılmaz.
 */
const NOUN_IDS_IN_COOKING = new Set(Array.from({ length: 22 }, (_, index) => `cooking_${String(index + 1).padStart(3, '0')}`));

/**
 * shopping2 (alışveriş 2, 29 Kasım, 2300 planının ikinci partisi): 25 isim (shopping2_001-025), 9 fiil, 7 sıfat, 1 zarf.
 * Öbekler (Samo gledam, Tržni centar, Pokretne stepenice, Platiti karticom, U gotovini, Na rate, Fiskalni račun, Spisak za kupovinu) isim sayılmaz.
 */
const NOUN_IDS_IN_SHOPPING2 = new Set(Array.from({ length: 25 }, (_, index) => `shopping2_${String(index + 1).padStart(3, '0')}`));

/**
 * internet (internet ve telefon, 29 Kasım, 2300 planının üçüncü partisi): 24 isim (internet_001-024), 12 fiil, 5 sıfat, 1 zarf.
 * Öbekler (Propušteni poziv, Govorna pošta, Glasovna poruka, Nema signala, Korisničko ime, Mobilni podaci, Pametni telefon, Snimak ekrana) isim sayılmaz.
 */
const NOUN_IDS_IN_INTERNET = new Set(Array.from({ length: 24 }, (_, index) => `internet_${String(index + 1).padStart(3, '0')}`));

/**
 * culture (kültür ve sanat, 30 Kasım, 2300 planının dördüncü partisi): 37 isim (culture_001-037), 6 fiil, 6 sıfat.
 * Öbek (Kulturni centar) isim sayılmaz.
 */
const NOUN_IDS_IN_CULTURE = new Set(Array.from({ length: 37 }, (_, index) => `culture_${String(index + 1).padStart(3, '0')}`));

/**
 * health2 (sağlık 2, 30 Kasım, 2300 planının beşinci partisi): 36 isim (health2_001-036), 7 fiil, 4 sıfat.
 * Öbekler (Medicinska sestra, Analiza krvi, Dom zdravlja) isim sayılmaz.
 */
const NOUN_IDS_IN_HEALTH2 = new Set(Array.from({ length: 36 }, (_, index) => `health2_${String(index + 1).padStart(3, '0')}`));

/**
 * travel2 (seyahat 2, 30 Kasım, 2300 planının altıncı ve son partisi): 28 isim (travel2_001-028), 11 fiil, 4 sıfat.
 * Öbekler (Turistička agencija, Pasoška kontrola, Vreća za spavanje, Kupaći kostim, Nacionalni park, Jednosmerna karta, Srećan put!) isim sayılmaz.
 */
const NOUN_IDS_IN_TRAVEL2 = new Set(Array.from({ length: 28 }, (_, index) => `travel2_${String(index + 1).padStart(3, '0')}`));

/**
 * body2 (insan vücudu, 2 Aralık): 28 isim (body2_001-028), 5 fiil, 5 sıfat.
 * Öbekler (Ručni zglob, Skočni zglob, Nožni prst) isim sayılmaz.
 */
const NOUN_IDS_IN_BODY2 = new Set(Array.from({ length: 28 }, (_, index) => `body2_${String(index + 1).padStart(3, '0')}`));

/**
 * feelings2 (duygular ve karakter 2, 3 Aralık): 21 isim (feelings2_001-021), 16 sıfat, 9 fiil.
 * Öbekler (Svaka čast!, Šteta!, Ne brini!, Žao mi je) isim sayılmaz.
 */
const NOUN_IDS_IN_FEELINGS2 = new Set(Array.from({ length: 21 }, (_, index) => `feelings2_${String(index + 1).padStart(3, '0')}`));

/**
 * chores (ev işleri, 3 Aralık): 18 isim (chores_001-018), 9 fiil, 8 sıfat, 1 zarf.
 * Öbekler (Kućni poslovi, Prati sudove, Red je na tebe!…) isim sayılmaz.
 */
const NOUN_IDS_IN_CHORES = new Set(Array.from({ length: 18 }, (_, index) => `chores_${String(index + 1).padStart(3, '0')}`));

/**
 * jobsearch (iş arama, 3 Aralık): 18 isim (jobsearch_001-018), 9 fiil, 8 sıfat.
 * Öbekler (Oglas za posao, Bruto plata, Ljudski resursi…) isim sayılmaz.
 */
const NOUN_IDS_IN_JOBSEARCH = new Set(Array.from({ length: 18 }, (_, index) => `jobsearch_${String(index + 1).padStart(3, '0')}`));

/**
 * officialdom (resmî işler 2, 3 Aralık): 17 isim (officialdom_001-017), 8 fiil, 8 sıfat, 1 zarf.
 * Öbekler (Matična služba, Boravišna dozvola, Čekati u redu…) isim sayılmaz.
 */
const NOUN_IDS_IN_OFFICIALDOM = new Set(Array.from({ length: 17 }, (_, index) => `officialdom_${String(index + 1).padStart(3, '0')}`));

/**
 * city2 (şehir altyapısı, 3 Aralık): 22 isim (city2_001-022), 7 fiil, 5 sıfat.
 * Öbekler (Kružni tok, Parking mesto, Gradski prevoz…) isim sayılmaz.
 */
const NOUN_IDS_IN_CITY2 = new Set(Array.from({ length: 22 }, (_, index) => `city2_${String(index + 1).padStart(3, '0')}`));

/**
 * nature2 (coğrafya ve yer şekilleri, 3 Aralık): 24 isim (nature2_001-024), 4 fiil, 9 sıfat.
 * Öbekler (Nadmorska visina, Severni pol, Izlazak sunca…) isim sayılmaz.
 */
const NOUN_IDS_IN_NATURE2 = new Set(Array.from({ length: 24 }, (_, index) => `nature2_${String(index + 1).padStart(3, '0')}`));

/**
 * hobbies (hobiler ve boş zaman, 3 Aralık): 27 isim (hobbies_001-027), 10 fiil, 5 sıfat.
 * Öbekler (Ručni rad, Štap za pecanje, Društvena igra…) isim sayılmaz.
 */
const NOUN_IDS_IN_HOBBIES = new Set(Array.from({ length: 27 }, (_, index) => `hobbies_${String(index + 1).padStart(3, '0')}`));

/**
 * family2 (geniş aile ve hayat olayları, 3 Aralık): 27 isim (family2_001-027), 10 fiil, 5 sıfat.
 * Öbekler (Medeni mesec, Mladi par, Porodično stablo…) isim sayılmaz.
 */
const NOUN_IDS_IN_FAMILY2 = new Set(Array.from({ length: 27 }, (_, index) => `family2_${String(index + 1).padStart(3, '0')}`));

/**
 * home2 (ev aletleri ve tamir, 3 Aralık): 25 isim (home2_001-025), 10 fiil, 5 sıfat.
 * Öbekler (Francuski ključ, Kutija za alat, Kratak spoj…) isim sayılmaz.
 */
const NOUN_IDS_IN_HOME2 = new Set(Array.from({ length: 25 }, (_, index) => `home2_${String(index + 1).padStart(3, '0')}`));

/**
 * food3 (Sırp mutfağı, 3 Aralık): 20 isim (food3_001-020), 2 fiil, 3 sıfat.
 * Öbekler (Karađorđeva šnicla, Punjene paprike, Kiseli kupus…) isim sayılmaz.
 */
const NOUN_IDS_IN_FOOD3 = new Set(Array.from({ length: 20 }, (_, index) => `food3_${String(index + 1).padStart(3, '0')}`));

interface GenderException {
  gender: Gender;
  pluralOnly?: boolean;
  noteTr: string;
  noteEn: string;
}

/**
 * Sondan okunan kuralın yanıldığı kelimeler.
 *
 * ANAHTAR wordId'dir, kelimenin kendisi DEĞİL: veride "Sto" iki kez geçiyor —
 * `objects_006` masa (eril), `numbers_013` yüz (sayı, isim bile değil). Metne
 * göre anahtarlansaydı sayı olan "Sto"ya masanın istisnası uygulanırdı.
 */
const GENDER_EXCEPTIONS: Record<string, GenderException> = {
  food_021: {
    gender: 'f',
    noteTr: '-o ile bitmesine rağmen DİŞİL. Tekil hâli aldatıcı: so, ali soli (tuzun).',
    noteEn: 'Ends in -o but is FEMININE. The singular is deceptive: so, but soli (of salt).',
  },
  objects_005: {
    gender: 'm',
    noteTr: 'Yabancı kökenli (auto), -o ile biter ama ERİL çekilir: auto, auta.',
    noteEn: 'A loanword (auto) ending in -o, but declined as MASCULINE: auto, auta.',
  },
  shopping_014: {
    gender: 'm',
    noteTr: 'Yabancı kökenli (euro), -o ile biter ama ERİL çekilir: evro, evra; dva evra, pet evra.',
    noteEn: 'A loanword (euro) ending in -o, but declined as MASCULINE: evro, evra; dva evra, pet evra.',
  },
  objects_006: {
    gender: 'm',
    noteTr: '-o ile bitmesine rağmen ERİL: sto, stola. Sayı olan "sto" (yüz) ile karıştırma.',
    noteEn: 'Ends in -o but is MASCULINE: sto, stola. Don’t confuse it with the number "sto" (hundred).',
  },
  objects_008: {
    gender: 'n',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -a ile bittiği için dişil sanılır ama NÖTR çoğuldur.',
    noteEn: 'Plural-only: there is no singular. It ends in -a so it looks feminine, but it is NEUTER plural.',
  },
  objects_030: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -e ile bittiği için nötr sanılır ama DİŞİL çoğuldur.',
    noteEn: 'Plural-only: there is no singular. It ends in -e so it looks neuter, but it is FEMININE plural.',
  },
  numbers_028: {
    gender: 'f',
    noteTr:
      'Ünsüzle bitmesine rağmen DİŞİL. Sırpçada -ć/-st/-v ile biten bir grup isim böyledir (noć, ljubav, stvar) — ezberlenmesi gereken bir sınıf.',
    noteEn: 'Ends in a consonant but is FEMININE. A group of Serbian nouns ending in -ć/-st/-v behave like this (noć, ljubav, stvar) — a class to memorise.',
  },
  family_013: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: erkeği anlatır. Tata (baba) da böyledir. Çekimde -a isimler gibi davranır: deda → dedu.',
    noteEn: 'Ends in -a but is MASCULINE: it refers to a man. Tata (dad) works the same way. It declines like -a nouns: deda → dedu.',
  },
  body_006: {
    gender: 'n',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -a ile bittiği için dişil sanılır ama NÖTR çoğuldur (vrata gibi).',
    noteEn: 'Plural-only: there is no singular. It ends in -a so it looks feminine, but it is NEUTER plural (like vrata).',
  },
  body_012: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -e ile bittiği için nötr sanılır ama DİŞİL çoğuldur (naočare gibi).',
    noteEn: 'Plural-only: there is no singular. It ends in -e so it looks neuter, but it is FEMININE plural (like naočare).',
  },
  body_014: {
    gender: 'f',
    noteTr: 'Çoğul biçim: tekili cipela (dişil). Dişil çoğullar -e ile biter, bu yüzden nötr sanılır.',
    noteEn: 'A plural form: the singular is cipela (feminine). Feminine plurals end in -e, so it looks neuter.',
  },
  calendar_010: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL — ponoć ve ljubav ile aynı sınıf: ova jesen (bu sonbahar).',
    noteEn: 'Ends in a consonant but is FEMININE — the same class as ponoć and ljubav: ova jesen (this autumn).',
  },
  home_019: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: erkek komşu. Kadın komşu komšinica. Deda gibi -a isimler gibi çekilir: komšiju, komšiji.',
    noteEn: 'Ends in -a but is MASCULINE: a male neighbour (a woman is komšinica). Like deda, it declines like -a nouns: komšiju, komšiji.',
  },
  work_001: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: erkek iş arkadaşı (kadın koleginica). Komšija gibi -a isimler gibi çekilir: kolegu, kolegi, kolegom.',
    noteEn: 'Ends in -a but is MASCULINE: a male colleague (a woman is koleginica). Like komšija, it declines like -a nouns: kolegu, kolegi, kolegom.',
  },
  schoolwork_012: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL — noć, jesen, ljubav ile aynı sınıf: ova reč (bu kelime), reči (kelimenin).',
    noteEn: 'Ends in a consonant but is FEMININE — the same class as noć, jesen and ljubav: ova reč (this word), reči (of the word).',
  },
  wellbeing_017: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -st ile biten soyut isimler (bolest, radost, mladost) hep dişildir.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -st (bolest, radost, mladost) are always feminine.',
  },
  wellbeing_020: {
    gender: 'n',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -a ile bittiği için dişil sanılır ama NÖTR çoğuldur (vrata, usta gibi).',
    noteEn: 'Plural-only: there is no singular. It ends in -a so it looks feminine, but it is NEUTER plural (like vrata and usta).',
  },
  wellbeing_030: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL — ponoć ve jesen ile aynı sınıf: velika ljubav (büyük aşk).',
    noteEn: 'Ends in a consonant but is FEMININE — the same class as ponoć and jesen: velika ljubav (a great love).',
  },
  wellbeing_033: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -st ile biten soyut isimler (radost, bolest) hep dişildir.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -st (radost, bolest) are always feminine.',
  },
  furniture_019: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -e ile bittiği için nötr sanılır ama DİŞİL çoğuldur (naočare, makaze gibi): idemo stepenicama.',
    noteEn: 'Plural-only: there is no singular. It ends in -e so it looks neuter, but it is FEMININE plural (like naočare and makaze): idemo stepenicama.',
  },
  furniture_042: {
    gender: 'm',
    noteTr: '-o ile bitmesine rağmen ERİL. Sondaki -o aslında bir -l: ugao, ugla (köşenin), u uglu. Posao gibi.',
    noteEn: 'Ends in -o but is MASCULINE. The final -o is really an -l: ugao, ugla (of the corner), u uglu. Like posao.',
  },
  household_008: {
    gender: 'n',
    pluralOnly: true,
    noteTr: 'Odun anlamında yalnızca çoğul: drvo (ağaç, tahta) kelimesinin çoğulu. -a ile bittiği için dişil sanılır ama NÖTR çoğuldur (vrata gibi).',
    noteEn: 'Plural only in the sense of firewood: the plural of drvo (tree, wood). It ends in -a so it looks feminine, but it is NEUTER plural (like vrata).',
  },
  household_019: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok, tek bir makas da "makaze". -e ile biter ama DİŞİL çoğuldur (naočare gibi).',
    noteEn: 'Plural-only: there is no singular, one pair is still "makaze". It ends in -e but is FEMININE plural (like naočare).',
  },
  household_021: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -e ile biter ama DİŞİL çoğuldur (stepenice gibi).',
    noteEn: 'Plural-only: there is no singular. It ends in -e but is FEMININE plural (like stepenice).',
  },
  life_007: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, starost): moja mladost.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, starost): moja mladost.',
  },
  life_008: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (mladost, radost).',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (mladost, radost).',
  },
  life_023: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir: bolja budućnost (daha iyi bir gelecek).',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine: bolja budućnost (a better future).',
  },
  life_024: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (budućnost gibi).',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (like budućnost).',
  },
  feelings_010: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL — noć, reč, ljubav ile aynı sınıf: velika zavist (büyük haset), zavisti (hasedin).',
    noteEn: 'Ends in a consonant but is FEMININE — the same class as noć, reč and ljubav: velika zavist (great envy), zavisti (of envy).',
  },
  feelings_014: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, mladost): velika hrabrost.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, mladost): velika hrabrost.',
  },
  education_017: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): srpska književnost.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): srpska književnost.',
  },
  media_001: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: vest, reč ve noć gibi ünsüzle biten dişil isimlerdendir: dobra vest, loša vest.',
    noteEn: 'Ends in a consonant but is FEMININE: vest is one of the consonant-final feminine nouns, like reč and noć: dobra vest, loša vest.',
  },
  media_004: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tek bir gazete de "novine". -e ile biter ama DİŞİL çoğuldur (naočare, makaze gibi): Ove novine su nove.',
    noteEn: 'Plural-only: a single newspaper is still "novine". It ends in -e but is FEMININE plural (like naočare and makaze): Ove novine su nove.',
  },
  media_013: {
    gender: 'm',
    noteTr: '-o ile bitmesine rağmen ERİL (auto gibi). Çekimde gövdeye -j- girer: radio, radija, radiju, radiom.',
    noteEn: 'Ends in -o but is MASCULINE (like auto). A -j- joins the stem in the cases: radio, radija, radiju, radiom.',
  },
  relationships_014: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: düğündeki damat. Kolega ve komšija gibi -a isimler gibi çekilir: mladoženju, mladoženji, mladoženjom.',
    noteEn: 'Ends in -a but is MASCULINE: the groom at a wedding. Like kolega and komšija, it declines like -a nouns: mladoženju, mladoženji, mladoženjom.',
  },
  relationships_017: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika vernost, iz vernosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika vernost, iz vernosti.',
  },
  sport_008: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: hakem, yargıç. Kolega ve komšija gibi -a isimler gibi çekilir: sudiju, sudiji, sudijom; sıfat eril: dobar sudija.',
    noteEn: 'Ends in -a but is MASCULINE: a referee or judge. Like kolega and komšija, it declines like -a nouns: sudiju, sudiji, sudijom; the adjective is masculine: dobar sudija.',
  },
  sport_022: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: erkek sporcu (kadın sportistkinja). -ista isimleri hep böyledir (turista gibi): sportistu, sportisti, sportistom.',
    noteEn: 'Ends in -a but is MASCULINE: a male athlete (a woman is sportistkinja). Nouns in -ista are all like this: sportistu, sportisti, sportistom.',
  },
  celebrations_023: {
    gender: 'm',
    noteTr: '-o ile bitmesine rağmen ERİL. Sondaki -o aslında bir -l: anđeo, anđela (meleğin), o anđelu. Posao ve ugao gibi.',
    noteEn: 'Ends in -o but is MASCULINE. The final -o is really an -l: anđeo, anđela (of the angel), o anđelu. Like posao and ugao.',
  },
  abstract_011: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika sličnost, bez sličnosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika sličnost, bez sličnosti.',
  },
  abstract_012: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): nova mogućnost, bez mogućnosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): nova mogućnost, bez mogućnosti.',
  },
  abstract_019: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika vrednost, bez vrednosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika vrednost, bez vrednosti.',
  },
  abstract_020: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika odgovornost, bez odgovornosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika odgovornost, bez odgovornosti.',
  },
  abstract_028: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika prednost, bez prednosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika prednost, bez prednosti.',
  },
  abstract_030: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika opasnost, bez opasnosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika opasnost, bez opasnosti.',
  },
  places_004: {
    gender: 'm',
    noteTr: '-o ile bitmesine rağmen ERİL. Sondaki -o aslında bir -l: posao, posla (işin). Pepeo, sto gibi.',
    noteEn: 'Ends in -o but is MASCULINE. The final -o is really an -l: posao, posla (of the work). Like pepeo and sto.',
  },
  // 30 Kasım: culture.
  culture_004: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): savremena umetnost, ljubav prema umetnosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): savremena umetnost, ljubav prema umetnosti.',
  },
  // 30 Kasım: health2.
  health2_018: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: erkek uzman doktor. -ista isimleri hep böyledir (sportista, turista gibi): kod specijaliste, sa specijalistom; sıfat eril: dobar specijalista.',
    noteEn: 'Ends in -a but is MASCULINE: a (male) specialist doctor. Nouns in -ista are all like this (sportista, turista): kod specijaliste, sa specijalistom; the adjective is masculine: dobar specijalista.',
  },
  health2_021: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL (noć, reč gibi): crvena krv, analiza krvi. İnstrumental krvlju (v + j → vlj, ljubav → ljubavlju gibi).',
    noteEn: 'Ends in a consonant but is FEMININE (like noć and reč): crvena krv, analiza krvi. The instrumental is krvlju (v + j → vlj, like ljubav → ljubavlju).',
  },
  health2_025: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL (vest gibi): slomljena kost, bez kosti. İnstrumental košću (st + j → šć, vest → vešću gibi).',
    noteEn: 'Ends in a consonant but is FEMININE (like vest): slomljena kost, bez kosti. The instrumental is košću (st + j → šć, like vest → vešću).',
  },
  // 30 Kasım: travel2.
  travel2_001: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: erkek turist (kadın turistkinja). -ista isimleri hep böyledir (sportista, specijalista gibi): turistu, turisti, turistom; sıfat eril: strani turista.',
    noteEn: 'Ends in -a but is MASCULINE: a (male) tourist (a woman is turistkinja). Nouns in -ista are all like this (sportista, specijalista): turistu, turisti, turistom; the adjective is masculine: strani turista.',
  },
  travel2_008: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten isimler hep dişildir (umetnost, radost gibi): poznata znamenitost, bez znamenitosti.',
    noteEn: 'Ends in a consonant but is FEMININE: nouns in -ost are always feminine (like umetnost and radost): poznata znamenitost, bez znamenitosti.',
  },
  // 2 Aralık: body2.
  body2_026: {
    gender: 'n',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -a ile bittiği için dişil sanılır ama NÖTR çoğuldur (leđa gibi): zdrava pluća, u plućima.',
    noteEn: 'Plural-only: there is no singular. It ends in -a so it looks feminine, but it is NEUTER plural (like leđa): zdrava pluća, u plućima.',
  },
  body2_027: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -i ile biter ama DİŞİL çoğuldur (stvari gibi): bol u grudima, bez grudi.',
    noteEn: 'Plural-only: there is no singular. It ends in -i but is FEMININE plural (like stvari): bol u grudima, bez grudi.',
  },
  // 3 Aralık: feelings2.
  feelings2_002: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika usamljenost, iz usamljenosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika usamljenost, iz usamljenosti.',
  },
  feelings2_004: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika zahvalnost, iz zahvalnosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika zahvalnost, iz zahvalnosti.',
  },
  feelings2_010: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika lenjost, iz lenjosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika lenjost, iz lenjosti.',
  },
  feelings2_011: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika radoznalost, iz radoznalosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika radoznalost, iz radoznalosti.',
  },
  feelings2_012: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika upornost, bez upornosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika upornost, bez upornosti.',
  },
  feelings2_013: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika skromnost, bez skromnosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika skromnost, bez skromnosti.',
  },
  feelings2_017: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika ljubaznost, hvala na ljubaznosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika ljubaznost, hvala na ljubaznosti.',
  },
  feelings2_019: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika iskrenost, bez iskrenosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika iskrenost, bez iskrenosti.',
  },
  nature2_001: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL (stvar, noć gibi); ek gelince son a düşer: prostrana visoravan, na visoravni.',
    noteEn: 'Ends in a consonant but is FEMININE (like stvar and noć); the last a drops before an ending: prostrana visoravan, na visoravni.',
  },
  city2_020: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: -ista isimleri hep böyledir (turista, sportista gibi): biciklistu, biciklisti, biciklistom; sıfat eril: brz biciklista.',
    noteEn: 'Ends in -a but is MASCULINE: nouns in -ista are all like this (turista, sportista): biciklistu, biciklisti, biciklistom; the adjective is masculine: brz biciklista.',
  },
  jobsearch_010: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL: -ost ile biten soyut isimler hep dişildir (radost, hrabrost): velika nezaposlenost, stopa nezaposlenosti.',
    noteEn: 'Ends in a consonant but is FEMININE: abstract nouns in -ost are always feminine (radost, hrabrost): velika nezaposlenost, stopa nezaposlenosti.',
  },
  feelings2_015: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL (vest, kost gibi -st): čista savest, bez savesti. İnstrumental savešću (st + j → šć).',
    noteEn: 'Ends in a consonant but is FEMININE (like vest and kost, in -st): čista savest, bez savesti. The instrumental is savešću (st + j → šć).',
  },
  feelings2_020: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: -ista isimleri hep böyledir (turista, sportista gibi): optimistu, optimisti, optimistom; sıfat eril: veliki optimista.',
    noteEn: 'Ends in -a but is MASCULINE: nouns in -ista are all like this (turista, sportista): optimistu, optimisti, optimistom; the adjective is masculine: veliki optimista.',
  },
  feelings2_021: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: -ista isimleri hep böyledir (optimista, turista gibi): pesimistu, pesimisti, pesimistom; sıfat eril: veliki pesimista.',
    noteEn: 'Ends in -a but is MASCULINE: nouns in -ista are all like this (optimista, turista): pesimistu, pesimisti, pesimistom; the adjective is masculine: veliki pesimista.',
  },
  // 3 Aralık (family2)
  family2_007: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: deda gibi bir erkeği anlatır. -a isimler gibi çekilir: pradedu, pradede, pradedom; sıfat eril: moj pokojni pradeda.',
    noteEn: 'Ends in -a but is MASCULINE: like deda, it refers to a man. It declines like -a nouns: pradedu, pradede, pradedom; the adjective is masculine: moj pokojni pradeda.',
  },
  family2_025: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL (noć, stvar gibi): iznenadna smrt, posle smrti. İnstrumental smrću (t + j → ć).',
    noteEn: 'Ends in a consonant but is FEMININE (like noć and stvar): iznenadna smrt, posle smrti. The instrumental is smrću (t + j → ć).',
  },
};

/** Canlı eril isimler: akuzatifte -a alırlar (brat → brata). Dişil ve nötr canlılar kurala göre çekilir. */
const ANIMATE_IDS = new Set([
  'life_057', // D1
  'life_056', // D1
  'life_055', // D1
  'furniture_064', // D1
  'journeys_052', // D1
  'countries_024', // D1
  'countries_023', // D1
  'animals_024', // D1
  'animals_023', // D1
  'animals_022', // D1
  'animals_021', // D1
  'home_024', // D1
  'family_003', // Otac
  'family_004', // Roditelji
  'family_005', // Brat
  'family_007', // Sin
  'family_009', // Muž
  'family_013', // Deda
  'family_014', // Prijatelj
  'restaurant_001', // Konobar
  'restaurant_011', // Vegetarijanac
  'health_001', // Lekar
  // Meslekler: jobs_001-014 (učitelj … policajac)
  ...Array.from({ length: 14 }, (_, index) => `jobs_${String(index + 1).padStart(3, '0')}`),
  'jobs_025', // Bibliotekar (26 Kasım, D1)
  'jobs_026', // Vatrogasac (26 Kasım, D1)
  'home_019', // Komšija
  // Eril hayvanlar: Vidim psa, konja, miša.
  ...['001', '004', '010', '011', '013', '015', '017', '018', '019'].map((n) => `animals_${n}`),
  'countries_018', // Srbin
  'countries_019', // Turčin
  'countries_020', // Stranac
  // 3. madde, 3. parti: okul ve iş kişileri, hasta
  ...['001', '029', '030', '040', '041', '042', '043', '044', '045', '046', '047', '049'].map((n) => `schoolwork_${n}`),
  'wellbeing_011', // Pacijent
  // Ev, ev işleri ve hayat kişileri (23 Kasım)
  ...['045', '046'].map((n) => `furniture_${n}`), // stanar, stanodavac
  ...['043', '046', '047'].map((n) => `household_${n}`), // majstor, domaćin, gost
  ...['026', '028', '029', '031', '032', '033', '036'].map((n) => `life_${n}`), // mladić, momak, rođak, ujak, stric, unuk, suprug
  'errands_013', // Službenik
  'errands_022', // Kurir
  ...['004', '005', '006'].map((n) => `directions_${n}`), // putnik, pešak, kontrolor
  ...['001', '002', '003', '004', '005'].map((n) => `work_${n}`), // kolega, poslodavac, kandidat, menadžer, vlasnik (27 Kasım)
  'education_023', // Brucoš (28 Kasım): Vidim brucoša
  ...['009', '010', '011', '012', '027'].map((n) => `media_${n}`), // voditelj, gledalac, slušalac, čitalac, urednik (28 Kasım)
  ...['002', '012', '013', '014', '016', '021', '023', '026'].map((n) => `relationships_${n}`), // poznanik, svedok, kum, mladoženja, svekar, samac, udovac, partner (28 Kasım)
  ...['005', '006', '007', '008', '015', '022', '025'].map((n) => `sport_${n}`), // igrač, trener, navijač, sudija, šampion, sportista, kapiten (28 Kasım)
  ...['026', '027'].map((n) => `environment_${n}`), // insekt, mrav: Vidim insekta / mrava (28 Kasım)
  ...['022', '023', '025'].map((n) => `celebrations_${n}`), // sveštenik, anđeo, muzičar: Vidim sveštenika / anđela / muzičara (29 Kasım)
  ...['002', '016'].map((n) => `shopping2_${n}`), // potrošač, kasir: Pitam kasira (29 Kasım)
  ...['003', '009'].map((n) => `internet_${n}`), // korisnik, pratilac: Imam novog pratioca (29 Kasım)
  // 30 Kasım: umetnik, slikar, pevač, reditelj, pesnik, autor, fotograf: Vidim pevača, Znam autora.
  ...['003', '005', '006', '009', '015', '029', '035'].map((n) => `culture_${n}`),
  // 30 Kasım: hirurg, bolničar: Vidim hirurga, Zovem bolničara. specijalista -a ile eril, akuzatifi kuraldan (specijalistu).
  ...['017', '034'].map((n) => `health2_${n}`),
  // 30 Kasım: vodič, recepcioner, planinar: Pitam vodiča, Zovem recepcionera. turista -a ile eril, akuzatifi kuraldan (turistu).
  ...['002', '003', '021'].map((n) => `travel2_${n}`),
  // 3 Aralık: ljubimac (evcil hayvan) canlı: Imam ljubimca. pripravnik canlı: Firma traži pripravnika.
  'chores_013',
  'jobsearch_005',
  // notar, državljanin, carinik: Idem kod notara, Pitam carinika.
  ...['005', '012', '014'].map((n) => `officialdom_${n}`),
  // gradonačelnik: Pitam gradonačelnika. biciklista -a ile eril, akuzatifi kuraldan (biciklistu).
  'city2_014',
  // 3 Aralık (hobbies): protivnik, pobednik, kolekcionar, golub, član: Pobedio sam protivnika, Vidim goluba.
  ...['005', '007', '020', '022', '026'].map((n) => `hobbies_${n}`),
  // 3 Aralık (family2): nećak, tast, šurak, dever, polubrat, očuh, dečak, blizanac, starac: Vidim nećaka, Zovem tasta.
  // pradeda -a ile eril (deda gibi), akuzatifi kuraldan (pradedu).
  ...['004', '008', '010', '012', '014', '016', '020', '022', '023'].map((n) => `family2_${n}`),
  // 3 Aralık (home2): električar, vodoinstalater, moler, stolar, keramičar: Zovemo električara.
  ...['009', '010', '016', '017', '018'].map((n) => `home2_${n}`),
]);

/**
 * Akuzatif kuralının çözemediği biçimler. Otac ve vegetarijanac'ta "kayan a" var (ot-a-c →
 * oc-a); roditelji çoğul (eril çoğul akuzatifi -e).
 */
const ACCUSATIVE_OVERRIDES: Record<string, string> = {
  family_003: 'oca',
  family_004: 'roditelje',
  restaurant_011: 'vegetarijanca', // kayan a: vegetarijan-a-c → vegetarijanc-a
  jobs_004: 'prodavca', // kayan a
  chores_013: 'ljubimca', // canlı + kayan a: ljubim-a-c → ljubimc-a (3 Aralık)
  family2_022: 'blizanca', // canlı + kayan a (3 Aralık)
  family2_023: 'starca', // canlı + kayan a (3 Aralık)
  jobs_011: 'glumca', // kayan a
  jobs_014: 'policajca', // kayan a
  animals_023: 'tigra', // kayan a + canlı: tigar → tigra
  jobs_026: 'vatrogasca', // kayan a (26 Kasım, D1: kural *vatrogasaca veriyordu)
  animals_001: 'psa', // kayan a: pas → psa
  countries_020: 'stranca', // kayan a
  schoolwork_047: 'pisca', // kayan a
  schoolwork_049: 'kupca', // kayan a
  // 23 Kasım: ev, ev işleri, hayat
  furniture_001: 'dnevnu sobu', // sıfat da çekilir
  furniture_002: 'spavaću sobu', // sıfat da çekilir
  furniture_046: 'stanodavca', // kayan a
  work_002: 'poslodavca', // kayan a (stanodavac gibi, 27 Kasım)
  life_019: 'Novu godinu', // sıfat da çekilir
  life_028: 'momka', // kayan a
  // 25 Kasım: resmî işler
  errands_005: 'ličnu kartu', // sıfat da çekilir
  // 28 Kasım: media. -lac → -oca (l → o, kayan a): gledalac → gledaoca; kural *gledalaca veriyordu.
  media_010: 'gledaoca',
  media_011: 'slušaoca',
  media_012: 'čitaoca',
  internet_009: 'pratioca', // 29 Kasım: -lac → -oca (gledalac gibi)
  // 28 Kasım: relationships. Kayan a: svekar → svekra; canlı -ac isimleri: samac → samca, udovac → udovca (poslodavac gibi).
  relationships_016: 'svekra',
  relationships_021: 'samca',
  relationships_023: 'udovca',
  // 29 Kasım: celebrations. anđeo: sondaki -o aslında -l (posao gibi) + canlı: anđela.
  celebrations_023: 'anđela',
};

/**
 * Lokativ kuralının çözemediği biçimler: -ak'taki kayan a (petak → petku; oblak →
 * oblaku olduğu için kuralla ayrılamaz), -et genişlemesi (dete → detetu), -l'li
 * gövde (sto → stolu, posao → poslu), ses değişimine girmeyen iki dişil (baka,
 * ćerka) ve tekili olan çoğullar (cipele, roditelji).
 */
const LOCATIVE_OVERRIDES: Record<string, string> = {
  food_008: 'jagnjetu',
  food_014: 'pirinču', // kayan a
  food_016: 'jajetu',
  food_028: 'palačinki', // ses değişimine girmez (*palačinci)
  food_021: 'soli',
  objects_006: 'stolu',
  objects_030: 'naočarima',
  numbers_027: 'podnevu',
  numbers_029: 'vremenu',
  numbers_030: 'trenutku',
  family_003: 'ocu',
  family_004: 'roditeljima',
  family_008: 'ćerki',
  family_011: 'detetu',
  family_012: 'baki',
  body_014: 'cipelama',
  calendar_001: 'ponedeljku',
  calendar_002: 'utorku',
  calendar_004: 'četvrtku',
  calendar_005: 'petku',
  calendar_015: 'vetru',
  places_004: 'poslu',
  restaurant_008: 'glavnom jelu', // sıfat da çekilir
  produce_021: 'grašku',
  home_010: 'ćebetu',
  animals_001: 'psu', // kayan a
  animals_002: 'mački', // ses değişimi yok (*mačci)
  animals_008: 'kokoški', // ses değişimi yok
  animals_009: 'patki', // ses değişimi yok
  nature_001: 'drvetu',
  nature_011: 'pesku', // kayan a
  countries_002: 'Turskoj', // sıfat gibi çekilen ülke adları: -oj
  countries_003: 'Engleskoj',
  countries_004: 'Nemačkoj',
  countries_005: 'Francuskoj',
  countries_007: 'Grčkoj',
  countries_010: 'Hrvatskoj',
  freetime_017: 'hobiju',
  city_002: 'taksiju',
  city_010: 'centru', // kayan a
  schoolwork_007: 'zadatku', // kayan a
  schoolwork_031: 'sastanku', // kayan a
  schoolwork_036: 'projektu', // kayan a (-at)
  wellbeing_004: 'kašlju', // kayan a
  wellbeing_021: 'ramenu', // -en genişlemesi (vreme gibi)
  wellbeing_040: 'snu', // kayan a
  kitchen_014: 'sirćetu', // -et genişlemesi
  kitchen_017: 'maslacu', // a düşmez: -ac kuralının istisnası
  kitchen_038: 'doručku', // kayan a
  kitchen_039: 'ručku', // kayan a
  clothing_019: 'dugmetu', // -et genişlemesi
  technology_029: 'četki', // -tk-: ses değişimi yok (*četci)
  journeys_017: 'polasku', // kayan a
  journeys_018: 'dolasku', // kayan a
  // 23 Kasım: ev, ev işleri, hayat
  furniture_001: 'dnevnoj sobi', // sıfat da çekilir
  furniture_002: 'spavaćoj sobi',
  furniture_038: 'igrački', // -čk-: ses değişimi yok (mački gibi)
  furniture_039: 'lutki', // -tk-: ses değişimi yok (četki gibi)
  furniture_042: 'uglu', // -ao → -l- (posao gibi)
  household_012: 'prašku', // kayan a
  household_015: 'đubretu', // -et genişlemesi
  household_024: 'uglju', // kayan a
  life_005: 'nastavku', // kayan a
  life_019: 'Novoj godini', // sıfat da çekilir
  life_028: 'momku', // kayan a
  life_030: 'tetki', // -tk-: ses değişimi yok
  life_049: 'početku', // kayan a
  errands_005: 'ličnoj karti', // sıfat da çekilir
  feelings_007: 'poljupcu', // kayan a + b → p (poljubac)
  directions_009: 'kilometru', // kayan a: kilometar → kilometra
  animals_023: 'tigru', // kayan a: tigar → tigra
  household_056: 'lepku', // kayan a: lepak → lepka
  directions_010: 'metru', // kayan a: metar → metra
  routine_008: 'češlju', // kayan a: češalj → češlja
  work_001: 'kolegi', // kişi adında ses değişimi yok (*kolezi); datif de bu
  education_002: 'semestru', // kayan a: semestar → semestra (28 Kasım)
  education_007: 'amfiteatru', // kayan a: amfiteatar → amfiteatra
  education_024: 'izostanku', // kayan a: izostanak → izostanka
  media_006: 'članku', // kayan a: članak → članka (28 Kasım)
  media_010: 'gledaocu', // -lac → -oca
  media_011: 'slušaocu', // -lac → -oca
  media_012: 'čitaocu', // -lac → -oca
  media_013: 'radiju', // gövdeye -j-: radio → radija
  media_020: 'snimku', // kayan a: snimak → snimka
  relationships_016: 'svekru', // kayan a: svekar → svekra (28 Kasım)
  relationships_025: 'izlasku', // kayan a: izlazak → izlaska
  sport_024: 'poluvremenu', // -men- genişlemesi: poluvreme → poluvremena (vreme gibi; 28 Kasım)
  environment_025: 'semenu', // -men- genişlemesi: seme → semena (vreme gibi; 28 Kasım)
  celebrations_001: 'čestitki', // -tk-: ses değişimi yok (tetka → tetki gibi; 29 Kasım)
  celebrations_023: 'anđelu', // -o → -l- (posao → poslu gibi)
  celebrations_026: 'orkestru', // kayan a: orkestar → orkestra
  abstract_004: 'utisku', // kayan a: utisak → utiska (29 Kasım)
  abstract_008: 'pojmu', // kayan a: pojam → pojma
  abstract_018: 'napretku', // kayan a + d → t: napredak → napretka
  cooking_001: 'sastojku', // kayan a: sastojak → sastojka (29 Kasım)
  cooking_003: 'cediljki', // -ljk-: ses değişimi yok (*cediljci olmaz; čestitka → čestitki gibi)
  cooking_011: 'kriški', // -šk-: ses değişimi yok (*krišci olmaz; mačka → mački gibi)
  cooking_014: 'bosiljku', // kayan a: bosiljak → bosiljka
  shopping2_013: 'litru', // kayan a: litar → litra (29 Kasım)
  shopping2_014: 'trošku', // kayan a: trošak → troška
  internet_009: 'pratiocu', // -lac → -oca (gledalac gibi, 29 Kasım)
  internet_021: 'podatku', // kayan a: podatak → podatka
  culture_023: 'bubnju', // kayan a: bubanj → bubnja (30 Kasım)
  culture_026: 'talentu', // kayan a: talenat → talenta
  health2_002: 'pritisku', // kayan a: pritisak → pritiska (30 Kasım)
  health2_007: 'ožiljku', // kayan a: ožiljak → ožiljka
  travel2_026: 'boravku', // kayan a: boravak → boravka (30 Kasım)
  travel2_027: 'turizmu', // kayan a: turizam → turizma
  officialdom_011: 'katastru', // kayan a: katastar → katastra (3 Aralık)
  city2_021: 'tornju', // kayan a: toranj → tornja (3 Aralık)
  nature2_012: 'šljunku', // kayan a: šljunak → šljunka (3 Aralık)
  home2_003: 'valjku', // kayan a: valjak → valjka (3 Aralık)
  food3_003: 'podvarku', // kayan a: podvarak → podvarka (3 Aralık)
  nature2_001: 'visoravni', // dişil ünsüz + kayan a: visoravan → visoravni (*visoravani)
  body2_010: 'potiljku', // kayan a: potiljak → potiljka (2 Aralık)
  body2_012: 'laktu', // kayan a: lakat → lakta
  body2_016: 'noktu', // kayan a: nokat → nokta
  body2_019: 'pupku', // kayan a: pupak → pupka
  body2_025: 'mozgu', // kayan a + k → g: mozak → mozga
};

/**
 * Genitiv kuralının çözemediği biçimler. Çoğu lokativdekiyle aynı gövde
 * sorunudur (kayan a, -et/-en genişlemesi, -l'li gövde), ama ayrı yazılır:
 * doğruluk tablosu bir hâlden ötekine türetilmez. Baka/ćerka burada YOK —
 * genitifte ses değişimi olmadığı için kural doğru (bake, ćerke).
 */
const GENITIVE_OVERRIDES: Record<string, string> = {
  food_008: 'jagnjeta',
  food_014: 'pirinča', // kayan a
  food_016: 'jajeta',
  food_021: 'soli',
  objects_006: 'stola',
  numbers_027: 'podneva',
  numbers_029: 'vremena',
  numbers_030: 'trenutka', // kayan a
  family_003: 'oca', // kayan a
  family_004: 'roditelja', // eril çoğul genitif
  family_011: 'deteta',
  body_014: 'cipela', // dişil çoğul genitif
  calendar_001: 'ponedeljka',
  calendar_002: 'utorka',
  calendar_004: 'četvrtka',
  calendar_005: 'petka',
  calendar_015: 'vetra', // kayan a
  places_004: 'posla',
  restaurant_008: 'glavnog jela', // sıfat da çekilir
  produce_021: 'graška', // kayan a
  home_010: 'ćebeta',
  animals_001: 'psa', // kayan a
  nature_001: 'drveta',
  nature_011: 'peska', // kayan a
  freetime_017: 'hobija',
  city_002: 'taksija',
  city_010: 'centra', // kayan a
  schoolwork_007: 'zadatka', // kayan a
  schoolwork_031: 'sastanka', // kayan a
  schoolwork_036: 'projekta', // kayan a (-at)
  wellbeing_004: 'kašlja', // kayan a
  wellbeing_021: 'ramena', // -en genişlemesi
  wellbeing_040: 'sna', // kayan a
  kitchen_014: 'sirćeta', // -et genişlemesi
  kitchen_017: 'maslaca', // a düşmez: -ac kuralının istisnası
  kitchen_038: 'doručka', // kayan a
  kitchen_039: 'ručka', // kayan a
  clothing_019: 'dugmeta', // -et genişlemesi
  journeys_017: 'polaska', // kayan a
  journeys_018: 'dolaska', // kayan a
  // 23 Kasım: ev, ev işleri, hayat
  furniture_001: 'dnevne sobe', // sıfat da çekilir
  furniture_002: 'spavaće sobe',
  furniture_042: 'ugla', // -ao → -l-
  household_012: 'praška', // kayan a
  household_015: 'đubreta', // -et genişlemesi
  household_024: 'uglja', // kayan a
  life_005: 'nastavka', // kayan a
  life_019: 'Nove godine', // sıfat da çekilir
  life_028: 'momka', // kayan a
  life_049: 'početka', // kayan a
  errands_005: 'lične karte', // sıfat da çekilir
  feelings_007: 'poljupca', // kayan a + b → p
  directions_009: 'kilometra', // kayan a: kilometar → kilometra
  animals_023: 'tigra', // kayan a: tigar → tigra
  household_056: 'lepka', // kayan a: lepak → lepka
  directions_010: 'metra', // kayan a: metar → metra
  routine_008: 'češlja', // kayan a: češalj → češlja
  education_002: 'semestra', // kayan a (28 Kasım)
  education_007: 'amfiteatra', // kayan a
  education_024: 'izostanka', // kayan a
  media_006: 'članka', // kayan a (28 Kasım)
  media_010: 'gledaoca', // -lac → -oca
  media_011: 'slušaoca', // -lac → -oca
  media_012: 'čitaoca', // -lac → -oca
  media_013: 'radija', // gövdeye -j-
  media_020: 'snimka', // kayan a
  relationships_016: 'svekra', // kayan a (28 Kasım)
  relationships_025: 'izlaska', // kayan a
  sport_024: 'poluvremena', // -men- genişlemesi (28 Kasım)
  environment_025: 'semena', // -men- genişlemesi (28 Kasım)
  celebrations_023: 'anđela', // -o → -l- (29 Kasım)
  celebrations_026: 'orkestra', // kayan a
  abstract_004: 'utiska', // kayan a (29 Kasım)
  abstract_008: 'pojma', // kayan a: nemam pojma
  abstract_018: 'napretka', // kayan a + d → t (ses benzeşmesi)
  cooking_001: 'sastojka', // kayan a (29 Kasım)
  cooking_014: 'bosiljka', // kayan a
  shopping2_013: 'litra', // kayan a (29 Kasım): litar mleka, dva litra
  shopping2_014: 'troška', // kayan a
  internet_009: 'pratioca', // -lac → -oca (29 Kasım)
  internet_021: 'podatka', // kayan a: podatak → podatka
  culture_023: 'bubnja', // kayan a (30 Kasım): zvuk bubnja
  culture_026: 'talenta', // kayan a: nema talenta
  health2_002: 'pritiska', // kayan a (30 Kasım): merenje pritiska
  health2_007: 'ožiljka', // kayan a: bez ožiljka
  travel2_026: 'boravka', // kayan a (30 Kasım): tokom boravka
  travel2_027: 'turizma', // kayan a: razvoj turizma
  officialdom_011: 'katastra', // kayan a (3 Aralık): izvod iz katastra
  city2_021: 'tornja', // kayan a: sa tornja
  nature2_012: 'šljunka', // kayan a: od šljunka
  home2_003: 'valjka', // kayan a: bez valjka (3 Aralık)
  food3_003: 'podvarka', // kayan a: od podvarka (3 Aralık)
  nature2_001: 'visoravni', // dişil ünsüz + kayan a: sa visoravni
  body2_010: 'potiljka', // kayan a (2 Aralık): udarac u predelu potiljka
  body2_012: 'lakta', // kayan a: bol od lakta
  body2_016: 'nokta', // kayan a: bez nokta
  body2_019: 'pupka', // kayan a: ispod pupka
  body2_025: 'mozga', // kayan a + k → g: bez mozga
};

/**
 * İnstrumental kuralının çözemediği biçimler: kayan a (petak → petkom, otac →
 * ocem, pirinač → pirinčem), -et / -en genişlemesi (dete → detetom, vreme →
 * vremenom), -l'li gövde (sto → stolom, posao → poslom), so → solju ve tekili
 * olan / düzensiz çoğullar. Öteki hâllerden türetilmez, ayrı yazılır.
 */
const INSTRUMENTAL_OVERRIDES: Record<string, string> = {
  food_008: 'jagnjetom',
  food_014: 'pirinčem', // kayan a
  food_016: 'jajetom',
  food_021: 'solju',
  objects_006: 'stolom',
  objects_030: 'naočarima',
  numbers_027: 'podnevom',
  numbers_029: 'vremenom',
  numbers_030: 'trenutkom', // kayan a
  family_003: 'ocem', // kayan a
  family_004: 'roditeljima', // eril çoğul
  family_011: 'detetom',
  body_014: 'cipelama', // dişil çoğul
  calendar_001: 'ponedeljkom',
  calendar_002: 'utorkom',
  calendar_004: 'četvrtkom',
  calendar_005: 'petkom',
  calendar_015: 'vetrom', // kayan a
  places_004: 'poslom',
  restaurant_008: 'glavnim jelom', // sıfat da çekilir
  produce_021: 'graškom', // kayan a
  home_010: 'ćebetom',
  animals_001: 'psom', // kayan a
  nature_001: 'drvetom',
  nature_011: 'peskom', // kayan a
  freetime_017: 'hobijem',
  city_002: 'taksijem',
  city_010: 'centrom', // kayan a
  city_018: 'putem', // put → putem (*putom)
  schoolwork_007: 'zadatkom', // kayan a
  schoolwork_031: 'sastankom', // kayan a
  schoolwork_036: 'projektom', // kayan a (-at)
  wellbeing_004: 'kašljem', // kayan a
  wellbeing_021: 'ramenom', // -en genişlemesi
  wellbeing_040: 'snom', // kayan a
  kitchen_014: 'sirćetom', // -et genişlemesi
  kitchen_017: 'maslacem', // a düşmez: -ac kuralının istisnası
  kitchen_038: 'doručkom', // kayan a
  kitchen_039: 'ručkom', // kayan a
  clothing_019: 'dugmetom', // -et genişlemesi
  journeys_017: 'polaskom', // kayan a
  journeys_018: 'dolaskom', // kayan a
  journeys_019: 'autoputem', // put → putem gibi (*autoputom)
  // Tek ünsüzlü gövdeli -i dişillerde norm -ju (yumuşama ile); -i de geçer ama
  // ders kitaplarının verdiği biçim bu. -st gövdeliler (radost, bolest) -i'de kalır.
  schoolwork_012: 'rečju',
  wellbeing_030: 'ljubavlju',
  // 23 Kasım: ev, ev işleri, hayat
  furniture_001: 'dnevnom sobom', // sıfat da çekilir
  furniture_002: 'spavaćom sobom',
  furniture_042: 'uglom', // -ao → -l-
  household_012: 'praškom', // kayan a
  household_015: 'đubretom', // -et genişlemesi
  household_024: 'ugljem', // kayan a
  life_005: 'nastavkom', // kayan a
  life_019: 'Novom godinom', // sıfat da çekilir
  life_028: 'momkom', // kayan a
  life_049: 'početkom', // kayan a
  errands_005: 'ličnom kartom', // sıfat da çekilir
  feelings_007: 'poljupcem', // kayan a + b → p
  directions_009: 'kilometrom', // kayan a: kilometar → kilometra
  animals_023: 'tigrom', // kayan a: tigar → tigra
  household_056: 'lepkom', // kayan a: lepak → lepka
  directions_010: 'metrom', // kayan a: metar → metra
  routine_008: 'češljem', // kayan a + yumuşak gövde: češlj-em
  education_002: 'semestrom', // kayan a (28 Kasım)
  education_007: 'amfiteatrom', // kayan a
  education_024: 'izostankom', // kayan a
  media_001: 'vešću', // tek heceli dişil: -ju, st + j → šć (so → solju gibi; 28 Kasım)
  media_006: 'člankom', // kayan a
  media_010: 'gledaocem', // -lac → -oca, yumuşak c'den sonra -em
  media_011: 'slušaocem', // -lac → -oca
  media_012: 'čitaocem', // -lac → -oca
  media_020: 'snimkom', // kayan a
  relationships_016: 'svekrom', // kayan a (28 Kasım)
  relationships_025: 'izlaskom', // kayan a
  sport_024: 'poluvremenom', // -men- genişlemesi (28 Kasım)
  environment_025: 'semenom', // -men- genişlemesi (28 Kasım)
  celebrations_023: 'anđelom', // -o → -l- (29 Kasım)
  celebrations_026: 'orkestrom', // kayan a
  abstract_004: 'utiskom', // kayan a (29 Kasım)
  abstract_008: 'pojmom', // kayan a
  abstract_018: 'napretkom', // kayan a + d → t
  cooking_001: 'sastojkom', // kayan a (29 Kasım)
  cooking_014: 'bosiljkom', // kayan a
  shopping2_013: 'litrom', // kayan a (29 Kasım)
  shopping2_014: 'troškom', // kayan a
  internet_009: 'pratiocem', // -lac → -oca, yumuşak c'den sonra -em (29 Kasım)
  internet_021: 'podatkom', // kayan a
  culture_023: 'bubnjem', // kayan a, nj'den sonra -em (30 Kasım)
  culture_026: 'talentom', // kayan a
  health2_002: 'pritiskom', // kayan a (30 Kasım)
  health2_007: 'ožiljkom', // kayan a
  health2_021: 'krvlju', // tek heceli dişil: -ju, v + j → vlj (ljubav → ljubavlju gibi)
  health2_025: 'košću', // tek heceli dişil: -ju, st + j → šć (vest → vešću gibi)
  travel2_026: 'boravkom', // kayan a (30 Kasım)
  travel2_027: 'turizmom', // kayan a
  officialdom_011: 'katastrom', // kayan a (3 Aralık)
  city2_021: 'tornjem', // kayan a, nj yumuşak: -em
  nature2_012: 'šljunkom', // kayan a
  home2_003: 'valjkom', // kayan a: farbam valjkom (3 Aralık)
  food3_003: 'podvarkom', // kayan a: ćurka sa podvarkom (3 Aralık)
  nature2_001: 'visoravni', // dişil ünsüz + kayan a (çok heceli dişil: -i)
  body2_010: 'potiljkom', // kayan a (2 Aralık)
  body2_012: 'laktom', // kayan a
  body2_016: 'noktom', // kayan a
  body2_019: 'pupkom', // kayan a
  body2_025: 'mozgom', // kayan a + k → g
  body2_027: 'grudima', // çoğul-only dişil: -ima (stvarima gibi)
  feelings2_015: 'savešću', // iki heceli -st dişil: -ju, st + j → šć (vest → vešću, kost → košću gibi; 3 Aralık)
  family2_025: 'smrću', // tek heceli dişil ünsüz: -ju, t + j → ć (3 Aralık)
};

/** D1 (26 Kasım): errands ve feelings kategorilerine sonradan eklenen isimler. */
const NOUN_IDS_D1 = new Set<string>(['errands_052', 'errands_054', 'errands_056', 'errands_057', 'errands_058', 'errands_059', 'errands_060', 'errands_063', 'errands_064', 'feelings_058', 'feelings_059', 'feelings_060', 'feelings_062', 'feelings_063']);

function isNoun(wordId: string, category: string): boolean {
  return (
    (NOUN_CATEGORIES as readonly string[]).includes(category) ||
    NOUN_IDS_IN_NUMBERS.has(wordId) ||
    NOUN_IDS_IN_ADJECTIVES.has(wordId) ||
    NOUN_IDS_IN_SITUATIONS.has(wordId) ||
    NOUN_IDS_IN_WEATHER.has(wordId) ||
    NOUN_IDS_IN_ERRANDS.has(wordId) ||
    NOUN_IDS_IN_FEELINGS.has(wordId) ||
    NOUN_IDS_IN_DIRECTIONS.has(wordId) ||
    NOUN_IDS_IN_ROUTINE.has(wordId) ||
    NOUN_IDS_IN_WORK.has(wordId) ||
    NOUN_IDS_IN_EDUCATION.has(wordId) ||
    NOUN_IDS_IN_MEDIA.has(wordId) ||
    NOUN_IDS_IN_RELATIONSHIPS.has(wordId) ||
    NOUN_IDS_IN_SPORT.has(wordId) ||
    NOUN_IDS_IN_ENVIRONMENT.has(wordId) ||
    NOUN_IDS_IN_CELEBRATIONS.has(wordId) ||
    NOUN_IDS_IN_ABSTRACT.has(wordId) ||
    NOUN_IDS_IN_COOKING.has(wordId) ||
    NOUN_IDS_IN_SHOPPING2.has(wordId) ||
    NOUN_IDS_IN_INTERNET.has(wordId) ||
    NOUN_IDS_IN_CULTURE.has(wordId) ||
    NOUN_IDS_IN_HEALTH2.has(wordId) ||
    NOUN_IDS_IN_TRAVEL2.has(wordId) ||
    NOUN_IDS_IN_BODY2.has(wordId) ||
    NOUN_IDS_IN_FEELINGS2.has(wordId) ||
    NOUN_IDS_IN_CHORES.has(wordId) ||
    NOUN_IDS_IN_JOBSEARCH.has(wordId) ||
    NOUN_IDS_IN_OFFICIALDOM.has(wordId) ||
    NOUN_IDS_IN_CITY2.has(wordId) ||
    NOUN_IDS_IN_NATURE2.has(wordId) ||
    NOUN_IDS_IN_HOBBIES.has(wordId) ||
    NOUN_IDS_IN_FAMILY2.has(wordId) ||
    NOUN_IDS_IN_HOME2.has(wordId) ||
    NOUN_IDS_IN_FOOD3.has(wordId) ||
    NOUN_IDS_D1.has(wordId)
  );
}

/** Akuzatif, lokativ, genitiv ve instrumental için gereken ek bilgi; yalnızca dolu alanlar eklenir. */
function declension(wordId: string): Pick<NounGender, 'animate' | 'accusative' | 'locative' | 'genitive' | 'instrumental'> {
  return {
    ...(ANIMATE_IDS.has(wordId) ? { animate: true } : {}),
    ...(ACCUSATIVE_OVERRIDES[wordId] ? { accusative: ACCUSATIVE_OVERRIDES[wordId] } : {}),
    ...(LOCATIVE_OVERRIDES[wordId] ? { locative: LOCATIVE_OVERRIDES[wordId] } : {}),
    ...(GENITIVE_OVERRIDES[wordId] ? { genitive: GENITIVE_OVERRIDES[wordId] } : {}),
    ...(INSTRUMENTAL_OVERRIDES[wordId] ? { instrumental: INSTRUMENTAL_OVERRIDES[wordId] } : {}),
  };
}

/**
 * Bir kelimenin cinsiyeti. İsim değilse (fiil, sayı, zarf, kalıp) undefined döner —
 * çağıran taraf rozeti/soruyu bu durumda hiç göstermez.
 */
export function getNounGender(wordId: string, serbian: string, category: string): NounGender | undefined {
  if (!isNoun(wordId, category)) {
    return undefined;
  }

  const exception = GENDER_EXCEPTIONS[wordId];
  if (exception) {
    return {
      wordId,
      gender: exception.gender,
      pluralOnly: exception.pluralOnly,
      noteTr: exception.noteTr,
      noteEn: exception.noteEn,
      source: 'exception',
      ...declension(wordId),
    };
  }

  return { wordId, gender: predictGenderFromEnding(serbian), source: 'rule', ...declension(wordId) };
}

/** Kuralın yanıldığı kelimelerin id listesi — öğretim ekranındaki "tuzaklar" bölümü için. */
export const GENDER_EXCEPTION_IDS = Object.keys(GENDER_EXCEPTIONS);

export function getGenderException(wordId: string): GenderException | undefined {
  return GENDER_EXCEPTIONS[wordId];
}

/** Tekili olan ama çoğul biçimde duran kelimeler (cipele, roditelji). */
const PLURAL_FORM_IDS = new Set(['body_014', 'family_004']);

/** Çoğul isim mi: sıfat uyumu tekil kuralı onlara uygulanmaz ("nove cipele", -e). */
export function isPluralNoun(wordId: string): boolean {
  return GENDER_EXCEPTIONS[wordId]?.pluralOnly === true || PLURAL_FORM_IDS.has(wordId);
}
