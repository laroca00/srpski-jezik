/**
 * 22-27. ünitelerin (schoolwork, wellbeing, kitchen, clothing, technology,
 * journeys) isimlerinin hâl sorularındaki rolü. Biçimler zaten hâl
 * kurallarından gelir ve altı doğruluk tablosunda sınanır; burada yalnızca
 * "hangi isim hangi kalıba anlamlı cümle kurar" bilgisi var. Kategoriden
 * çıkarılamaz (aynı kategoride "Kupujem tiganj" doğal, "Kupujem ukus" saçma),
 * o yüzden kelime kelime seçildi.
 *
 * Yerler (u/na ve "Ja sam u ___") `locativeData.ts`'teki SITUATION_PLACE_IDS
 * ve NA_PLACE_IDS'te, yön (prema) `dativeData.ts`'te, ulaşım
 * `instrumentalData.ts`'te: her bilgi tek bir yerde.
 */

const ids = (prefix: string, numbers: string[]) => numbers.map((n) => `${prefix}_${n}`);

/**
 * Kişiler: akuzatif ("Vidim ___"), genitiv ("Idem kod ___"), instrumental
 * ("Pričam sa ___") ve datif ("Pomažem ___") kişi kalıbıyla sorulur.
 * `person` etiketi tek başına yetmez: sıfatlarda (Pametan) ve milliyetlerde de var.
 */
export const NEW_PERSON_IDS = new Set([
  ...ids('schoolwork', ['001', '002', '029', '030', '040', '041', '042', '043', '044', '045', '046', '047', '048', '049', '050']),
  'wellbeing_011', // Pacijent
  'clothing_041', // Prodavačica
  // 37-39. üniteler (23 Kasım): kiracı, ev sahibi, usta, misafir, akrabalar, eşler.
  ...ids('furniture', ['045', '046']),
  ...ids('household', ['043', '045', '046', '047']),
  ...ids('life', ['026', '027', '028', '029', '030', '031', '032', '033', '034', '035', '036']),
  // 44. ünite (25 Kasım): memur, memure, kurye, başvuru sahibi.
  ...ids('errands', ['013', '014', '022', '028']),
  // 46. ünite (26 Kasım): yolcu, yaya, kontrolör.
  ...ids('directions', ['004', '005', '006']),
  // 48. ünite (27 Kasım): kolega, poslodavac, kandidat, menadžer, vlasnik.
  ...ids('work', ['001', '002', '003', '004', '005']),
  // 49. ünite (28 Kasım): brucoš.
  'education_023',
  // 50. ünite (28 Kasım): sunucu, izleyici, dinleyici, okur, editör.
  ...ids('media', ['009', '010', '011', '012', '027']),
  // 51. ünite (28 Kasım): tanıdık, tanık, sağdıç, kayınvalide, kayınpeder, partner. mladoženja (-a ile eril) ve dul / bekâr (durum adı) dışarıda.
  ...ids('relationships', ['002', '012', '013', '015', '016', '026']),
  // 52. ünite (28 Kasım): oyuncu, antrenör, şampiyon, kaptan. sudija / sportista (-a ile eril) ve navijač ("Imam navijača" tuhaf) dışarıda.
  ...ids('sport', ['005', '006', '015', '025']),
  // 54. ünite (29 Kasım): papaz, gelin, müzisyen. anđeo dışarıda ("Idem kod anđela" tuhaf).
  ...ids('celebrations', ['022', '024', '025']),
  // 60. ünite (29 Kasım): kasiyer (Pitam kasira, Pričam sa kasirom; prodavačica gibi). potrošač dışarıda (rol adı, "Vidim potrošača" tuhaf).
  'shopping2_016',
  // 62. ünite (30 Kasım): şarkıcı, ressam, yönetmen, fotoğrafçı (Idem kod fotografa, Pričam sa rediteljem). umetnik, pesnik, autor dışarıda (genel rol adı: "Idem kod autora" tuhaf).
  ...ids('culture', ['005', '006', '009', '035']),
  // 63. ünite (30 Kasım): cerrah, uzman doktor, hasta bakıcı (Idem kod specijaliste, Pričam sa hirurgom, Pitam bolničara).
  ...ids('health2', ['017', '018', '034']),
  // 64. ünite (30 Kasım): rehber, resepsiyon görevlisi (Pitam vodiča, Pričam sa recepcionerom). turista ve planinar dışarıda (genel: "Idem kod turiste" tuhaf).
  ...ids('travel2', ['002', '003']),
]);

