import { agreeAdjective, type AdjectiveForms } from '@utils/adjective';

/**
 * Hangi kelimelerin sıfat olduğu, hangi isimlerle soruya girdikleri ve
 * kuralın yanıldığı biçimler.
 *
 * Biçimlerin KENDİSİ burada tutulmaz: `utils/adjective.ts` sözlük biçiminden
 * türetir, yalnızca kuralın yanıldığı 16 sıfat aşağıda yazılıdır (123'ün 107'si
 * kuralla — cinsiyet ve akuzatifteki ölçütün aynısı). İstisnaların hepsi aynı
 * iki ses olayı: -ao/-eo → -l- (topao, beo, debeo, kiseo, svetao) ve kayan a
 * düşünce ünsüz benzeşmesi (težak → teška, nizak → niska, uzak → uska,
 * sladak → slatka).
 *
 * Durum kategorilerindeki sıfat ya da zarflar (bolestan, skupo, ukusno) bu
 * modüle alınmadı: konu, sıfat dersinden önce gelen 7. ünitede öğretilmiyor.
 */

/** Sıfatın soruda hangi isimlerle eşleşeceği: "srećna majka" doğal, "srećan sto" saçma. */
export type AdjectiveNounKind =
  | 'thing'
  | 'color'
  | 'person'
  | 'temperature'
  | 'weight'
  | 'speed'
  /** boyut: eşya + kıyafet ("debela knjiga", "kratka haljina") */
  | 'size'
  /** tat: meyve-sebze + içecek/yemek ("kiseo limun", "gorka kafa") */
  | 'taste'
  /** ses: taşıt + alet ("tih auto", "glasan telefon") */
  | 'sound';

interface AdjectiveSpec {
  kind: AdjectiveNounKind;
  irregular?: { f: string; n: string; noteTr: string; noteEn: string };
}

/**
 * 'thing' türü geniş bir havuz (eşya + yer + kıyafet). Yalnızca her eşyaya ve yere
 * uyan sıfatlar o havuzdan seçer (bkz. GENERIC_THING_ADJECTIVES); geri kalan her
 * 'thing' sıfatı yalnızca buradaki elle seçilmiş isimlerle sorulur. 26 Kasım kalite
 * denetimi: havuzdan rastgele eşleşme "hitna olovka", "važeći ormar", "oštar grad"
 * gibi saçma öbekler kuruyordu.
 *
 * Malzeme sıfatları (drven, staklen, svilen, vunen) yalnızca dişil isimlerle: eril
 * isimle doğal biçim belirli -i'dir (drveni sto, vuneni džemper; sözlükteki örnek
 * cümleler de öyle), sorunun beklediği "drven sto" yapay kalır.
 */
/** Sıra sayısının isimleri: hepsinde ortak liste + razred (1-8) ve čas (1-7). */
function ordinalNouns(): Record<string, readonly string[]> {
  // dan, nedelja, mesec, godina, pitanje, sprat, lekcija, zadatak
  const common = ['numbers_017', 'numbers_018', 'numbers_019', 'numbers_020', 'schoolwork_010', 'furniture_043', 'schoolwork_006', 'schoolwork_007'];
  const lists: Record<string, string[]> = {};
  for (let n = 1; n <= 10; n++) {
    const id = `counting_0${20 + n}`;
    lists[id] = [...common, ...(n <= 8 ? ['schoolwork_003'] : []), ...(n <= 7 ? ['schoolwork_005'] : [])];
  }
  return lists;
}

