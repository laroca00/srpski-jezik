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
]);