/**
 * Eşyalar ve yiyecekler: akuzatif ("Imam / Vidim / Tražim / Kupujem ___"),
 * genitiv yokluk ("Nema ___", yalnızca konu testinde) ve lokativ konu
 * ("Pričamo o ___", yalnızca konu testinde). Dışarıda kalanlar: genel isimler
 * (hrana, piće, jelo), öğünler, ukus, yerinden oynamayan ev parçaları (rerna,
 * sudopera, česma), malzemeler (pamuk, vuna, svila) ve giysi parçaları (džep, rukav, dugme).
 */
export const NEW_THING_IDS = new Set([
  ...ids('schoolwork', ['014', '016', '018', '019', '020']),
  ...ids('wellbeing', ['007', '008', '009', '010', '014', '046']),
  ...ids('kitchen', ['001', '002', '003', '004', '005', '006', '007', '008', '009']),
  ...ids('kitchen', ['013', '014', '015', '016', '017', '018', '019', '020', '021', '022', '023', '024', '025']),
  ...ids('kitchen', ['026', '027', '028', '029', '030', '031', '032', '033', '034', '035', '036', '037']),
  ...ids('kitchen', ['043', '044', '045', '046', '047']),
  ...ids('clothing', ['001', '002', '003', '004', '005', '006', '007', '008', '009', '010', '011', '012', '013', '014', '015', '016']),
  ...ids('clothing', ['017', '024', '025', '026', '027', '028', '042', '043']),
  ...ids('technology', ['001', '002', '003', '004', '005', '006', '007', '016', '017', '018', '019']),
  ...ids('technology', ['024', '026', '027', '028', '029', '038', '042', '043', '045', '046', '047', '048']),
  ...ids('journeys', ['011', '012', '013']),
  // 37-38. üniteler (23 Kasım): taşınabilir eşya ve aletler. Dışarıda: yapı parçaları (pod, plafon,
  // kamin, prekidač), çoğul-only'ler (stepenice, makaze, merdevine, drva), maddeler (plin, prašina,
  // ugalj, đubre) ve eylem isimleri (pranje, peglanje).
  ...ids('furniture', ['006', '007', '008', '009', '011', '013', '015', '026', '027', '028', '029', '030']),
  ...ids('furniture', ['032', '033', '034', '035', '036', '037', '038', '039', '040']),
  ...ids('household', ['002', '003', '004', '009', '010', '011', '012', '017', '018', '020', '025', '026']),
  ...ids('household', ['027', '028', '029', '030', '032', '033', '034']),
  // 44. ünite: yalnızca satın alınabilenler (koverta, uplatnica). Öteki belgeler konu:
  // "Kupujem dokument / potvrdu" saçma olurdu.
  ...ids('errands', ['006', '008']),
  // 47. ünite (26 Kasım): taşınabilir banyo ve masa eşyaları (budilnik, kalendar, češalj, brijač, šampon, krema, parfem, dezodorans).
  ...ids('routine', ['002', '006', '008', '009', '010', '011', '012', '013']),
  // 48. ünite (27 Kasım): yalnızca fascikla; rapor, sözleşme gibi belgeler konu ("Kupujem izveštaj" olmaz).
  'work_018',
  // 49. ünite (28 Kasım): taşınabilir okul eşyası (udžbenik, kreda, pernica); indeks ve lektira dışarıda ("Kupujem indeks" olmaz).
  ...ids('education', ['010', '012', '018']),
  // 50. ünite (28 Kasım): dergi ve anten ("Kupujem časopis"); novine çoğul-only olduğu için dışarıda, haber ve yayınlar konu.
  ...ids('media', ['005', '021']),
  // 52. ünite (28 Kasım): forma ve raket ("Kupujem dres / reket"); madalya satın alınmaz, dışarıda.
  ...ids('sport', ['026', '027']),
  // 53. ünite (28 Kasım): karton ve tohum ("Tražim karton", "Kupujem seme"); plastik, ambalaj gibi malzemeler dışarıda.
  ...ids('environment', ['011', '025']),
  // 54. ünite (29 Kasım): tebrik kartı, davetiye, kostüm, et, sarma, ikona, trompet, akordeon ("Kupujem kostim / harmoniku").
  // česnica ve badnjak evde yapılır / getirilir, satın alınmaz; gozba, trpeza gibi olaylar dışarıda.
  ...ids('celebrations', ['001', '002', '007', '010', '011', '021', '027', '028']),
  // 59. ünite (29 Kasım): satın alınan mutfak aletleri, baharat, sos ve hazır yiyecek ("Kupujem varjaču / cimet / senf", "Nemam kvasca").
  // Dışarıda: sastojak (soyut), testo ve kora (evde açılır, çoğunlukla çoğul "kore"), kriška ve prstohvat (ölçü), vanila (satılan biçimi vanilin šećer).
  ...ids('cooking', ['002', '003', '005', '006', '007', '008', '009', '013', '014', '015', '016', '017', '019', '020', '021', '022']),
  // 61. ünite (29 Kasım): cihaz ve video oyunu ("Kupujem uređaj / igricu"). Dışarıda: dopuna ("Sestra vidi dopunu" tuhaf), taster, slušalica yok; hesap, bağlantı, veri gibi soyut şeyler satın alınmaz.
  ...ids('internet', ['014', '016']),
  // 62. ünite (30 Kasım): roman, çizgi roman, piyano, keman, davul ("Kupujem roman / violinu", "Nemam bubnja"). Dışarıda: skulptura, portret (satın alınır ama "Tražim portret" tuhaf), instrument (çok genel).
  ...ids('culture', ['016', '034', '021', '022', '023']),
  // 63. ünite (30 Kasım): yalnız antibiyotik ("Kupujem antibiotik", "Nemam antibiotika"). Vakcina, injekcija, doza satın alınan eşya gibi sorulmaz; organlar ve yaralar eşya değil.
  ...ids('health2', ['012']),
  // 64. ünite (30 Kasım): pusula, güneş şemsiyesi, şezlong ("Kupujem kompas", "Nemam suncobrana"). Dışarıda: aranžman, vagon, trajekt (satın alınan eşya değil), yerler.
  ...ids('travel2', ['025', '022', '023']),
]);