const THING_NOUNS: Record<string, readonly string[]> = {
  // 8 Aralık: comparison.
  comparison_051: ['city_018', 'places_001', 'places_002', 'places_013'], // Dalek
  comparison_053: ['animals_003', 'animals_020', 'wellbeing_017', 'nature_010'], // Redak
  comparison_054: ['life_043', 'life_045', 'wellbeing_017', 'schoolwork_010'], // Čest
  comparison_055: ['weather_010', 'body_008', 'nature_003', 'city_014', 'food_023'], // Gust
  comparison_058: ['nature_010', 'food_019', 'food_011', 'food_021'], // Krupan
  comparison_059: ['nature_010', 'food_021', 'life_045', 'food_011'], // Sitan
  comparison_060: ['nature_010', 'wellbeing_025', 'body_008', 'schoolwork_016'], // Gladak
  qualities_016: ['restaurant_006', 'kitchen_005', 'objects_021', 'objects_022', 'objects_012', 'objects_017', 'kitchen_007', 'places_009', 'places_010', 'clothing_017'], // Pun: puna čaša, pun novčanik, pun bioskop
  qualities_017: ['restaurant_006', 'kitchen_005', 'objects_021', 'objects_012', 'objects_017', 'kitchen_007', 'objects_002', 'travel_009', 'home_001'], // Prazan: prazna flaša, prazan stan, prazna ulica
  qualities_018: ['objects_009', 'objects_003', 'shopping_001', 'places_007', 'places_008', 'places_011', 'places_009', 'objects_012', 'kitchen_007'], // Otvoren: otvoren prozor, otvorena prodavnica
  qualities_019: ['objects_009', 'objects_003', 'shopping_001', 'places_007', 'places_008', 'places_011', 'places_009', 'objects_012', 'kitchen_007'], // Zatvoren
  qualities_020: ['schoolwork_031', 'errands_010', 'schoolwork_010', 'places_004', 'errands_011', 'life_043'], // Važan: važan sastanak, važno pitanje
  qualities_021: ['objects_003', 'freetime_004', 'places_011', 'places_001', 'schoolwork_010', 'places_004'], // Zanimljiv: zanimljiva knjiga, zanimljiv film
  qualities_022: ['freetime_004', 'objects_003', 'places_004', 'schoolwork_031', 'places_001', 'places_002'], // Dosadan: dosadan film, dosadan sastanak
  qualities_027: ['objects_006', 'objects_007', 'home_001', 'wellbeing_013', 'numbers_017'], // Slobodan: Da li je ovaj sto slobodan? slobodan dan
  qualities_044: ['objects_002', 'objects_001', 'places_001', 'objects_004', 'objects_018', 'travel_011', 'home_002', 'places_011'], // Moderan
  qualities_045: ['places_001', 'places_011', 'jobs_022', 'travel_011', 'freetime_004', 'objects_003', 'city_006'], // Poznat: poznat grad, poznata knjiga
  descriptions_003: ['objects_010', 'objects_007', 'technology_038', 'home_016', 'objects_002', 'body_015', 'travel_011', 'home_001'], // Udoban: udoban krevet, udobna fotelja
  descriptions_004: ['objects_002', 'objects_001', 'home_001', 'home_002', 'home_003', 'technology_033', 'objects_011'], // Prostran: prostran stan, prostrana kuhinja
  descriptions_005: ['home_001', 'technology_033', 'technology_034', 'travel_009', 'nature_003', 'objects_002'], // Mračan: mračna soba, mračan hodnik
  descriptions_008: ['objects_007', 'kitchen_007', 'objects_023'], // Drven: drvena stolica, drvena kutija, drvena kašika
  descriptions_009: ['restaurant_006', 'kitchen_005', 'kitchen_007', 'objects_021'], // Staklen: staklena čaša, staklena flaša
  descriptions_018: ['freetime_019', 'numbers_017', 'jobs_022', 'freetime_004', 'objects_003', 'life_001'], // Poseban: poseban poklon, poseban dan
  descriptions_019: ['numbers_017', 'objects_002', 'objects_001', 'places_004', 'objects_004', 'places_001', 'places_002', 'jobs_022'], // Običan: običan dan, običan stan
  descriptions_020: ['schoolwork_010', 'schoolwork_011', 'errands_003', 'kitchen_050', 'life_043', 'body_013'], // Jednostavan: jednostavno pitanje, jednostavna haljina
  descriptions_022: ['schoolwork_011', 'home_020', 'objects_029', 'restaurant_004'], // Tačan: tačan odgovor, tačna adresa
  descriptions_023: ['schoolwork_011', 'home_020', 'objects_014', 'travel_005', 'restaurant_004', 'travel_009'], // Pogrešan: pogrešan odgovor, pogrešna adresa
  descriptions_024: ['numbers_017', 'travel_011', 'places_009', 'jobs_022', 'places_001', 'freetime_009'], // Prijatan: prijatan dan, prijatan odmor
  descriptions_025: ['city_018', 'travel_009', 'objects_025', 'places_014', 'city_006', 'nature_003'], // Opasan: opasan put, opasna reka
  descriptions_026: ['city_018', 'places_001', 'objects_002', 'objects_005', 'city_006', 'travel_009'], // Bezbedan: bezbedan put, bezbedan grad
  descriptions_029: ['body_013', 'body_011'], // Svilen: svilena haljina, svilena majica
  descriptions_030: ['body_016', 'body_015', 'body_011'], // Vunen: vunena kapa, vunena jakna
  descriptions_031: ['numbers_017', 'numbers_020', 'numbers_019', 'schoolwork_010', 'numbers_018'], // Poslednji: poslednji dan, poslednja nedelja
  descriptions_032: ['numbers_017', 'numbers_020', 'numbers_019', 'schoolwork_010', 'numbers_018'], // Sledeći: sledeća godina, sledeće pitanje
  descriptions_033: ['numbers_020', 'numbers_019', 'numbers_018'], // Prošli: prošla godina, prošli mesec
  descriptions_034: ['numbers_017', 'freetime_019', 'kitchen_050'], // Praznični: praznični dan, praznično jelo
  descriptions_035: ['objects_010', 'home_001', 'freetime_004', 'objects_003', 'body_010', 'places_006'], // Dečji: dečji krevet, dečja soba, dečja odeća
  descriptions_036: ['objects_014', 'home_020', 'objects_004'], // Kućni: kućni ključ, kućna adresa
  descriptions_039: ['numbers_017', 'places_001', 'body_013', 'freetime_019', 'freetime_004', 'objects_001'], // Divan: divan dan, divna haljina
  descriptions_040: ['freetime_004', 'numbers_017', 'life_043'], // Strašan: strašan film, strašan problem
  descriptions_041: ['schoolwork_010', 'freetime_004', 'numbers_017', 'life_043'], // Čudan: čudno pitanje, čudan film
  descriptions_044: ['food_001', 'home_012', 'body_011', 'body_015'], // Suv: suv hleb, suv peškir
  descriptions_045: ['objects_025', 'objects_015'], // Oštar: oštar nož, oštra olovka
  descriptions_047: ['numbers_017', 'places_001', 'places_002', 'numbers_020', 'objects_002', 'objects_001'], // Ceo: ceo dan, cela godina, celo selo
  descriptions_049: ['objects_003', 'objects_004', 'objects_018'], // Koristan: korisna knjiga, koristan telefon
  errands_046: ['errands_011', 'schoolwork_031', 'health_008', 'life_043'], // Hitan: hitan zahtev, hitan pregled
  errands_047: ['errands_010', 'schoolwork_010', 'life_043'], // Lični: lični dokument, lično pitanje
  errands_048: ['countries_016', 'errands_010', 'travel_005'], // Važeći: važeći pasoš, važeća karta
  errands_049: ['travel_005', 'health_008', 'food_003'], // Besplatan: besplatna karta, besplatan pregled
  // 26 Kasım: directions. Yalnızca şehir ve yolculuk isimleriyle ("glavna ulica", "direktan let", "prometna raskrsnica").
  directions_037: ['travel_009', 'city_007', 'travel_003', 'city_016', 'city_018', 'directions_019'], // Glavni: glavna ulica, glavni trg, glavni ulaz
  directions_038: ['travel_001', 'places_006', 'directions_021', 'directions_003'], // Gradski: gradski autobus, gradski park, gradski prevoz
  directions_039: ['journeys_003', 'travel_001', 'travel_002', 'directions_003'], // Direktan: direktan let, direktan voz, direktna linija
  directions_040: ['travel_009', 'city_012', 'journeys_019', 'directions_019', 'city_006'], // Prometan: prometna ulica, prometna raskrsnica, prometan bulevar
  // 26 Kasım: routine. Yalnızca zamana ve güne bağlı isimlerle ("jutarnja kafa", "noćni autobus", "radni dan").
  routine_033: ['food_003', 'freetime_012', 'travel_002', 'schoolwork_038'], // Jutarnji: jutarnja kafa, jutarnja šetnja, jutarnji voz, jutarnja smena
  routine_034: ['freetime_012', 'schoolwork_038', 'travel_002', 'body_013'], // Večernji: večernja šetnja, večernja smena, večernji voz, večernja haljina
  routine_035: ['travel_001', 'schoolwork_038', 'travel_002', 'life_011'], // Noćni: noćni autobus, noćna smena, noćni voz, noćni život
  routine_036: ['routine_004', 'household_048', 'life_011', 'routine_005'], // Svakodnevni: svakodnevna navika, svakodnevna obaveza, svakodnevni život, svakodnevni obrok
  routine_037: ['numbers_017', 'numbers_029', 'home_001', 'objects_006'], // Radni: radni dan, radno vreme, radna soba, radni sto
  // 27 Kasım: work. Yalnızca işe bağlı isimlerle ("stalan posao", "poslovni ručak", "prekovremena smena").
  work_036: ['places_004', 'schoolwork_033', 'schoolwork_032'], // Stalan: stalan posao, stalan ugovor, stalna plata
  work_037: ['places_004', 'schoolwork_033', 'life_044'], // Privremen: privremen posao, privremen ugovor, privremeno rešenje
  work_042: ['schoolwork_031', 'kitchen_039', 'city_008', 'life_040'], // Poslovni: poslovni sastanak, poslovni ručak, poslovna zgrada, poslovni plan
  work_043: ['schoolwork_038', 'numbers_015'], // Prekovremeni: prekovremena smena, prekovremeni sat
  work_044: ['places_004', 'schoolwork_007', 'schoolwork_036'], // Zahtevan: zahtevan posao, zahtevan zadatak, zahtevan projekat
  // 28 Kasım: education. Yalnızca okula bağlı isimlerle ("pismeni ispit", "obavezna lektira", "školsko dvorište").
  education_039: ['schoolwork_009', 'work_010', 'education_013', 'education_009'], // Odličan: odlična ocena, odličan rezultat, odličan prosek, odličan esej
  education_040: ['schoolwork_022', 'education_011', 'education_001'], // Obavezan: obavezan predmet, obavezna lektira, obavezno predavanje
  education_041: ['schoolwork_022', 'education_001'], // Izborni: izborni predmet, izborno predavanje
  education_042: ['schoolwork_008', 'schoolwork_007', 'education_025'], // Pismeni: pismeni ispit, pismeni zadatak, pismeni kolokvijum
  education_043: ['schoolwork_008', 'education_025'], // Usmeni: usmeni ispit, usmeni kolokvijum
  education_044: ['numbers_020', 'objects_012', 'schoolwork_021', 'home_005'], // Školski: školska godina, školska torba, školski raspust, školsko dvorište
  education_045: ['education_006', 'education_004', 'life_011', 'education_003'], // Studentski: studentska menza, studentska stipendija, studentski život, studentski indeks
  // 28 Kasım: media. Yalnızca medyaya ve kamuya yakışan isimlerle ("lokalni radio", "zvaničan sajt", "javni prevoz").
  media_041: ['freetime_005', 'freetime_004', 'media_008', 'media_029'], // Popularan: popularna pesma, popularan film, popularna serija, popularan kviz
  media_042: ['media_001', 'life_043', 'media_006'], // Aktuelan: aktuelna vest, aktuelan problem, aktuelan članak
  media_043: ['media_013', 'media_001', 'shopping_002', 'technology_053'], // Lokalni: lokalni radio, lokalna vest, lokalna pijaca, lokalni kanal
  media_044: ['countries_017', 'places_001', 'media_028', 'media_017'], // Svetski: svetski jezik, svetski grad, svetski skandal, svetska štampa
  media_045: ['places_006', 'home_021', 'jobs_018', 'directions_021'], // Javni: javni park, javni toalet, javna biblioteka, javni prevoz
  media_046: ['countries_017', 'technology_021', 'media_022', 'media_018'], // Zvaničan: zvaničan jezik, zvaničan sajt, zvaničan izvor, zvanična objava
  // 28 Kasım: relationships. Paylaşılan yer ve hayat (zajednička kuhinja), aşk öbekleri (ljubavno pismo).
  relationships_046: ['home_002', 'objects_002', 'home_003', 'life_039', 'life_011'], // Zajednički: zajednička kuhinja, zajednički stan, zajedničko kupatilo, zajednički cilj, zajednički život
  relationships_047: ['errands_007', 'freetime_004', 'freetime_005', 'technology_011', 'life_011'], // Ljubavni: ljubavno pismo, ljubavni film, ljubavna pesma, ljubavna poruka, ljubavni život
  // 28 Kasım: sport. Spor eşyası ve yeri (sportska torba, sportski teren), beden (fizička snaga), yarışma (olimpijska medalja), skor (nerešen rezultat).
  sport_041: ['objects_012', 'body_010', 'clothing_028', 'technology_053', 'sport_009'], // Sportski: sportska torba, sportska odeća, sportska patika, sportski kanal, sportski teren
  sport_042: ['wellbeing_043', 'sport_028', 'places_004', 'health_012', 'sport_017'], // Fizički: fizička vežba, fizička snaga, fizički posao, fizičko zdravlje, fizička kondicija
  sport_045: ['places_016', 'sport_016', 'sport_015', 'sport_023'], // Olimpijski: olimpijski bazen, olimpijska medalja, olimpijski šampion, olimpijski rekord
  sport_046: ['freetime_011', 'freetime_007', 'sport_001'], // Timski: timski sport, timska igra, timski trening
  sport_047: ['work_010', 'freetime_008', 'life_043'], // Nerešen: nerešen rezultat, nerešena utakmica, nerešen problem
  // 28 Kasım: environment. Çevre sorunu (ekološki problem), kirli hava ve su, organik yiyecek, yenilenebilir enerji, vahşi hayvan, koruma altındaki tür.
  environment_041: ['life_043', 'shopping_010', 'kitchen_048'], // Ekološki: ekološki problem, ekološka kesa, ekološka hrana
  environment_042: ['nature_017', 'food_002', 'places_014', 'places_001', 'places_013', 'nature_005'], // Zagađen: zagađen vazduh, zagađena voda / reka, zagađen grad, zagađeno more / jezero
  environment_043: ['environment_007', 'kitchen_048', 'food_017', 'food_018', 'food_005'], // Organski: organski otpad, organska hrana, organsko voće / povrće / mleko
  environment_044: ['environment_012', 'media_022'], // Obnovljiv: obnovljiva energija, obnovljiv izvor
  environment_045: ['food_006', 'kitchen_048', 'household_050'], // Prirodan: prirodan sok, prirodna hrana, prirodno sredstvo
  environment_046: ['animals_020', 'animals_004', 'animals_002', 'nature_020'], // Divlji: divlja životinja, divlji konj, divlja mačka, divlje cveće
  environment_047: ['environment_024', 'animals_020', 'nature_003', 'furniture_029'], // Zaštićen: zaštićena vrsta / životinja / šuma / biljka
  // 29 Kasım: celebrations. Bayram yemeği ve giysisi, Noel / Paskalya / yılbaşı / doğum günü öbekleri, geleneksel kültür.
  celebrations_041: ['kitchen_040', 'kitchen_039', 'body_013', 'clothing_010', 'celebrations_004', 'environment_005'], // Svečan: svečana večera, svečan ručak, svečana haljina, svečano odelo, svečan doček, svečana atmosfera
  celebrations_042: ['freetime_019', 'freetime_005', 'furniture_055', 'kitchen_040', 'celebrations_018'], // Božićni: božićni poklon, božićna pesma, božićni ukras, božićna večera, božićni post
  celebrations_043: ['food_016', 'kitchen_039', 'celebrations_018'], // Uskršnji: uskršnje jaje, uskršnji ručak, uskršnji post
  celebrations_044: ['freetime_020', 'freetime_019', 'celebrations_001', 'celebrations_003', 'celebrations_004'], // Novogodišnji: novogodišnja žurka, novogodišnji poklon, novogodišnja čestitka, novogodišnji vatromet / doček
  celebrations_045: ['food_024', 'freetime_019', 'freetime_020', 'celebrations_001', 'technology_042'], // Rođendanski: rođendanska torta, rođendanski poklon, rođendanska žurka / čestitka / sveća
  celebrations_046: ['life_052', 'kitchen_050', 'freetime_003', 'life_021', 'freetime_016', 'home_002'], // Tradicionalan: tradicionalna nošnja, tradicionalno jelo, tradicionalna muzika, tradicionalan običaj / ples, tradicionalna kuhinja
  // 29 Kasım: abstract. Soyut isimlerle doğal öbekler: cevap, soru, örnek, plan, çözüm, sorun ve bu ünitenin kavramları.
  abstract_041: ['life_044', 'abstract_030', 'abstract_029'], // Moguć: moguće rešenje, moguća opasnost, moguć rizik
  abstract_042: ['schoolwork_007', 'abstract_013', 'life_039'], // Nemoguć: nemoguć zadatak, nemoguća situacija, nemoguć cilj
  abstract_043: ['schoolwork_011', 'schoolwork_010', 'abstract_001', 'life_040', 'abstract_010'], // Jasan: jasan odgovor, jasno pitanje, jasna ideja, jasan plan, jasna razlika
  abstract_044: ['life_003', 'life_040', 'schoolwork_010', 'abstract_006', 'life_044'], // Konkretan: konkretan primer / plan / dokaz, konkretno pitanje / rešenje
  abstract_045: ['abstract_008', 'abstract_001', 'abstract_009'], // Apstraktan: apstraktan pojam, apstraktna ideja, apstraktna teorija
  abstract_046: ['life_043', 'abstract_013', 'abstract_002', 'abstract_001'], // Sličan: sličan problem, slična situacija, slično mišljenje, slična ideja
  // 29 Kasım: cooking. Ortaç sıfatları (kuvan, pečen, pržen) ve sirov, mlak, hrskav yalnız dişil / nötr isimlerle: eril isimle doğal biçim
  // belirli -i'dir (prženi krompir, kuvani kukuruz), malzeme sıfatlarındaki karar. Domaći zaten -i ile durduğu için eril de doğal (domaći hleb).
  cooking_039: ['food_016', 'food_007', 'produce_017'], // Kuvan: kuvano jaje, kuvano meso, kuvana šargarepa
  cooking_040: ['produce_016', 'food_007', 'food_010', 'food_009'], // Pečen: pečena paprika, pečeno meso, pečena riba, pečena piletina
  cooking_041: ['food_010', 'food_016', 'food_009'], // Pržen: pržena riba, prženo jaje, pržena piletina
  cooking_042: ['food_007', 'food_016', 'food_010', 'produce_017'], // Sirov: sirovo meso, sirovo jaje, sirova riba, sirova šargarepa
  cooking_043: ['food_002', 'food_005', 'food_023'], // Mlak: mlaka voda, mlako mleko, mlaka supa
  cooking_044: ['cooking_010', 'kitchen_033', 'food_009'], // Hrskav: hrskava kora, hrskavo pecivo, hrskava piletina
  cooking_045: ['food_001', 'cooking_019', 'food_005', 'food_015', 'kitchen_028'], // Domaći: domaći hleb, domaća pita, domaće mleko, domaći sir, domaći džem
  // 29 Kasım: shopping2. Ortaçlar (snižen, ograničen) yalnız dişil / nötr isimlerle (cooking kararı: eril isimde doğal biçim belirli -i, sniženi džemper).
  // Yalnız tekil isimler: çoğul-only cipele, pantalone dışarıda.
  shopping2_035: ['shopping_003', 'body_015', 'body_013', 'clothing_010'], // Snižen: snižena cena, snižena jakna, snižena haljina, sniženo odelo
  shopping2_036: ['shopping_003', 'errands_015', 'clothing_039', 'objects_002'], // Povoljan: povoljna cena, povoljan kredit, povoljna ponuda, povoljan stan
  shopping2_037: ['city_003', 'objects_005', 'objects_003', 'objects_004'], // Polovan: polovan bicikl, polovan auto, polovna knjiga, polovan telefon
  shopping2_038: ['clothing_002', 'body_013', 'clothing_003', 'clothing_001'], // Tesan: tesna suknja, tesna haljina, tesan džemper, tesna košulja
  shopping2_039: ['shopping2_005', 'shopping2_004', 'furniture_005', 'body_015'], // Kvalitetan: kvalitetna roba, kvalitetan proizvod, kvalitetan nameštaj, kvalitetna jakna
  shopping2_040: ['body_013', 'clothing_010', 'clothing_004', 'clothing_016'], // Elegantan: elegantna haljina, elegantno odelo, elegantan kaput, elegantna tašna
  shopping2_041: ['clothing_039', 'numbers_029'], // Ograničen: ograničena ponuda, ograničeno vreme
  // 29 Kasım: internet. Yalnız cihaz, ağ ve kilitlenen şeylerle; zaključan (ortaç) yalnız dişil isimlerle (cooking kararı).
  internet_037: ['technology_009', 'technology_008', 'technology_005', 'technology_004'], // Bežičan: bežična mreža, bežičan internet, bežičan punjač, bežična tastatura
  internet_038: ['technology_008', 'technology_013', 'technology_021'], // Dostupan: dostupan internet, dostupna aplikacija, dostupan sajt
  internet_039: ['technology_032', 'technology_037', 'journeys_004'], // Zaključan: zaključana fioka, zaključana garaža, zaključana kapija
  internet_040: ['technology_016', 'technology_017'], // Digitalni: digitalni fotoaparat, digitalna kamera
  internet_041: ['objects_004', 'technology_009', 'technology_013', 'technology_008'], // Mobilni: mobilni telefon, mobilna mreža, mobilna aplikacija, mobilni internet
  // 30 Kasım: culture. Yalnız sanat ve gelenek isimleriyle (klasična muzika, narodna pesma); savremen ortaç değil, eril isimle de doğal.
  culture_044: ['culture_020', 'places_003', 'freetime_023'], // Muzički: muzički instrument, muzička škola, muzički festival
  culture_045: ['freetime_003', 'culture_013', 'culture_027'], // Klasičan: klasična muzika, klasičan balet, klasično delo
  culture_046: ['culture_004', 'freetime_003', 'culture_036'], // Savremen: savremena umetnost, savremena muzika, savremena arhitektura
  culture_047: ['culture_007', 'culture_027', 'freetime_014'], // Umetnički: umetnička galerija, umetničko delo, umetnička fotografija
  culture_048: ['life_020', 'freetime_023', 'life_011'], // Kulturni: kulturna tradicija, kulturni festival, kulturni život
  culture_049: ['freetime_003', 'freetime_016', 'freetime_005', 'life_052'], // Narodni: narodna muzika, narodni ples, narodna pesma, narodna nošnja
  // 30 Kasım: health2. Yalnız hastalık ve beden isimleriyle; zarazan için grip değil (sıfat önde "zarazni grip" tuhaf, "Grip je zarazan" doğal).
  health2_044: ['wellbeing_017', 'wellbeing_004', 'wellbeing_041', 'wellbeing_052'], // Hroničan: hronična bolest, hroničan kašalj, hroničan umor, hronična upala
  health2_045: ['wellbeing_017', 'health2_006'], // Zarazan: zarazna bolest, zarazna infekcija
  health2_046: ['health2_026', 'wellbeing_024', 'wellbeing_021', 'wellbeing_016', 'health2_009'], // Bolan: bolan zglob, bolno koleno, bolno rame, bolna rana, bolna opekotina
  health2_047: ['errands_020', 'life_043'], // Zdravstveni: zdravstveno osiguranje, zdravstveni problem
  // 30 Kasım: travel2. Yalnız yolculuk ve yer isimleriyle ("putni grad", "primorski let" çıkmasın).
  travel2_040: ['travel_004', 'journeys_003'], // Međunarodni: međunarodni aerodrom, međunarodni let
  travel2_041: ['errands_020', 'objects_012'], // Putni: putno osiguranje, putna torba
  travel2_042: ['nature_017', 'places_002', 'places_014'], // Planinski: planinski vazduh, planinsko selo, planinska reka
  travel2_043: ['places_001', 'places_002'], // Primorski: primorski grad, primorsko selo
  descriptions_051: ['objects_013', 'clothing_034', 'countries_016', 'errands_004', 'errands_010'], // Lažan (D1)
  // 30 Kasım: sıra sayıları (18. ünite; sıfat dersi 9. ünitede). Sıralanabilen isimler, elle:
  // gün / hafta / ay / yıl / soru / kat / ders / görev her sırayla; razred 1-8 (ilkokul), čas 1-7 (okul günü).
  ...ordinalNouns(),
  // 3 Aralık: feelings2. Glup ve smešan kişiye değil şeye: "glupa majka" kaba, "glupo pitanje" günlük.
  feelings2_031: ['freetime_004', 'feelings_017', 'culture_017', 'media_019'], // Smešan: smešan film / vic / komentar, smešna priča
  feelings2_037: ['freetime_004', 'schoolwork_010', 'feelings_016', 'feelings_017', 'abstract_001'], // Glup: glup film / vic, glupo pitanje, glupa šala / ideja
  // 3 Aralık: chores. Ev işi sıfatları yalnızca elle seçilmiş eşya / kıyafetle ("blistava kuhinja", "izgužvana košulja").
  chores_028: ['objects_006', 'furniture_017', 'objects_021', 'objects_023', 'body_002'], // Lepljiv: lepljiv sto / pod, lepljiva šolja / kašika / ruka
  chores_029: ['furniture_017', 'objects_009', 'home_002', 'home_003', 'objects_026'], // Blistav: blistav pod / prozor, blistava kuhinja, blistavo kupatilo / ogledalo
  chores_030: ['household_009', 'home_012', 'furniture_017', 'body_008'], // Vlažan: vlažna krpa / kosa, vlažan peškir / pod
  chores_031: ['home_017', 'objects_006', 'objects_011', 'objects_026', 'objects_009'], // Prašnjav: prašnjava polica, prašnjav sto / ormar / prozor, prašnjavo ogledalo
  chores_032: ['clothing_001', 'body_013', 'clothing_002', 'clothing_003', 'furniture_034'], // Izgužvan: izgužvana košulja / haljina / suknja, izgužvan džemper / čaršav
  chores_033: ['clothing_001', 'body_013', 'clothing_002', 'furniture_034'], // Ispeglan: ispeglana košulja / haljina / suknja, ispeglan čaršav
  chores_034: ['clothing_007', 'household_015', 'food_015', 'technology_043'], // Smrdljiv: smrdljiva čarapa / kanta, smrdljivo đubre, smrdljiv sir
  chores_035: ['home_013', 'nature_020', 'furniture_033', 'food_004'], // Mirisan: mirisan sapun / čaj, mirisno cveće, mirisna posteljina
  // 3 Aralık: officialdom. Belge sıfatları yalnızca belgeyle; nadležan makamla, strani elle seçilmiş isimle.
  officialdom_026: ['countries_016', 'errands_010', 'errands_004', 'journeys_005', 'errands_019'], // Nevažeći: nevažeći pasoš / dokument / potpis, nevažeća viza / dozvola
  officialdom_027: ['errands_010', 'errands_004', 'officialdom_004', 'errands_023', 'schoolwork_028'], // Overen: overen dokument / potpis / prevod, overena potvrda / diploma
  officialdom_028: ['countries_016', 'schoolwork_033', 'journeys_005', 'errands_019'], // Istekao: istekao pasoš / ugovor, istekla viza / dozvola
  officialdom_029: ['errands_011', 'errands_003', 'errands_010', 'schoolwork_011', 'home_020', 'errands_054'], // Nepotpun: nepotpun zahtev / formular / dokument / odgovor, nepotpuna adresa / prijava
  officialdom_030: ['life_043', 'abstract_027', 'errands_059', 'errands_033'], // Birokratski: birokratski problem / sistem / zakon, birokratsko pravilo
  officialdom_032: ['errands_013', 'errands_014', 'errands_058', 'errands_001', 'errands_025'], // Nadležan: nadležan službenik / sud, nadležna službenica / opština / policija
  officialdom_033: ['officialdom_012', 'countries_017', 'freetime_004', 'travel2_019', 'schoolwork_034'], // Strani: strani državljanin / jezik / film, strana valuta / firma
  // 3 Aralık: city2. Yol ve yapı sıfatları elle seçilmiş yerlerle.
  city2_030: ['life_043', 'errands_025', 'errands_016'], // Komunalni: komunalni problem, komunalna policija / taksa
  city2_031: ['travel_009', 'city_018', 'city_006', 'city_016', 'directions_016'], // Zakrčen: zakrčena ulica, zakrčen put / most / ulaz / prolaz
  city2_032: ['travel_009', 'city_007', 'places_006', 'city_006'], // Osvetljen: osvetljena ulica, osvetljen trg / park / most
  city2_033: ['city_018', 'city_015', 'travel_009', 'furniture_017'], // Neravan: neravan put / trotoar / pod, neravna ulica
  city2_034: ['city_008', 'directions_012', 'errands_015'], // Stambeni: stambena zgrada, stambeno naselje, stambeni kredit
  // 3 Aralık: nature2. Yer şekli sıfatları elle seçilmiş yerle ("strmo brdo", "plitka reka", "tropska šuma").
  nature2_029: ['nature_014', 'nature_004', 'nature_012', 'city_018'], // Stenovit: stenovita obala / planina, stenovito ostrvo, stenovit put
  nature2_030: ['nature_013', 'nature_014', 'city_018'], // Peskovit: peskovita plaža / obala, peskovit put
  nature2_031: ['city_018', 'travel_009', 'nature_015'], // Strm: strm put, strma ulica, strmo brdo
  nature2_032: ['city_018', 'furniture_017', 'nature_016', 'travel_009'], // Ravan: ravan put / pod, ravno polje, ravna ulica
  nature2_033: ['nature_005', 'places_014', 'places_013', 'objects_022'], // Dubok: duboko jezero / more, duboka reka, dubok tanjir
  nature2_034: ['nature_005', 'places_014', 'places_013', 'objects_022'], // Plitak: plitko jezero / more, plitka reka, plitak tanjir
  nature2_035: ['nature_003', 'nature_012', 'numbers_017'], // Tropski: tropska šuma, tropsko ostrvo, tropski dan
  nature2_036: ['nature_016', 'journeys_036', 'numbers_020'], // Plodan: plodno polje, plodna dolina / godina
  nature2_037: ['nature_015', 'nature_004', 'nature_012'], // Šumovit: šumovito brdo / ostrvo, šumovita planina
  // 3 Aralık: hobbies. Hobi sıfatları elle seçilmiş isimle ("šahovski klub", "amaterski bend", "omiljena igra").
  hobbies_038: ['hobbies_025', 'hobbies_006', 'hobbies_002', 'hobbies_003'], // Šahovski: šahovski klub / turnir, šahovska figura / partija
  hobbies_039: ['hobbies_027', 'hobbies_025', 'hobbies_006', 'culture_002'], // Amaterski: amaterski bend / klub / turnir, amaterska predstava
  hobbies_040: ['freetime_007', 'freetime_004', 'freetime_005', 'freetime_017'], // Omiljeni: omiljena igra / pesma, omiljeni film / hobi
  hobbies_041: ['freetime_007', 'freetime_004', 'freetime_020', 'culture_002'], // Zabavan: zabavna igra / žurka / predstava, zabavan film
  // 3 Aralık: family2. Porodični yalnızca ailenin olabileceği şeylerle (porodična kuća / firma, porodični ručak / praznik).
  family2_038: ['objects_001', 'kitchen_039', 'freetime_014', 'life_001', 'schoolwork_034'], // Porodični: porodična kuća / fotografija / firma, porodični ručak / praznik
  // 3 Aralık: home2. Elle: pokvaren cihazlar, labav bağlantı parçaları, su geçirmez malzeme ve eşya, električni aletler, metalni eşyalar.
  home2_036: ['objects_020', 'objects_004', 'home_009', 'home2_001', 'home2_007'], // Pokvaren: pokvaren frižider / telefon / lift, pokvarena bušilica / slavina
  home2_037: ['household_055', 'furniture_025', 'technology_048', 'home2_024'], // Labav: labav šraf / ekser / tipl, labava kvaka
  home2_038: ['home2_022', 'home2_013', 'objects_004', 'body_015'], // Vodootporan: vodootporna farba / jakna, vodootporan silikon / telefon
  home2_039: ['home2_001', 'home2_002', 'home_018', 'household_007'], // Električni: električna bušilica / testera, električni šporet / bojler
  home2_040: ['kitchen_007', 'objects_007', 'objects_006'], // Metalni: metalna kutija / stolica, metalni sto
  // 3 Aralık: food3. Yalnızca dişil / nötr yiyecekler: eril isimle doğal biçim belirli -i (dimljeni sir, masni sir), malzeme sıfatları gibi.
  food3_023: ['food3_006', 'food_010', 'food_007'], // Dimljen: dimljena slanina / riba, dimljeno meso
  food3_024: ['food_007', 'food3_006', 'kitchen_020'], // Mastan: masno meso, masna slanina / kobasica
  food3_025: ['food_007', 'kitchen_020'], // Začinjen: začinjeno meso, začinjena kobasica
};