/**
 * Yalnızca konu olarak anlamlı soyut isimler: lokativ "Pričamo o / Mislim o /
 * Govorimo o ___" (konu testinde). Okul dersleri, iş, para, yolculuk.
 */
export const NEW_TOPIC_IDS = new Set([
  ...ids('schoolwork', ['007', '009', '010', '023', '024', '025', '026', '027', '032', '033', '036', '039']),
  ...ids('wellbeing', ['017', '039', '045']),
  ...ids('clothing', ['038', '045']),
  ...ids('technology', ['008', '013']),
  ...ids('journeys', ['001', '003', '007', '016', '043', '044']),
  // 37-39. üniteler (23 Kasım): kira, taşınma, bayram, düğün, gelenek, karar, gelecek.
  ...ids('furniture', ['047', '048']),
  'household_048', // Obaveza
  ...ids('life', ['001', '002', '006', '009', '010', '011', '013', '014', '016', '020', '022', '023', '024', '037', '039', '040', '043', '048']),
  // 44. ünite: formular, pismo, dokument, kredit, potvrda, kopija, kazna, porez, zakon, osiguranje, pošiljka.
  ...ids('errands', ['003', '007', '010', '015', '020', '021', '023', '027', '030', '031', '033']),
  // 45. ünite (26 Kasım): duygu, dilek, şaka, fıkra, parti, sürpriz, cesaret, sabır.
  ...ids('feelings', ['002', '004', '014', '015', '016', '017', '018', '020']),
  // 46. ünite (26 Kasım): ulaşım, yolculuk, varış yeri.
  ...ids('directions', ['017', '018', '021']),
  // 47. ünite (26 Kasım): program, alışkanlık.
  ...ids('routine', ['003', '004']),
  // 48. ünite (27 Kasım): mülakat, rapor, ilan, sonuç, kariyer, zam, staj, eğitim, sunum, terfi.
  ...ids('work', ['007', '008', '009', '010', '013', '014', '015', '016', '017', '020']),
  // 49. ünite (28 Kasım): ders, burs, kompozisyon, edebiyat, öğrenim, yarışma, ödül, bitirme sınavı, deney, gezi.
  ...ids('education', ['001', '004', '009', '015', '017', '019', '020', '022', '026', '027']),
  // 50. ünite (28 Kasım): haber, yayın, makale, dizi, eleştiri, söylenti, anket, belgesel, skandal, bilgi yarışması.
  ...ids('media', ['001', '002', '006', '008', '014', '024', '025', '026', '028', '029']),
  // 51. ünite (28 Kasım): boşanma, kavga, arkadaşlık, anlaşma, çatışma, yanlış anlaşılma, ihanet, ziyaret, nişan, yıldönümü.
  ...ids('relationships', ['001', '003', '004', '009', '010', '011', '018', '020', '027', '028']),
  // 52. ünite (28 Kasım): antrenman, galibiyet, yenilgi, gol, maraton, şampiyona, sezon, rekor.
  ...ids('sport', ['001', '002', '003', '004', '019', '020', '021', '023']),
  // 53. ünite (28 Kasım): kirlilik, smog, ekoloji, geri dönüşüm, enerji, petrol, kuraklık, sel, deprem, yangın, yanardağ.
  ...ids('environment', ['001', '002', '006', '008', '012', '013', '016', '017', '018', '019', '020']),
  // 54. ünite (29 Kasım): havai fişek, yılbaşı gecesi, karnaval, isim günü, Bayram, Ramazan, oruç.
  ...ids('celebrations', ['003', '004', '005', '015', '016', '017', '018']),
  // 57. ünite (29 Kasım): fikir, teori, fark, durum, kader, ilerleme, sorumluluk, özgürlük, adalet, etki, sistem, risk, tehlike ("Pričamo o slobodi / o riziku").
  // mišljenje, stav, utisak, sumnja, pažnja gibi "o ___" ile tuhaf duranlar ve -ost dışındaki tek başına konu olmayanlar dışarıda.
  ...ids('abstract', ['001', '009', '010', '013', '014', '018', '020', '021', '022', '026', '027', '029', '030']),
  // 60. ünite (29 Kasım): şikâyet, kampanya, değişim, ödeme, satış ("Pričamo o reklamaciji / o akciji / o plaćanju").
  // Eşya yok: kupon, uputstvo, etiketa "Kupujem ___" kalıbında tuhaf; roba, proizvod çok genel; ölçüler (komad, kilogram, gram, litar) hiçbir kalıpta.
  ...ids('shopping2', ['001', '003', '015', '017', '019']),
  // 61. ünite (29 Kasım): virüs, içerik ("Pričamo o virusu / o sadržaju"). Ötekiler (nalog, link, lajk, podatak…) "o ___" ile tuhaf; kişi ve yer yok (korisnik, pratilac rol adı).
  ...ids('internet', ['013', '024']),
  // 62. ünite (30 Kasım): sergi, oyun, sanat, şiir, mimari, prömiyer ("Pričamo o izložbi / o umetnosti / o premijeri").
  ...ids('culture', ['001', '002', '004', '032', '036', '025']),
  // 63. ünite (30 Kasım): aşı, tahlil sonucu, ameliyat, teşhis, tedavi ("Pričamo o vakcini / o nalazu / o operaciji"). Belirtiler ve organlar "o ___" ile tuhaf.
  ...ids('health2', ['003', '005', '013', '019', '020']),
  // 64. ünite (30 Kasım): paket tur, gemi turu, yaz tatili, kış tatili, turizm ("Pričamo o letovanju / o krstarenju / o turizmu").
  ...ids('travel2', ['006', '005', '013', '014', '027']),
]);