/** Her eşyaya, yere ve kıyafete uyan 'thing' sıfatları: büyük/küçük, yeni/eski, iyi/kötü, güzel, temiz/kirli, pahalı/ucuz, aynı/farklı. */
export const GENERIC_THING_ADJECTIVES: readonly string[] = [
  'adjectives_001', 'adjectives_002', 'adjectives_003', 'adjectives_004', 'adjectives_005', 'adjectives_006', 'adjectives_007',
  'qualities_014', 'qualities_015', 'qualities_042', 'qualities_043', 'descriptions_027', 'descriptions_028',
];

/**
 * Kişi sıfatlarının isimleri (27 Kasım). Eskiden her kişi sıfatı bütün aile
 * isimleriyle eşleşiyordu: "zavisan brat", "velikodušna beba", "pametna beba".
 * Gruplar elle; sıfat başına hangisi, aşağıda. Her listede eril ve dişil isim
 * var, böylece soru eki gerçekten sınar (dete/beba nötr ve dişil ekler ekler).
 */
const ADULTS = [
  'family_002', 'family_003', 'family_005', 'family_006', 'family_007', 'family_008',
  'family_009', 'family_010', 'family_012', 'family_013', 'family_014', 'family_016',
] as const; // majka, otac, brat, sestra, sin, ćerka, muž, žena, baka, deda, prijatelj, prijateljica
/** Torunu değil, kendi yaşıtı olan yetişkinler: "mlada baka", "nezaposlen deda" tuhaf. */
const YOUNGER_ADULTS = ['family_002', 'family_003', 'family_005', 'family_006', 'family_007', 'family_008', 'family_009', 'family_010', 'family_014', 'family_016'] as const;
const CHILD = 'family_011'; // dete
const BABY = 'family_015'; // beba
const FAMILY = 'family_001'; // porodica: "srećna porodica", "bogata porodica"
/**
 * Meslek sahibi kişiler: učitelj, profesor, kuvar, apotekar, frizer, glumac, vozač, radnik, policajac, vatrogasac;
 * dişil olanlar konobarica, sekretarica, prodavačica, službenica (meslek kategorisindeki isimlerin hepsi eril).
 */
const WORKERS = [
  'jobs_001', 'jobs_002', 'jobs_005', 'jobs_007', 'jobs_009', 'jobs_011', 'jobs_012', 'jobs_013', 'jobs_014', 'jobs_026',
  'schoolwork_048', 'schoolwork_050', 'clothing_041', 'errands_014',
] as const;

/** Bedenin ve duygunun hâli: bebeğe de uyar ("gladna beba", "pospana beba"). */
const EVERYONE = [...ADULTS, CHILD, BABY];
/** Huy ve karakter: çocuğa uyar, bebeğe değil ("tvrdoglavo dete", *"pametna beba" tuhaf). */
const WITH_CHILD = [...ADULTS, CHILD];

/** İş arayan ve çalışan kişiler (3 Aralık, jobsearch): kandidat, radnik, kolega, vozač, profesor, sekretarica, službenica, konobarica. */
const JOB_PEOPLE = ['work_003', 'jobs_013', 'work_001', 'jobs_012', 'jobs_002', 'schoolwork_050', 'errands_014', 'schoolwork_048'] as const;

const PERSON_NOUNS: Record<string, readonly string[]> = {
  // 8 Aralık: comparison.
  comparison_052: ['family_014', 'family_016', 'life_029'], // Blizak
  comparison_056: ['household_047', 'family_014', 'family_016', 'family_005', 'family_006'], // Drag
  comparison_057: ['jobs_001', 'jobs_002', 'schoolwork_029', 'family_002', 'family_003'], // Strog
  adjectives_008: YOUNGER_ADULTS, // Mlad
  adjectives_015: [...EVERYONE, FAMILY], // Srećan
  adjectives_016: EVERYONE, // Umoran
  adjectives_017: EVERYONE, // Gladan
  adjectives_018: EVERYONE, // Žedan
  qualities_009: EVERYONE, // Mršav
  qualities_010: EVERYONE, // Jak
  qualities_011: EVERYONE, // Slab
  qualities_012: [...ADULTS, FAMILY], // Bogat
  qualities_013: [...ADULTS, FAMILY], // Siromašan
  qualities_023: EVERYONE, // Tužan
  qualities_024: EVERYONE, // Ljut
  qualities_025: EVERYONE, // Miran
  qualities_026: ADULTS, // Zauzet
  qualities_028: EVERYONE, // Zdrav
  qualities_029: [...ADULTS, ...WORKERS], // Ljubazan
  qualities_030: WITH_CHILD, // Pametan
  qualities_031: [...ADULTS, ...WORKERS], // Vredan
  qualities_032: WITH_CHILD, // Hrabar
  qualities_051: YOUNGER_ADULTS, // Zgodan
  qualities_052: [...ADULTS, ...WORKERS], // Pošten
  qualities_053: [...ADULTS, ...WORKERS], // Sposoban
  descriptions_001: [...ADULTS, ...WORKERS], // Uspešan
  // Zavisan (od čega?), Siguran (u šta?), Spreman (za šta?) sıfat tamlamasında tümleçsiz tuhaf: sorulmaz.
  descriptions_002: [], // Zavisan
  descriptions_006: WITH_CHILD, // Uredan
  descriptions_007: WITH_CHILD, // Neuredan
  descriptions_010: [], // Siguran
  descriptions_011: [], // Spreman
  descriptions_012: ADULTS, // Zadovoljan
  descriptions_013: WITH_CHILD, // Nervozan
  descriptions_014: ADULTS, // Ponosan
  descriptions_015: YOUNGER_ADULTS, // Zaljubljen
  descriptions_016: ADULTS, // Usamljen
  descriptions_017: YOUNGER_ADULTS, // Zaposlen
  descriptions_037: ['family_005', 'family_006', 'family_007', 'family_008'], // Odrastao: odrastao sin, odrasla ćerka
  descriptions_038: EVERYONE, // Veseo
  // Slavan: "slavan glumac" doğal ama dişil karşılığı (glumica, pevačica) listede yok; tek cinsle soru eki sınamaz.
  descriptions_042: [], // Slavan
  descriptions_043: EVERYONE, // Radostan
  descriptions_050: WITH_CHILD, // Lenj
  feelings_021: ADULTS, // Zabrinut
  feelings_022: EVERYONE, // Iznenađen
  feelings_023: EVERYONE, // Uplašen
  feelings_024: ADULTS, // Razočaran
  feelings_025: EVERYONE, // Zbunjen
  feelings_026: WITH_CHILD, // Opušten
  feelings_027: WITH_CHILD, // Uzbuđen
  feelings_028: WITH_CHILD, // Ljubomoran
  feelings_029: WITH_CHILD, // Stidljiv
  feelings_030: WITH_CHILD, // Nestrpljiv
  feelings_031: EVERYONE, // Smiren
  feelings_032: EVERYONE, // Pospan
  feelings_033: ADULTS, // Srdačan
  feelings_034: ADULTS, // Iskren
  feelings_035: WITH_CHILD, // Ozbiljan
  feelings_051: EVERYONE, // Uznemiren
  feelings_052: EVERYONE, // Povređen
  feelings_053: EVERYONE, // Odmoran
  feelings_054: ADULTS, // Strpljiv
  feelings_055: WITH_CHILD, // Druželjubiv
  feelings_056: WITH_CHILD, // Tvrdoglav
  feelings_057: ADULTS, // Velikodušan
  work_038: [...ADULTS, ...WORKERS], // Odgovoran
  work_039: WORKERS, // Stručan
  work_040: WORKERS, // Profesionalan
  work_041: YOUNGER_ADULTS, // Nezaposlen
  // 28 Kasım: relationships. Veran eşe ve arkadaşa ("veran muž", "verna prijateljica"); razveden eşin kendisine değil
  // ("razveden muž" çelişkili), anne-babaya, kardeşe ve arkadaşa; nežan anne-babaya, eşe ve büyükanne-büyükbabaya.
  relationships_041: ['family_009', 'family_010', 'family_014', 'family_016'], // Veran
  relationships_042: YOUNGER_ADULTS, // Grub
  relationships_043: WITH_CHILD, // Sebičan
  relationships_044: ['family_002', 'family_003', 'family_009', 'family_010', 'family_012', 'family_013'], // Nežan
  relationships_045: ['family_002', 'family_003', 'family_005', 'family_006', 'family_014', 'family_016'], // Razveden
  // 28 Kasım: sport. Aktivan huy gibi çocuğa da uyar (aktivno dete, aktivan deda); izdržljiv sporcuya ve kardeşe.
  sport_043: WITH_CHILD, // Aktivan
  sport_044: ['sport_005', 'sport_022', 'sport_015', 'family_005', 'family_006'], // Izdržljiv: izdržljiv igrač / sportista / šampion, izdržljiv brat, izdržljiva sestra
  // 2 Aralık: body2. Görünüş sıfatları kişiye ve beden parçasına; bradat ve ćelav kadına sorulmaz ("bradata majka" çıkmasın), cinsiyet eki için dişil/nötr beden parçası eklendi.
  body2_034: ['family_003', 'family_009', 'family_013', 'body_001'], // Ćelav: ćelav otac / muž / deda, ćelava glava
  body2_035: ['body_008', 'family_005', 'family_006', 'family_011'], // Kovrdžav: kovrdžava kosa, kovrdžav brat, kovrdžava sestra, kovrdžavo dete
  body2_036: ['wellbeing_022', 'life_027', 'life_028', 'family_011'], // Pegav: pegavo lice, pegava devojka, pegav momak, pegavo dete
  // Bradat yalnız erkeğe ve yüze uyar; dişil isim yok, tek cinsle sıfat eki sınanamaz (Slavan gibi): sorulmaz.
  body2_037: [], // Bradat
  body2_038: ['body2_001', 'body_002', 'body_003', 'life_028'], // Mišićav: mišićavo telo, mišićava ruka / noga, mišićav momak
  // 3 Aralık: feelings2. Huy sıfatları; bebeğe hiçbiri (huy yok), baka / deda'ya genç yetişkin sıfatları (hırslı, kendinden emin, tutkulu) gitmez.
  feelings2_022: WITH_CHILD, // Radoznao: radoznao brat, radoznala sestra, radoznalo dete
  feelings2_023: ADULTS, // Skroman
  feelings2_024: WITH_CHILD, // Uporan
  feelings2_025: YOUNGER_ADULTS, // Ambiciozan
  feelings2_026: WITH_CHILD, // Pristojan: pristojno dete
  feelings2_027: WITH_CHILD, // Hvalisav
  feelings2_028: ADULTS, // Škrt
  feelings2_029: ADULTS, // Zahvalan
  feelings2_030: WITH_CHILD, // Osetljiv
  feelings2_032: YOUNGER_ADULTS, // Strastven
  feelings2_033: ['family_011', 'family_007', 'family_008', 'family_005', 'family_006'], // Razmažen: razmaženo dete, razmažen sin, razmažena ćerka ("razmažena baka" değil)
  feelings2_034: YOUNGER_ADULTS, // Samouveren
  feelings2_035: ADULTS, // Sumnjičav
  feelings2_036: ADULTS, // Očajan
  hobbies_042: WITH_CHILD, // Spretan: spretna baka, spretno dete (3 Aralık)
  // 3 Aralık: family2. Elle: usvojen yalnız evlat (sin, ćerka, dete); stariji / mlađi kardeş ve evlat; pokojni yetişkin aile (pokojno dete söylenmez).
  family2_039: ['family_007', 'family_008', 'family_011'], // Usvojen: usvojeni sin, usvojena ćerka, usvojeno dete
  family2_040: ['family_005', 'family_006', 'family_007', 'family_008', 'family_011'], // Stariji: stariji brat, starija sestra, starije dete
  family2_041: ['family_005', 'family_006', 'family_007', 'family_008', 'family_011'], // Mlađi: mlađi brat, mlađa sestra, mlađe dete
  family2_042: ['family_003', 'family_002', 'family_013', 'family_012', 'family_009'], // Pokojni: pokojni otac / deda / muž, pokojna majka / baka
  // 3 Aralık: jobsearch. İş ilanı sıfatları çalışan kişilere: kandidat, radnik, kolega, vozač, profesor, sekretarica, službenica, konobarica.
  ...Object.fromEntries(['028', '029', '030', '031', '032', '033', '034', '035'].map((n) => [`jobsearch_${n}`, JOB_PEOPLE])),
  // 3 Aralık: officialdom. Punoletan yalnız çocuk ve kardeşler (reşit olan).
  officialdom_031: ['family_005', 'family_006', 'family_007', 'family_008'], // Punoletan: punoletan brat / sin, punoletna sestra / ćerka
};