/**
 * Akuzatif kalıp bankası (25 Kasım): türe göre tam cümleler, tek `___`.
 * Yalnızca şimdiki zaman; `{p}` yerin edatıdır (u / na, lokativle aynı liste:
 * "Idem u školu" / "Idem na posao"). Yer kalıpları yönü sorar ("Idem u ___"),
 * lokativin "Ja sam u ___" kalıbıyla karışmasın diye hepsinde hareket fiili var.
 */
export const ACCUSATIVE_FRAMES_BY_KIND = {
  thing: [
    'Imam ___.',
    'Vidim ___.',
    'Tražim ___.',
    'Kupujem ___.',
    'Kupujem ___ u prodavnici.',
    'Danas kupujemo ___.',
    'Mama kupuje ___.',
    'Brat ima ___.',
    'Imamo ___ kod kuće.',
    'Ana traži ___.',
    'Sestra vidi ___.',
  ],
  person: [
    'Imam ___.',
    'Vidim ___.',
    'Tražim ___.',
    'Čekam ___.',
    'Zovem ___.',
    'Pitam ___.',
    'Slušam ___.',
    'Poznajem ___.',
    'Ana čeka ___.',
    'Danas vidim ___.',
  ],
  place: [
    'Tražim ___.',
    'Idem {p} ___.',
    'Danas idemo {p} ___.',
    'Svaki dan idem {p} ___.',
    'Ana ide {p} ___.',
    'Uveče idemo {p} ___.',
    'Žurim {p} ___.',
    'Vodim brata {p} ___.',
    'Sada dolazim {p} ___.',
    'Deca idu {p} ___.',
  ],
} as const;

export type AccusativeKind = keyof typeof ACCUSATIVE_FRAMES_BY_KIND;