/** Sıfatın elle seçilmiş isimleri (wordId); yoksa türün havuzu kullanılır. Boş liste: sıfat soruya girmez. */
export function adjectiveNounIds(wordId: string): readonly string[] | undefined {
  return THING_NOUNS[wordId] ?? PERSON_NOUNS[wordId];
}

const ADJECTIVES: Record<string, AdjectiveSpec> = {
  adjectives_001: { kind: 'thing' }, // Veliki
  adjectives_002: { kind: 'thing' }, // Mali
  adjectives_003: { kind: 'thing' }, // Dobar
  adjectives_004: { kind: 'thing' }, // Loš
  adjectives_005: { kind: 'thing' }, // Nov
  adjectives_006: { kind: 'thing' }, // Star
  adjectives_007: { kind: 'thing' }, // Lep
  adjectives_008: { kind: 'person' }, // Mlad
  adjectives_009: {
    kind: 'temperature',
    irregular: {
      f: 'topla',
      n: 'toplo',
      noteTr: 'Eril biçimdeki -ao, öteki biçimlerde -l- olur: topao → topla, toplo. (Kelime sonundaki l eril tekilde o\'ya dönmüş.)',
      noteEn: 'The masculine -ao becomes -l- in the other forms: topao → topla, toplo. (The final l turned into o in the masculine.)',
    },
  },
  adjectives_010: { kind: 'temperature' }, // Hladan
  adjectives_011: { kind: 'weight' }, // Lak
  adjectives_012: {
    kind: 'weight',
    irregular: {
      f: 'teška',
      n: 'teško',
      noteTr: 'Kayan a düşünce ž ile k yan yana gelir ve ž sertleşip š olur: težak → teška, teško.',
      noteEn: 'When the a drops, ž meets k and hardens to š: težak → teška, teško.',
    },
  },
  adjectives_013: { kind: 'speed' }, // Brz
  adjectives_014: { kind: 'speed' }, // Spor
  adjectives_015: { kind: 'person' }, // Srećan
  adjectives_016: { kind: 'person' }, // Umoran
  adjectives_017: { kind: 'person' }, // Gladan
  adjectives_018: { kind: 'person' }, // Žedan
  adjectives_020: { kind: 'color' }, // Crven
  adjectives_021: { kind: 'color' }, // Plav
  adjectives_022: { kind: 'color' }, // Zelen
  adjectives_023: {
    kind: 'color',
    irregular: {
      f: 'bela',
      n: 'belo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: beo → bela, belo (topao gibi).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: beo → bela, belo (like topao).',
    },
  },
  adjectives_024: { kind: 'color' }, // Crn
  adjectives_025: { kind: 'color' }, // Narandžast (26 Kasım, D1)
  adjectives_026: { kind: 'color' }, // Ljubičast (26 Kasım, D1)
  // ---- 3. madde, 2. parti: "Nitelikler" (qualities_001-050) ----
  qualities_001: { kind: 'size' }, // Visok
  qualities_002: {
    kind: 'size',
    irregular: {
      f: 'niska',
      n: 'nisko',
      noteTr: 'Kayan a düşünce z ile k yan yana gelir ve z sertleşip s olur: nizak → niska, nisko.',
      noteEn: 'When the a drops, z meets k and hardens to s: nizak → niska, nisko.',
    },
  },
  qualities_003: { kind: 'size' }, // Dug
  qualities_004: { kind: 'size' }, // Kratak
  qualities_005: { kind: 'size' }, // Širok
  qualities_006: {
    kind: 'size',
    irregular: {
      f: 'uska',
      n: 'usko',
      noteTr: 'Kayan a düşünce z ile k yan yana gelir ve z sertleşip s olur: uzak → uska, usko (nizak gibi).',
      noteEn: 'When the a drops, z meets k and hardens to s: uzak → uska, usko (like nizak).',
    },
  },
  qualities_007: {
    kind: 'size',
    irregular: {
      f: 'debela',
      n: 'debelo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: debeo → debela, debelo (beo gibi).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: debeo → debela, debelo (like beo).',
    },
  },
  qualities_008: { kind: 'size' }, // Tanak
  qualities_009: { kind: 'person' }, // Mršav
  qualities_010: { kind: 'person' }, // Jak
  qualities_011: { kind: 'person' }, // Slab
  qualities_012: { kind: 'person' }, // Bogat
  qualities_013: { kind: 'person' }, // Siromašan
  qualities_014: { kind: 'thing' }, // Čist
  qualities_015: { kind: 'thing' }, // Prljav
  qualities_016: { kind: 'thing' }, // Pun
  qualities_017: { kind: 'thing' }, // Prazan
  qualities_018: { kind: 'thing' }, // Otvoren
  qualities_019: { kind: 'thing' }, // Zatvoren
  qualities_020: { kind: 'thing' }, // Važan
  qualities_021: { kind: 'thing' }, // Zanimljiv
  qualities_022: { kind: 'thing' }, // Dosadan
  qualities_023: { kind: 'person' }, // Tužan
  qualities_024: { kind: 'person' }, // Ljut
  qualities_025: { kind: 'person' }, // Miran
  qualities_026: { kind: 'person' }, // Zauzet
  qualities_027: { kind: 'thing' }, // Slobodan
  qualities_028: { kind: 'person' }, // Zdrav
  qualities_029: { kind: 'person' }, // Ljubazan
  qualities_030: { kind: 'person' }, // Pametan
  qualities_031: { kind: 'person' }, // Vredan
  qualities_032: { kind: 'person' }, // Hrabar
  qualities_033: { kind: 'sound' }, // Glasan
  qualities_034: { kind: 'sound' }, // Tih
  qualities_035: { kind: 'weight' }, // Mek
  qualities_036: { kind: 'weight' }, // Tvrd
  qualities_037: {
    kind: 'taste',
    irregular: {
      f: 'slatka',
      n: 'slatko',
      noteTr: 'Kayan a düşünce d ile k yan yana gelir ve d sertleşip t olur: sladak → slatka, slatko.',
      noteEn: 'When the a drops, d meets k and hardens to t: sladak → slatka, slatko.',
    },
  },
  qualities_038: {
    kind: 'taste',
    irregular: {
      f: 'kisela',
      n: 'kiselo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: kiseo → kisela, kiselo (kiselo mleko: yoğurt).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: kiseo → kisela, kiselo (kiselo mleko: yoghurt).',
    },
  },
  qualities_039: { kind: 'taste' }, // Gorak
  qualities_040: { kind: 'taste' }, // Slan
  qualities_041: { kind: 'taste' }, // Svež
  qualities_042: { kind: 'thing' }, // Isti
  qualities_043: { kind: 'thing' }, // Drugačiji
  qualities_044: { kind: 'thing' }, // Moderan
  qualities_045: { kind: 'thing' }, // Poznat
  qualities_046: { kind: 'color' }, // Žut
  qualities_047: { kind: 'color' }, // Siv
  qualities_048: { kind: 'color' }, // Taman
  qualities_049: {
    kind: 'color',
    irregular: {
      f: 'svetla',
      n: 'svetlo',
      noteTr: 'Eril biçimdeki -ao, öteki biçimlerde -l- olur: svetao → svetla, svetlo (topao gibi).',
      noteEn: 'The masculine -ao becomes -l- in the other forms: svetao → svetla, svetlo (like topao).',
    },
  },
  qualities_050: { kind: 'weight' }, // Mokar
  qualities_051: { kind: 'person' }, // Zgodan (D1)
  qualities_052: { kind: 'person' }, // Pošten (D1)
  qualities_053: { kind: 'person' }, // Sposoban (D1)
  // 23 Kasım: descriptions kategorisi
  descriptions_001: { kind: 'person' }, // Uspešan
  descriptions_002: { kind: 'person' }, // Zavisan
  descriptions_003: { kind: 'thing' }, // Udoban
  descriptions_004: {
    kind: 'thing',
    irregular: {
      f: 'prostrana',
      n: 'prostrano',
      noteTr: 'Her -an kayan a değildir: prostran → prostrana, prostrano (*prostrna olmaz). Sözlükten öğrenilir.',
      noteEn: 'Not every -an has a fleeting a: prostran → prostrana, prostrano (not *prostrna). Learn it from the dictionary.',
    },
  },
  descriptions_005: { kind: 'thing' }, // Mračan
  descriptions_006: { kind: 'person' }, // Uredan
  descriptions_007: { kind: 'person' }, // Neuredan
  descriptions_008: { kind: 'thing' }, // Drven
  descriptions_009: { kind: 'thing' }, // Staklen
  descriptions_010: { kind: 'person' }, // Siguran
  descriptions_011: { kind: 'person' }, // Spreman
  descriptions_012: { kind: 'person' }, // Zadovoljan
  descriptions_013: { kind: 'person' }, // Nervozan
  descriptions_014: { kind: 'person' }, // Ponosan
  descriptions_015: { kind: 'person' }, // Zaljubljen
  descriptions_016: { kind: 'person' }, // Usamljen
  descriptions_017: { kind: 'person' }, // Zaposlen
  descriptions_018: { kind: 'thing' }, // Poseban
  descriptions_019: { kind: 'thing' }, // Običan
  descriptions_020: { kind: 'thing' }, // Jednostavan
  descriptions_021: { kind: 'color' }, // Šaren
  descriptions_022: { kind: 'thing' }, // Tačan
  descriptions_023: { kind: 'thing' }, // Pogrešan
  descriptions_024: { kind: 'thing' }, // Prijatan
  descriptions_025: { kind: 'thing' }, // Opasan
  descriptions_026: { kind: 'thing' }, // Bezbedan
  descriptions_027: { kind: 'thing' }, // Jeftin
  descriptions_028: { kind: 'thing' }, // Skup
  descriptions_029: { kind: 'thing' }, // Svilen
  descriptions_030: { kind: 'thing' }, // Vunen
  descriptions_031: { kind: 'thing' }, // Poslednji
  descriptions_032: { kind: 'thing' }, // Sledeći
  descriptions_033: { kind: 'thing' }, // Prošli
  descriptions_034: { kind: 'thing' }, // Praznični
  descriptions_035: { kind: 'thing' }, // Dečji
  descriptions_036: { kind: 'thing' }, // Kućni
  // 30 Kasım: sıra sayıları; hepsi kurala uyar (prva / prvo, treća / treće yumuşak gövde).
  counting_021: { kind: 'thing' }, // Prvi
  counting_022: { kind: 'thing' }, // Drugi
  counting_023: { kind: 'thing' }, // Treći
  counting_024: { kind: 'thing' }, // Četvrti
  counting_025: { kind: 'thing' }, // Peti
  counting_026: { kind: 'thing' }, // Šesti
  counting_027: { kind: 'thing' }, // Sedmi
  counting_028: { kind: 'thing' }, // Osmi
  counting_029: { kind: 'thing' }, // Deveti
  counting_030: { kind: 'thing' }, // Deseti
  descriptions_037: {
    kind: 'person',
    irregular: {
      f: 'odrasla',
      n: 'odraslo',
      noteTr: 'Eril biçimdeki -ao, öteki biçimlerde -l- olur: odrastao → odrasla, odraslo (topao gibi).',
      noteEn: 'The masculine -ao becomes -l- in the other forms: odrastao → odrasla, odraslo (like topao).',
    },
  },
  descriptions_038: {
    kind: 'person',
    irregular: {
      f: 'vesela',
      n: 'veselo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: veseo → vesela, veselo (debeo gibi).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: veseo → vesela, veselo (like debeo).',
    },
  },
  descriptions_039: { kind: 'thing' }, // Divan
  descriptions_040: { kind: 'thing' }, // Strašan
  descriptions_041: { kind: 'thing' }, // Čudan
  descriptions_042: { kind: 'person' }, // Slavan
  descriptions_043: {
    kind: 'person',
    irregular: {
      f: 'radosna',
      n: 'radosno',
      noteTr: 'Kayan a düşünce üç ünsüz yan yana gelir ve t düşer: radostan → radosna, radosno.',
      noteEn: 'When the a drops, three consonants meet and the t drops: radostan → radosna, radosno.',
    },
  },
  descriptions_044: { kind: 'thing' }, // Suv
  descriptions_045: { kind: 'thing' }, // Oštar
  descriptions_046: {
    kind: 'size',
    irregular: {
      f: 'okrugla',
      n: 'okruglo',
      noteTr: 'Eril biçimdeki -ao, öteki biçimlerde -l- olur: okrugao → okrugla, okruglo.',
      noteEn: 'The masculine -ao becomes -l- in the other forms: okrugao → okrugla, okruglo.',
    },
  },
  descriptions_047: {
    kind: 'thing',
    irregular: {
      f: 'cela',
      n: 'celo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: ceo → cela, celo (ceo dan, cela noć, celo selo).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: ceo → cela, celo (ceo dan, cela noć, celo selo).',
    },
  },
  descriptions_048: { kind: 'taste' }, // Ukusan
  descriptions_049: {
    kind: 'thing',
    irregular: {
      f: 'korisna',
      n: 'korisno',
      noteTr: 'Kayan a düşünce t düşer: koristan → korisna, korisno (radostan gibi).',
      noteEn: 'When the a drops, the t drops too: koristan → korisna, korisno (like radostan).',
    },
  },
  descriptions_050: { kind: 'person' }, // Lenj
  descriptions_051: { kind: 'thing' }, // Lažan (D1)
  // 25 Kasım: errands. Hitan, besplatan kuralla (kayan a: hitna, besplatna); lični, važeći -i'li biçim (prošli, sledeći gibi).
  errands_046: { kind: 'thing' }, // Hitan
  errands_047: { kind: 'thing' }, // Lični
  errands_048: { kind: 'thing' }, // Važeći
  errands_049: { kind: 'thing' }, // Besplatan
  // 26 Kasım: feelings sıfatları (hepsi insan niteler).
  feelings_021: { kind: 'person' }, // Zabrinut
  feelings_022: { kind: 'person' }, // Iznenađen
  feelings_023: { kind: 'person' }, // Uplašen
  feelings_024: {
    kind: 'person',
    irregular: {
      f: 'razočarana',
      n: 'razočarano',
      noteTr: 'Sıfat-fiil (razočarati → razočaran): a düşmez, razočarana, razočarano. -an ile biten sıfatların çoğundan farklı (srdačan → srdačna).',
      noteEn: 'A participle (razočarati → razočaran): the a stays, razočarana, razočarano. Unlike most adjectives in -an (srdačan → srdačna).',
    },
  }, // Razočaran
  feelings_025: { kind: 'person' }, // Zbunjen
  feelings_026: { kind: 'person' }, // Opušten
  feelings_027: { kind: 'person' }, // Uzbuđen
  feelings_028: { kind: 'person' }, // Ljubomoran
  feelings_029: { kind: 'person' }, // Stidljiv
  feelings_030: { kind: 'person' }, // Nestrpljiv
  feelings_031: { kind: 'person' }, // Smiren
  feelings_032: {
    kind: 'person',
    irregular: {
      f: 'pospana',
      n: 'pospano',
      noteTr: 'a düşmez: pospan, pospana, pospano (prostran gibi). Ozbiljan → ozbiljna ile karıştırma.',
      noteEn: 'The a stays: pospan, pospana, pospano (like prostran). Do not mix it up with ozbiljan → ozbiljna.',
    },
  }, // Pospan
  feelings_033: { kind: 'person' }, // Srdačan
  feelings_034: { kind: 'person' }, // Iskren
  feelings_035: { kind: 'person' }, // Ozbiljan
  feelings_051: { kind: 'person' }, // Uznemiren (D1)
  feelings_052: { kind: 'person' }, // Povređen (D1)
  feelings_053: { kind: 'person' }, // Odmoran (D1)
  feelings_054: { kind: 'person' }, // Strpljiv (D1)
  feelings_055: { kind: 'person' }, // Druželjubiv (D1)
  feelings_056: { kind: 'person' }, // Tvrdoglav (D1)
  feelings_057: { kind: 'person' }, // Velikodušan (D1)
  // 26 Kasım: directions. Glavni, gradski -i'li biçim (lični gibi); direktan, prometan kayan a ile kuralla (direktna, prometna).
  directions_037: { kind: 'thing' }, // Glavni
  directions_038: { kind: 'thing' }, // Gradski
  directions_039: { kind: 'thing' }, // Direktan
  directions_040: { kind: 'thing' }, // Prometan
  // 26 Kasım: routine. Hepsi -i'li biçim (glavni gibi); jutarnji / večernji yumuşak gövde: orta cins -e (jutarnje, večernje).
  routine_033: { kind: 'thing' }, // Jutarnji
  routine_034: { kind: 'thing' }, // Večernji
  routine_035: { kind: 'thing' }, // Noćni
  routine_036: { kind: 'thing' }, // Svakodnevni
  routine_037: { kind: 'thing' }, // Radni
  // 27 Kasım: work. Kayan a kuralla (stalna, odgovorna, stručna, profesionalna, zahtevna); privremen, nezaposlen a'sız; poslovni, prekovremeni -i'li biçim.
  work_036: { kind: 'thing' }, // Stalan
  work_037: { kind: 'thing' }, // Privremen
  work_038: { kind: 'person' }, // Odgovoran
  work_039: { kind: 'person' }, // Stručan
  work_040: { kind: 'person' }, // Profesionalan
  work_041: { kind: 'person' }, // Nezaposlen
  work_042: { kind: 'thing' }, // Poslovni
  work_043: { kind: 'thing' }, // Prekovremeni
  work_044: { kind: 'thing' }, // Zahtevan
  // 28 Kasım: education. Kayan a kuralla (odlična, obavezna); izborni, pismeni, usmeni, školski, studentski -i'li biçim.
  education_039: { kind: 'thing' }, // Odličan
  education_040: { kind: 'thing' }, // Obavezan
  education_041: { kind: 'thing' }, // Izborni
  education_042: { kind: 'thing' }, // Pismeni
  education_043: { kind: 'thing' }, // Usmeni
  education_044: { kind: 'thing' }, // Školski
  education_045: { kind: 'thing' }, // Studentski
  // 28 Kasım: media. Kayan a kuralla (popularna, aktuelna, zvanična); lokalni, svetski, javni -i'li biçim.
  media_041: { kind: 'thing' }, // Popularan
  media_042: { kind: 'thing' }, // Aktuelan
  media_043: { kind: 'thing' }, // Lokalni
  media_044: { kind: 'thing' }, // Svetski
  media_045: { kind: 'thing' }, // Javni
  media_046: { kind: 'thing' }, // Zvaničan
  // 28 Kasım: relationships. Kayan a kuralla (verna, sebična, nežna); razveden -en'de a yok (razvedena); zajednički, ljubavni -i'li biçim.
  relationships_041: { kind: 'person' }, // Veran
  relationships_042: { kind: 'person' }, // Grub
  relationships_043: { kind: 'person' }, // Sebičan
  relationships_044: { kind: 'person' }, // Nežan
  relationships_045: { kind: 'person' }, // Razveden
  relationships_046: { kind: 'thing' }, // Zajednički
  relationships_047: { kind: 'thing' }, // Ljubavni
  // 28 Kasım: sport. Kayan a kuralla (aktivna); izdržljiv, nerešen a'sız (izdržljiva, nerešena); sportski, fizički, olimpijski, timski -i'li biçim.
  sport_041: { kind: 'thing' }, // Sportski
  sport_042: { kind: 'thing' }, // Fizički
  sport_043: { kind: 'person' }, // Aktivan
  sport_044: { kind: 'person' }, // Izdržljiv
  sport_045: { kind: 'thing' }, // Olimpijski
  sport_046: { kind: 'thing' }, // Timski
  sport_047: { kind: 'thing' }, // Nerešen
  // 28 Kasım: environment. Kayan a kuralla (prirodna); zagađen, zaštićen, obnovljiv a'sız; divlji gövdesi -j: nötr divlje (kuralla).
  environment_041: { kind: 'thing' }, // Ekološki
  environment_042: { kind: 'thing' }, // Zagađen
  environment_043: { kind: 'thing' }, // Organski
  environment_044: { kind: 'thing' }, // Obnovljiv
  environment_045: { kind: 'thing' }, // Prirodan
  environment_046: { kind: 'thing' }, // Divlji
  environment_047: { kind: 'thing' }, // Zaštićen
  // 29 Kasım: celebrations. tradicionalan kayan a kuralla (tradicionalna); svečan'da a kaymaz (istisna, prostran gibi); -šnji gövdesi yumuşak: nötr uskršnje, novogodišnje.
  celebrations_041: {
    kind: 'thing',
    irregular: {
      f: 'svečana',
      n: 'svečano',
      noteTr: 'Her -an kayan a değildir: svečan → svečana, svečano (*svečna olmaz; prostran gibi). Sözlükten öğrenilir.',
      noteEn: 'Not every -an has a fleeting a: svečan → svečana, svečano (not *svečna; like prostran). Learn it from the dictionary.',
    },
  }, // Svečan
  celebrations_042: { kind: 'thing' }, // Božićni
  celebrations_043: { kind: 'thing' }, // Uskršnji
  celebrations_044: { kind: 'thing' }, // Novogodišnji
  celebrations_045: { kind: 'thing' }, // Rođendanski
  celebrations_046: { kind: 'thing' }, // Tradicionalan
  // 29 Kasım: abstract. Hepsi kuralla: moguć / nemoguć yumuşak ć → nötr -e (moguće); jasan, konkretan, apstraktan, sličan kayan a (jasna, slična).
  abstract_041: { kind: 'thing' }, // Moguć
  abstract_042: { kind: 'thing' }, // Nemoguć
  abstract_043: { kind: 'thing' }, // Jasan
  abstract_044: { kind: 'thing' }, // Konkretan
  abstract_045: { kind: 'thing' }, // Apstraktan
  abstract_046: { kind: 'thing' }, // Sličan  // 29 Kasım: cooking. kuvan'da a kaymaz (istisna: kural -van'ı kayan a sanıp *kuvna verirdi); pečen, pržen -en, sirov, hrskav, mlak (tek hece) kuralla;
  // domaći sözlükte -i ile: gövde domać-, nötr -e (domaće).
  cooking_039: {
    kind: 'thing',
    irregular: {
      f: 'kuvana',
      n: 'kuvano',
      noteTr: 'Her -an kayan a değildir: kuvan → kuvana, kuvano (*kuvna olmaz; kuvati fiilinin ortacı). Pečen, pržen gibi.',
      noteEn: 'Not every -an has a fleeting a: kuvan → kuvana, kuvano (not *kuvna; it is the participle of kuvati). Like pečen, pržen.',
    },
  }, // Kuvan
  cooking_040: { kind: 'thing' }, // Pečen
  cooking_041: { kind: 'thing' }, // Pržen
  cooking_042: { kind: 'thing' }, // Sirov
  cooking_043: { kind: 'thing' }, // Mlak
  cooking_044: { kind: 'thing' }, // Hrskav
  cooking_045: { kind: 'thing' }, // Domaći
  // 29 Kasım: shopping2. Hepsi kuralla: -an kayan a (povoljna, polovna, tesna, kvalitetna, elegantna), -en ortaç a'sız (snižena, ograničena).
  shopping2_035: { kind: 'thing' }, // Snižen
  shopping2_036: { kind: 'thing' }, // Povoljan
  shopping2_037: { kind: 'thing' }, // Polovan
  shopping2_038: { kind: 'thing' }, // Tesan
  shopping2_039: { kind: 'thing' }, // Kvalitetan
  shopping2_040: { kind: 'thing' }, // Elegantan
  shopping2_041: { kind: 'thing' }, // Ograničen
  // 29 Kasım: internet. bežičan, dostupan kuralla (kayan a: bežična, dostupna); digitalni, mobilni -i'li biçim (lokalni gibi).
  internet_037: { kind: 'thing' }, // Bežičan
  internet_038: { kind: 'thing' }, // Dostupan
  internet_039: {
    kind: 'thing',
    irregular: {
      f: 'zaključana',
      n: 'zaključano',
      noteTr: 'Her -an kayan a değildir: zaključan → zaključana, zaključano (*zaključna olmaz; zaključati fiilinin ortacı). Kuvan gibi.',
      noteEn: 'Not every -an has a fleeting a: zaključan → zaključana, zaključano (not *zaključna; it is the participle of zaključati). Like kuvan.',
    },
  },
  internet_040: { kind: 'thing' }, // Digitalni
  internet_041: { kind: 'thing' }, // Mobilni
  // 30 Kasım: culture. klasičan kuralla (kayan a: klasična); savremen -en (savremena); muzički, umetnički, kulturni, narodni -i'li biçim.
  // talentovan alınmadı: sposoban "Yetenekli" ile çeviri çakışıyor (iki doğru şık).
  culture_044: { kind: 'thing' }, // Muzički
  culture_045: { kind: 'thing' }, // Klasičan
  culture_046: { kind: 'thing' }, // Savremen
  culture_047: { kind: 'thing' }, // Umetnički
  culture_048: { kind: 'thing' }, // Kulturni
  culture_049: { kind: 'thing' }, // Narodni
  // 30 Kasım: health2. hroničan, zarazan, bolan kuralla (kayan a: hronična, zarazna, bolna); zdravstveni -i'li biçim.
  // alergičan alınmadı: kişiyle kurulur ("alergičan sam na…"), elle seçilecek doğal isim öbeği yok.
  health2_044: { kind: 'thing' }, // Hroničan
  health2_045: { kind: 'thing' }, // Zarazan
  health2_046: { kind: 'thing' }, // Bolan
  health2_047: { kind: 'thing' }, // Zdravstveni
  // 30 Kasım: travel2. Dördü de -i'li biçim (međunarodni, putni, planinski, primorski), kısa biçim yok.
  travel2_040: { kind: 'thing' }, // Međunarodni
  travel2_041: { kind: 'thing' }, // Putni
  travel2_042: { kind: 'thing' }, // Planinski
  travel2_043: { kind: 'thing' }, // Primorski
  // 2 Aralık: body2. Beşi de kuralla (ćelava, kovrdžava, pegava, bradata, mišićava); isim listeleri elle (PERSON_NOUNS).
  body2_034: { kind: 'person' }, // Ćelav
  body2_035: { kind: 'person' }, // Kovrdžav
  body2_036: { kind: 'person' }, // Pegav
  body2_037: { kind: 'person' }, // Bradat
  body2_038: { kind: 'person' }, // Mišićav
  // 3 Aralık: feelings2. Kayan a kuraldan (skromna, uporna, ambiciozna, pristojna, zahvalna, smešna, očajna); -en'liler düz (strastvena, razmažena, samouverena).
  feelings2_022: {
    kind: 'person',
    irregular: {
      f: 'radoznala',
      n: 'radoznalo',
      noteTr: 'Sondaki -o aslında bir -l: radoznao → radoznala, radoznalo (veseo → vesela, topao → topla gibi).',
      noteEn: 'The final -o is really an -l: radoznao → radoznala, radoznalo (like veseo → vesela and topao → topla).',
    },
  }, // Radoznao
  feelings2_023: { kind: 'person' }, // Skroman
  feelings2_024: { kind: 'person' }, // Uporan
  feelings2_025: { kind: 'person' }, // Ambiciozan
  feelings2_026: { kind: 'person' }, // Pristojan
  feelings2_027: { kind: 'person' }, // Hvalisav
  feelings2_028: { kind: 'person' }, // Škrt
  feelings2_029: { kind: 'person' }, // Zahvalan
  feelings2_030: { kind: 'person' }, // Osetljiv
  feelings2_031: { kind: 'thing' }, // Smešan
  feelings2_032: { kind: 'person' }, // Strastven
  feelings2_033: { kind: 'person' }, // Razmažen
  feelings2_034: { kind: 'person' }, // Samouveren
  feelings2_035: { kind: 'person' }, // Sumnjičav
  feelings2_036: { kind: 'person' }, // Očajan
  feelings2_037: { kind: 'thing' }, // Glup
  // 3 Aralık: chores. Kayan a kuraldan (vlažna, mirisna); izgužvan ve ispeglan sıfat-fiil, a düşmez (istisna).
  chores_028: { kind: 'thing' }, // Lepljiv
  chores_029: { kind: 'thing' }, // Blistav
  chores_030: { kind: 'thing' }, // Vlažan
  chores_031: { kind: 'thing' }, // Prašnjav
  chores_032: {
    kind: 'thing',
    irregular: {
      f: 'izgužvana',
      n: 'izgužvano',
      noteTr: 'Sıfat-fiil (izgužvati → izgužvan): a düşmez, izgužvana, izgužvano (razočaran gibi).',
      noteEn: 'A participle (izgužvati → izgužvan): the a stays, izgužvana, izgužvano (like razočaran).',
    },
  }, // Izgužvan
  chores_033: {
    kind: 'thing',
    irregular: {
      f: 'ispeglana',
      n: 'ispeglano',
      noteTr: 'Sıfat-fiil (ispeglati → ispeglan): a düşmez, ispeglana, ispeglano (razočaran gibi).',
      noteEn: 'A participle (ispeglati → ispeglan): the a stays, ispeglana, ispeglano (like razočaran).',
    },
  }, // Ispeglan
  chores_034: { kind: 'thing' }, // Smrdljiv
  chores_035: { kind: 'thing' }, // Mirisan
  // 3 Aralık: jobsearch. Kayan a kuraldan (iskusna, fleksibilna, kreativna, komunikativna); sıfat-fiiller a'yı korur (istisna).
  jobsearch_028: { kind: 'person' }, // Iskusan
  jobsearch_029: {
    kind: 'person',
    irregular: {
      f: 'pouzdana',
      n: 'pouzdano',
      noteTr: 'Sıfat-fiil (pouzdati se → pouzdan): a düşmez, pouzdana, pouzdano (razočaran gibi).',
      noteEn: 'A participle (pouzdati se → pouzdan): the a stays, pouzdana, pouzdano (like razočaran).',
    },
  }, // Pouzdan
  jobsearch_030: {
    kind: 'person',
    irregular: {
      f: 'kvalifikovana',
      n: 'kvalifikovano',
      noteTr: 'Sıfat-fiil (kvalifikovati → kvalifikovan): a düşmez, kvalifikovana, kvalifikovano (razočaran gibi).',
      noteEn: 'A participle (kvalifikovati → kvalifikovan): the a stays, kvalifikovana, kvalifikovano (like razočaran).',
    },
  }, // Kvalifikovan
  jobsearch_031: { kind: 'person' }, // Fleksibilan
  jobsearch_032: {
    kind: 'person',
    irregular: {
      f: 'motivisana',
      n: 'motivisano',
      noteTr: 'Sıfat-fiil (motivisati → motivisan): a düşmez, motivisana, motivisano (razočaran gibi).',
      noteEn: 'A participle (motivisati → motivisan): the a stays, motivisana, motivisano (like razočaran).',
    },
  }, // Motivisan
  jobsearch_033: {
    kind: 'person',
    irregular: {
      f: 'organizovana',
      n: 'organizovano',
      noteTr: 'Sıfat-fiil (organizovati → organizovan): a düşmez, organizovana, organizovano (razočaran gibi).',
      noteEn: 'A participle (organizovati → organizovan): the a stays, organizovana, organizovano (like razočaran).',
    },
  }, // Organizovan
  jobsearch_034: { kind: 'person' }, // Kreativan
  jobsearch_035: { kind: 'person' }, // Komunikativan
  // 3 Aralık: officialdom. Kayan a kuraldan (punoletna, nadležna); istekao -o → -l- (istisna).
  officialdom_026: { kind: 'thing' }, // Nevažeći
  officialdom_027: { kind: 'thing' }, // Overen
  officialdom_028: {
    kind: 'thing',
    irregular: {
      f: 'istekla',
      n: 'isteklo',
      noteTr: 'Geçmiş zaman ortacından sıfat (isteći → istekao): sondaki -ao düşer, istekla, isteklo (pekao → pekla gibi).',
      noteEn: 'An adjective from the past participle (isteći → istekao): the final -ao drops, istekla, isteklo (like pekao → pekla).',
    },
  }, // Istekao
  officialdom_029: { kind: 'thing' }, // Nepotpun
  officialdom_030: { kind: 'thing' }, // Birokratski
  officialdom_031: { kind: 'person' }, // Punoletan
  officialdom_032: { kind: 'thing' }, // Nadležan
  officialdom_033: { kind: 'thing' }, // Strani
  // 3 Aralık: city2. Hepsi kuraldan: neravna (kayan a), zakrčena / osvetljena (-en düz), komunalna / stambena (-i).
  city2_030: { kind: 'thing' }, // Komunalni
  city2_031: { kind: 'thing' }, // Zakrčen
  city2_032: { kind: 'thing' }, // Osvetljen
  city2_033: { kind: 'thing' }, // Neravan
  city2_034: { kind: 'thing' }, // Stambeni
  // 3 Aralık: nature2. Hepsi kuraldan: plitka, plodna, ravna (kayan a); strm sesli harfsiz (strma); dubok düz (duboka).
  nature2_029: { kind: 'thing' }, // Stenovit
  nature2_030: { kind: 'thing' }, // Peskovit
  nature2_031: { kind: 'thing' }, // Strm
  nature2_032: { kind: 'thing' }, // Ravan
  nature2_033: { kind: 'thing' }, // Dubok
  nature2_034: { kind: 'thing' }, // Plitak
  nature2_035: { kind: 'thing' }, // Tropski
  nature2_036: { kind: 'thing' }, // Plodan
  nature2_037: { kind: 'thing' }, // Šumovit
  // 3 Aralık: hobbies. Hepsi kuraldan: zabavna, spretna (kayan a); šahovski, amaterski, omiljeni belirli -i.
  hobbies_038: { kind: 'thing' }, // Šahovski
  hobbies_039: { kind: 'thing' }, // Amaterski
  hobbies_040: { kind: 'thing' }, // Omiljeni
  hobbies_041: { kind: 'thing' }, // Zabavan
  hobbies_042: { kind: 'person' }, // Spretan
  // 3 Aralık: family2. Hepsi kuraldan: porodični, stariji, mlađi, pokojni belirli -i (starije, mlađe: j / đ yumuşak → -e); usvojen düz.
  family2_038: { kind: 'thing' }, // Porodični
  family2_039: { kind: 'person' }, // Usvojen
  family2_040: { kind: 'person' }, // Stariji
  family2_041: { kind: 'person' }, // Mlađi
  family2_042: { kind: 'person' }, // Pokojni
  // 3 Aralık: home2. Hepsi kuraldan: pokvaren -en (kayan a yok), vodootporan kayan a (vodootporna), labav düz; električni, metalni belirli -i.
  home2_036: { kind: 'thing' }, // Pokvaren
  home2_037: { kind: 'thing' }, // Labav
  home2_038: { kind: 'thing' }, // Vodootporan
  home2_039: { kind: 'thing' }, // Električni
  home2_040: { kind: 'thing' }, // Metalni
  // 3 Aralık: food3. dimljen, začinjen -en düz; mastan düzensiz: t düşer (masna, masno).
  food3_023: { kind: 'thing' }, // Dimljen
  food3_024: {
    kind: 'thing',
    irregular: {
      f: 'masna',
      n: 'masno',
      noteTr: 'Kayan a düşünce st + n → sn olur, t düşer: mastan → masna, masno (*mastna).',
      noteEn: 'When the fleeting a drops, st + n becomes sn and the t is lost: mastan → masna, masno (*mastna).',
    },
  },
  food3_025: { kind: 'thing' }, // Začinjen
  // 8 Aralık: comparison. blizak, redak, gladak: kayan a + ünsüz benzeşmesi.
  comparison_051: { kind: 'thing' }, // Dalek
  comparison_052: {
    kind: 'person',
    irregular: {
      f: 'bliska',
      n: 'blisko',
      noteTr: 'Kayan a düşünce z + k yan yana gelir ve z → s olur: blizak → bliska, blisko.',
      noteEn: 'When the fleeting a drops, z meets k and becomes s: blizak → bliska, blisko.',
    },
  }, // Blizak
  comparison_053: {
    kind: 'thing',
    irregular: {
      f: 'retka',
      n: 'retko',
      noteTr: 'Kayan a düşünce d + k yan yana gelir ve d → t olur: redak → retka, retko.',
      noteEn: 'When the fleeting a drops, d meets k and becomes t: redak → retka, retko.',
    },
  }, // Redak
  comparison_054: { kind: 'thing' }, // Čest
  comparison_055: { kind: 'thing' }, // Gust
  comparison_056: { kind: 'person' }, // Drag
  comparison_057: { kind: 'person' }, // Strog
  comparison_058: { kind: 'thing' }, // Krupan
  comparison_059: { kind: 'thing' }, // Sitan
  comparison_060: {
    kind: 'thing',
    irregular: {
      f: 'glatka',
      n: 'glatko',
      noteTr: 'Kayan a düşünce d + k yan yana gelir ve d → t olur: gladak → glatka, glatko.',
      noteEn: 'When the fleeting a drops, d meets k and becomes t: gladak → glatka, glatko.',
    },
  }, // Gladak
};

export function isAdjective(wordId: string): boolean {
  return wordId in ADJECTIVES;
}

export function adjectiveKind(wordId: string): AdjectiveNounKind | undefined {
  return ADJECTIVES[wordId]?.kind;
}

/** Sıfatın üç biçimi; sıfat değilse undefined. */
export function getAdjectiveForms(wordId: string, serbian: string): AdjectiveForms | undefined {
  const spec = ADJECTIVES[wordId];
  if (!spec) return undefined;
  return agreeAdjective(serbian, spec.irregular);
}

export interface AdjectiveException {
  noteTr: string;
  noteEn: string;
}

export function getAdjectiveException(wordId: string): AdjectiveException | undefined {
  return ADJECTIVES[wordId]?.irregular;
}

export const ADJECTIVE_IDS = Object.keys(ADJECTIVES);
export const ADJECTIVE_EXCEPTION_IDS = ADJECTIVE_IDS.filter((id) => ADJECTIVES[id].irregular);

// ---------------------------------------------------------------------------
// Çoğul uyum (36. ünite): elle yazılmış sıfat + isim çiftleri
// ---------------------------------------------------------------------------

/** Çoğul sıfat sorusunun hâli: yalın, akuzatif, datif-lokativ-instrumental (-im). */
export type AdjectivePluralCase = 'nominative' | 'accusative' | 'oblique';

/**
 * "___" sıfatın çoğulu, "{n}" ismin aynı hâldeki çoğulu (utils/plural'dan).
 * Çiftler elle seçildi: anlamca doğal ("zanimljive knjige", "prljave
 * tanjire") ve kalıplar yalnızca öğretilmiş fiil + edatlarla. Toplu ve ikil
 * çoğullar (deca, braća, oči, uši) YOK: deca / braća dişil tekil gibi uyum
 * alır (mala deca, Vidim malu decu), oči / uši dişil çoğul — ekranda ayrıca
 * gösterilir, soru kuralı karıştırmasın.
 */
export interface AdjectivePluralItem {
  template: string;
  adjectiveId: string;
  nounId: string;
  case: AdjectivePluralCase;
}

export const ADJECTIVE_PLURAL_ITEMS: AdjectivePluralItem[] = [
  { template: 'Ovo su ___ {n}.', adjectiveId: 'adjectives_005', nounId: 'objects_004', case: 'nominative' }, // novi telefoni
  { template: 'Ovo su ___ {n}.', adjectiveId: 'qualities_021', nounId: 'objects_003', case: 'nominative' }, // zanimljive knjige
  { template: 'Ovo su ___ {n}.', adjectiveId: 'qualities_041', nounId: 'food_016', case: 'nominative' }, // sveža jaja
  { template: 'Gde su ___ {n}?', adjectiveId: 'adjectives_020', nounId: 'objects_015', case: 'nominative' }, // crvene olovke
  { template: 'Ovo su ___ {n}.', adjectiveId: 'adjectives_007', nounId: 'places_002', case: 'nominative' }, // lepa sela
  { template: 'Ovo su ___ {n}.', adjectiveId: 'adjectives_022', nounId: 'food_019', case: 'nominative' }, // zelene jabuke
  { template: 'Ovo su ___ {n}.', adjectiveId: 'qualities_037', nounId: 'kitchen_024', case: 'nominative' }, // slatki kolači
  { template: 'Ovde su ___ {n}.', adjectiveId: 'adjectives_003', nounId: 'travel_011', case: 'nominative' }, // dobri hoteli
  { template: 'Gde su ___ {n}?', adjectiveId: 'qualities_014', nounId: 'restaurant_006', case: 'nominative' }, // čiste čaše
  { template: 'Ovo su ___ {n}.', adjectiveId: 'adjectives_004', nounId: 'objects_007', case: 'nominative' }, // loše stolice
  { template: 'Kupujem ___ {n}.', adjectiveId: 'adjectives_005', nounId: 'objects_010', case: 'accusative' }, // nove krevete
  { template: 'Volim ___ {n}.', adjectiveId: 'adjectives_006', nounId: 'freetime_004', case: 'accusative' }, // stare filmove
  { template: 'Kupujem ___ {n}.', adjectiveId: 'qualities_046', nounId: 'food_020', case: 'accusative' }, // žute banane
  { template: 'Perem ___ {n}.', adjectiveId: 'qualities_015', nounId: 'objects_022', case: 'accusative' }, // prljave tanjire
  { template: 'Radim ___ {n}.', adjectiveId: 'adjectives_012', nounId: 'schoolwork_007', case: 'accusative' }, // teške zadatke
  { template: 'Volim ___ {n}.', adjectiveId: 'adjectives_007', nounId: 'freetime_005', case: 'accusative' }, // lepe pesme
  { template: 'Kupujem ___ {n}.', adjectiveId: 'qualities_041', nounId: 'food_016', case: 'accusative' }, // sveža jaja
  { template: 'Vidim ___ {n}.', adjectiveId: 'adjectives_001', nounId: 'city_006', case: 'accusative' }, // velike mostove
  { template: 'Živimo u ___ {n}.', adjectiveId: 'adjectives_001', nounId: 'places_001', case: 'oblique' }, // velikim gradovima
  { template: 'Pričamo o ___ {n}.', adjectiveId: 'adjectives_005', nounId: 'freetime_004', case: 'oblique' }, // novim filmovima
  { template: 'Idem u park sa ___ {n}.', adjectiveId: 'adjectives_003', nounId: 'family_014', case: 'oblique' }, // dobrim prijateljima
  { template: 'Pomažem ___ {n}.', adjectiveId: 'qualities_031', nounId: 'schoolwork_001', case: 'oblique' }, // vrednim učenicima
  { template: 'Pričam sa ___ {n}.', adjectiveId: 'qualities_030', nounId: 'jobs_003', case: 'oblique' }, // pametnim studentima
  { template: 'Živimo u ___ {n}.', adjectiveId: 'adjectives_002', nounId: 'objects_001', case: 'oblique' }, // malim kućama
  { template: 'Pričamo o ___ {n}.', adjectiveId: 'qualities_021', nounId: 'objects_003', case: 'oblique' }, // zanimljivim knjigama
];

/**
 * Toplu ve ikil çoğulların sıfatı (ekran için, elle): deca / braća dişil
 * tekil gibi uyum alır (mala, malu), oči dişil çoğul (plave). Küçük ve
 * düzensiz: kuraldan kurulmaz, sorulmaz.
 */
export const COLLECTIVE_ADJECTIVE_SENTENCES: { serbian: string; turkish: string; english: string }[] = [
  { serbian: 'Mala deca su u parku.', turkish: 'Küçük çocuklar parkta.', english: 'The little children are in the park.' },
  { serbian: 'Vidim malu decu.', turkish: 'Küçük çocukları görüyorum.', english: 'I see the little children.' },
  { serbian: 'Imam dobru braću.', turkish: 'İyi erkek kardeşlerim var.', english: 'I have good brothers.' },
  { serbian: 'Ona ima plave oči.', turkish: 'Onun mavi gözleri var.', english: 'She has blue eyes.' },
];
