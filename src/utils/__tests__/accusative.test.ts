import { getMessages } from '@/i18n';
import { accusativeDistractors, explainAccusative, toAccusative } from '@utils/accusative';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';

/**
 * BAĞIMSIZ doğruluk tablosu: yiyecek + eşya kategorilerindeki 55 ismin
 * akuzatif tekili, kuraldan türetilmeden dil bilgisinden yazıldı. Testin
 * değeri tam olarak bu — kural + cinsiyet verisi bu tabloyu üretebiliyor mu.
 */
const ACCUSATIVE_TRUTH: Record<string, string> = {
  food_001: 'hleb',
  food_002: 'vodu',
  food_003: 'kafu',
  food_004: 'čaj',
  food_005: 'mleko',
  food_006: 'sok',
  food_007: 'meso',
  food_008: 'jagnje',
  food_009: 'piletinu',
  food_010: 'ribu',
  food_011: 'krompir',
  food_012: 'paradajz',
  food_013: 'luk',
  food_014: 'pirinač',
  food_015: 'sir',
  food_016: 'jaje',
  food_017: 'voće',
  food_018: 'povrće',
  food_019: 'jabuku',
  food_020: 'bananu',
  food_021: 'so', // dişil ama -a ile bitmiyor
  food_022: 'šećer',
  food_023: 'supu',
  food_024: 'tortu',
  food_025: 'vino',
  food_026: 'govedinu',
  food_027: 'svinjetinu',
  food_028: 'palačinku',
  objects_001: 'kuću',
  objects_002: 'stan',
  objects_003: 'knjigu',
  objects_004: 'telefon',
  objects_005: 'auto', // -o ile biten eril, cansız
  objects_006: 'sto',
  objects_007: 'stolicu',
  objects_008: 'vrata', // -a ile bitiyor ama nötr çoğul: *vratu DEĞİL
  objects_009: 'prozor',
  objects_010: 'krevet',
  objects_011: 'ormar',
  objects_012: 'torbu',
  objects_013: 'novac',
  objects_014: 'ključ',
  objects_015: 'olovku',
  objects_016: 'svesku',
  objects_017: 'novčanik',
  objects_018: 'kompjuter',
  objects_019: 'televizor',
  objects_020: 'frižider',
  objects_021: 'šolju',
  objects_022: 'tanjir',
  objects_023: 'kašiku',
  objects_024: 'viljušku',
  objects_025: 'nož',
  objects_026: 'ogledalo',
  objects_027: 'lampu',
  objects_028: 'kišobran',
  objects_029: 'časovnik',
  objects_030: 'naočare', // dişil çoğul-only
};

/**
 * 7-11. ünitelerin 151 ismi için ikinci BAĞIMSIZ tablo. Kelime sayfası her ismin
 * akuzatifini gösterdiği için hepsi burada — soruda sorulmayanlar (vücut,
 * takvim) dâhil. Canlı eril (brata, sina), kayan a (oca), -a ile biten eril
 * (dedu) ve eril çoğul (roditelje) tam olarak kuralın zorlandığı yerler.
 */
const NEW_NOUNS_TRUTH: Record<string, string> = {
  family_001: 'porodicu', family_002: 'majku', family_003: 'oca', family_004: 'roditelje',
  family_005: 'brata', family_006: 'sestru', family_007: 'sina', family_008: 'ćerku',
  family_009: 'muža', family_010: 'ženu', family_011: 'dete', family_012: 'baku',
  family_013: 'dedu', family_014: 'prijatelja', family_015: 'bebu', family_016: 'prijateljicu',

  body_001: 'glavu', body_002: 'ruku', body_003: 'nogu', body_004: 'oko', body_005: 'uho',
  body_006: 'usta', body_007: 'nos', body_008: 'kosu', body_009: 'srce', body_010: 'odeću',
  body_011: 'majicu', body_012: 'pantalone', body_013: 'haljinu', body_014: 'cipele',
  body_015: 'jaknu', body_016: 'kapu', body_017: 'duks',

  calendar_001: 'ponedeljak', calendar_002: 'utorak', calendar_003: 'sredu', calendar_004: 'četvrtak',
  calendar_005: 'petak', calendar_006: 'subotu', calendar_007: 'nedelju', calendar_008: 'proleće',
  calendar_009: 'leto', calendar_010: 'jesen', calendar_011: 'zimu', calendar_012: 'sunce',
  calendar_013: 'kišu', calendar_014: 'sneg', calendar_015: 'vetar', calendar_016: 'oblak', calendar_017: 'vikend',

  places_001: 'grad', places_002: 'selo', places_003: 'školu', places_004: 'posao',
  places_005: 'kancelariju', places_006: 'park', places_007: 'banku', places_008: 'poštu',
  places_009: 'kafić', places_010: 'bioskop', places_011: 'muzej', places_012: 'univerzitet',
  places_013: 'more', places_014: 'reku', places_015: 'vrtić', places_016: 'bazen',

  adjectives_019: 'boju',

  // Durum kategorileri: canlı eril (konobara, lekara) ve kayan a (vegetarijanca).
  restaurant_001: 'konobara', restaurant_002: 'jelovnik', restaurant_003: 'rezervaciju',
  restaurant_004: 'račun', restaurant_005: 'napojnicu', restaurant_006: 'čašu',
  restaurant_007: 'predjelo', restaurant_008: 'glavno jelo', restaurant_009: 'dezert',
  restaurant_010: 'preporuku', restaurant_011: 'vegetarijanca',

  health_001: 'lekara', health_002: 'bolnicu', health_003: 'apoteku', health_004: 'lek',
  health_007: 'temperaturu', health_008: 'pregled', health_010: 'recept', health_011: 'zub',
  health_012: 'zdravlje',

  shopping_001: 'prodavnicu', shopping_002: 'pijacu', shopping_003: 'cenu', shopping_007: 'kasu',
  shopping_008: 'karticu', shopping_009: 'gotovinu', shopping_010: 'kesu', shopping_011: 'veličinu',
  shopping_012: 'popust', shopping_013: 'dinar', shopping_014: 'evro',

  travel_001: 'autobus', travel_002: 'voz', travel_003: 'stanicu', travel_004: 'aerodrom',
  travel_005: 'kartu', travel_009: 'ulicu', travel_010: 'mapu', travel_011: 'hotel',

  // 11. ünite: meslekler canlı eril (učitelja), üçünde kayan a (prodavca, glumca, policajca).
  produce_001: 'krušku', produce_002: 'šljivu', produce_003: 'breskvu', produce_004: 'kajsiju',
  produce_005: 'trešnju', produce_006: 'višnju', produce_007: 'jagodu', produce_008: 'malinu',
  produce_009: 'grožđe', produce_010: 'lubenicu', produce_011: 'dinju', produce_012: 'pomorandžu',
  produce_013: 'limun', produce_014: 'smokvu', produce_015: 'krastavac', produce_016: 'papriku',
  produce_017: 'šargarepu', produce_018: 'kupus', produce_019: 'spanać', produce_020: 'salatu',
  produce_021: 'grašak', produce_022: 'pasulj', produce_023: 'pečurku', produce_024: 'kukuruz',
  produce_025: 'borovnicu', produce_026: 'mandarinu', produce_027: 'tikvicu', produce_028: 'karfiol', produce_029: 'cveklu', produce_030: 'maslinu', produce_031: 'sočivo', produce_032: 'bundevu',

  weather_010: 'maglu', weather_011: 'oluju', weather_012: 'stepen', weather_013: 'prognozu', weather_014: 'led',

  jobs_001: 'učitelja', jobs_002: 'profesora', jobs_003: 'studenta', jobs_004: 'prodavca',
  jobs_005: 'kuvara', jobs_006: 'pekara', jobs_007: 'apotekara', jobs_008: 'poštara',
  jobs_009: 'frizera', jobs_010: 'mesara', jobs_011: 'glumca', jobs_012: 'vozača',
  jobs_013: 'radnika', jobs_014: 'policajca', jobs_015: 'pekaru', jobs_016: 'mesaru',
  jobs_017: 'knjižaru', jobs_018: 'biblioteku', jobs_019: 'fakultet', jobs_020: 'pozorište',
  jobs_021: 'fabriku', jobs_022: 'restoran', jobs_023: 'poslastičarnicu', jobs_024: 'salon',
  jobs_025: 'bibliotekara', jobs_026: 'vatrogasca', jobs_027: 'cvećaru', jobs_028: 'samoposlugu', jobs_029: 'trafiku', jobs_030: 'kafanu', jobs_031: 'radionicu', jobs_032: 'laboratoriju',

  home_001: 'sobu', home_002: 'kuhinju', home_003: 'kupatilo', home_004: 'terasu', home_005: 'dvorište',
  home_006: 'vrt', home_007: 'zid', home_008: 'krov', home_009: 'lift', home_010: 'ćebe',
  home_011: 'jastuk', home_012: 'peškir', home_013: 'sapun', home_014: 'tepih', home_015: 'zavesu',
  home_016: 'kauč', home_017: 'policu', home_018: 'šporet', home_019: 'komšiju', home_020: 'adresu', home_021: 'toalet', home_022: 'ogradu', home_023: 'ćilim', home_024: 'komšinicu',

  animals_001: 'psa', animals_002: 'mačku', animals_003: 'pticu', animals_004: 'konja', animals_005: 'kravu',
  animals_006: 'svinju', animals_007: 'ovcu', animals_008: 'kokošku', animals_009: 'patku', animals_010: 'medveda',
  animals_011: 'vuka', animals_012: 'lisicu', animals_013: 'miša', animals_014: 'pčelu', animals_015: 'leptira',
  animals_016: 'kornjaču', animals_017: 'slona', animals_018: 'lava', animals_019: 'majmuna', animals_020: 'životinju', animals_021: 'kozu', animals_022: 'vevericu', animals_023: 'tigra', animals_024: 'žirafu',

  nature_001: 'drvo', nature_002: 'cvet', nature_003: 'šumu', nature_004: 'planinu', nature_005: 'jezero',
  nature_006: 'nebo', nature_007: 'zvezdu', nature_008: 'travu', nature_009: 'list', nature_010: 'kamen',
  nature_011: 'pesak', nature_012: 'ostrvo', nature_013: 'plažu', nature_014: 'obalu', nature_015: 'brdo',
  nature_016: 'polje', nature_017: 'vazduh', nature_018: 'zemlju', nature_019: 'vatru', nature_020: 'cveće', nature_021: 'mesečinu', nature_022: 'uvalu', nature_023: 'stenu', nature_024: 'žbun',

  countries_001: 'srbiju', countries_002: 'tursku', countries_003: 'englesku', countries_004: 'nemačku', countries_005: 'francusku',
  countries_006: 'italiju', countries_007: 'grčku', countries_008: 'rusiju', countries_009: 'ameriku', countries_010: 'hrvatsku',
  countries_011: 'evropu', countries_012: 'beograd', countries_013: 'istanbul', countries_014: 'državu', countries_015: 'granicu',
  countries_016: 'pasoš', countries_017: 'jezik', countries_018: 'srbina', countries_019: 'turčina', countries_020: 'stranca', countries_021: 'španiju', countries_022: 'austriju', countries_023: 'srpkinju', countries_024: 'turkinju',

  freetime_001: 'fudbal', freetime_002: 'košarku', freetime_003: 'muziku', freetime_004: 'film', freetime_005: 'pesmu',
  freetime_006: 'gitaru', freetime_007: 'igru', freetime_008: 'utakmicu', freetime_009: 'odmor', freetime_010: 'izlet',
  freetime_011: 'sport', freetime_012: 'šetnju', freetime_013: 'sliku', freetime_014: 'fotografiju', freetime_015: 'koncert',
  freetime_016: 'ples', freetime_017: 'hobi', freetime_018: 'rođendan', freetime_019: 'poklon', freetime_020: 'žurku', freetime_021: 'tenis', freetime_022: 'piknik', freetime_023: 'festival', freetime_024: 'balon',

  city_001: 'tramvaj', city_002: 'taksi', city_003: 'bicikl', city_004: 'avion', city_005: 'brod',
  city_006: 'most', city_007: 'trg', city_008: 'zgradu', city_009: 'crkvu', city_010: 'centar',
  city_011: 'semafor', city_012: 'raskrsnicu', city_013: 'parking', city_014: 'saobraćaj', city_015: 'trotoar',
  city_016: 'ulaz', city_017: 'izlaz', city_018: 'put', city_019: 'gužvu', city_020: 'sedište', city_021: 'čamac', city_022: 'stadion', city_023: 'kiosk', city_024: 'fontanu',

  // Okul/iş ve sağlık/duygu isimleri: canlı eril (učenika, šefa), kayan a (pisca, kupca), leđa değişmez.
  schoolwork_001: 'učenika', schoolwork_002: 'učenicu', schoolwork_003: 'razred', schoolwork_004: 'učionicu', schoolwork_005: 'čas',
  schoolwork_006: 'lekciju', schoolwork_007: 'zadatak', schoolwork_008: 'ispit', schoolwork_009: 'ocenu', schoolwork_010: 'pitanje',
  schoolwork_011: 'odgovor', schoolwork_012: 'reč', schoolwork_013: 'rečenicu', schoolwork_014: 'rečnik', schoolwork_015: 'gramatiku',
  schoolwork_016: 'papir', schoolwork_017: 'tablu', schoolwork_018: 'gumicu', schoolwork_019: 'lenjir', schoolwork_020: 'ranac',
  schoolwork_021: 'raspust', schoolwork_022: 'predmet', schoolwork_023: 'istoriju', schoolwork_024: 'matematiku', schoolwork_025: 'geografiju',
  schoolwork_026: 'fiziku', schoolwork_027: 'hemiju', schoolwork_028: 'diplomu', schoolwork_029: 'direktora', schoolwork_030: 'šefa',
  schoolwork_031: 'sastanak', schoolwork_032: 'platu', schoolwork_033: 'ugovor', schoolwork_034: 'firmu', schoolwork_035: 'iskustvo',
  schoolwork_036: 'projekat', schoolwork_037: 'pauzu', schoolwork_038: 'smenu', schoolwork_039: 'penziju', schoolwork_040: 'inženjera',
  schoolwork_041: 'advokata', schoolwork_042: 'programera', schoolwork_043: 'novinara', schoolwork_044: 'zubara', schoolwork_045: 'pilota',
  schoolwork_046: 'seljaka', schoolwork_047: 'pisca', schoolwork_048: 'konobaricu', schoolwork_049: 'kupca', schoolwork_050: 'sekretaricu', schoolwork_051: 'tekst', schoolwork_052: 'stranu', schoolwork_053: 'bojicu', schoolwork_054: 'kalkulator', schoolwork_055: 'biologiju',

  wellbeing_001: 'bol', wellbeing_002: 'prehladu', wellbeing_003: 'grip', wellbeing_004: 'kašalj', wellbeing_005: 'groznicu',
  wellbeing_006: 'alergiju', wellbeing_007: 'tabletu', wellbeing_008: 'sirup', wellbeing_009: 'flaster', wellbeing_010: 'zavoj',
  wellbeing_011: 'pacijenta', wellbeing_012: 'ordinaciju', wellbeing_013: 'termin', wellbeing_014: 'toplomer', wellbeing_015: 'povredu',
  wellbeing_016: 'ranu', wellbeing_017: 'bolest', wellbeing_018: 'stomak', wellbeing_019: 'grlo', wellbeing_020: 'leđa',
  wellbeing_021: 'rame', wellbeing_022: 'lice', wellbeing_023: 'prst', wellbeing_024: 'koleno', wellbeing_025: 'kožu',
  wellbeing_026: 'vrat', wellbeing_027: 'osmeh', wellbeing_028: 'suzu', wellbeing_029: 'strah', wellbeing_030: 'ljubav',
  wellbeing_031: 'sreću', wellbeing_032: 'tugu', wellbeing_033: 'radost', wellbeing_034: 'ljutnju', wellbeing_035: 'osećaj',
  wellbeing_036: 'brigu', wellbeing_037: 'nadu', wellbeing_038: 'mir', wellbeing_039: 'stres', wellbeing_040: 'san',
  wellbeing_041: 'umor', wellbeing_042: 'raspoloženje', wellbeing_043: 'vežbu', wellbeing_044: 'teretanu', wellbeing_045: 'dijetu',
  wellbeing_046: 'vitamin', wellbeing_047: 'težinu', wellbeing_048: 'visinu', wellbeing_049: 'masažu', wellbeing_050: 'glavobolju', wellbeing_051: 'mučninu', wellbeing_052: 'upalu', wellbeing_053: 'tišinu',

  // Mutfak ve kıyafet/alışveriş: cansız eril değişmez (lonac, maslac, kaiš), -a dişil -u.
  kitchen_001: 'lonac', kitchen_002: 'tiganj', kitchen_003: 'šerpu', kitchen_004: 'činiju', kitchen_005: 'flašu',
  kitchen_006: 'teglu', kitchen_007: 'kutiju', kitchen_008: 'salvetu', kitchen_009: 'stolnjak', kitchen_010: 'rernu',
  kitchen_011: 'sudoperu', kitchen_012: 'česmu', kitchen_013: 'ulje', kitchen_014: 'sirće', kitchen_015: 'biber',
  kitchen_016: 'brašno', kitchen_017: 'maslac', kitchen_018: 'jogurt', kitchen_019: 'pavlaku', kitchen_020: 'kobasicu',
  kitchen_021: 'testeninu', kitchen_022: 'picu', kitchen_023: 'sendvič', kitchen_024: 'kolač', kitchen_025: 'keks',
  kitchen_026: 'čokoladu', kitchen_027: 'med', kitchen_028: 'džem', kitchen_029: 'orah', kitchen_030: 'čorbu',
  kitchen_031: 'gulaš', kitchen_032: 'kiflu', kitchen_033: 'pecivo', kitchen_034: 'burek', kitchen_035: 'ajvar',
  kitchen_036: 'kajmak', kitchen_037: 'pljeskavicu', kitchen_038: 'doručak', kitchen_039: 'ručak', kitchen_040: 'večeru',
  kitchen_041: 'užinu', kitchen_042: 'ukus', kitchen_043: 'pivo', kitchen_044: 'rakiju', kitchen_045: 'limunadu',
  kitchen_046: 'sladoled', kitchen_047: 'kašičicu', kitchen_048: 'hranu', kitchen_049: 'piće', kitchen_050: 'jelo', kitchen_051: 'porciju', kitchen_052: 'apetit', kitchen_053: 'zalogaj',

  clothing_001: 'košulju', clothing_002: 'suknju', clothing_003: 'džemper', clothing_004: 'kaput', clothing_005: 'šal',
  clothing_006: 'rukavicu', clothing_007: 'čarapu', clothing_008: 'kravatu', clothing_009: 'kaiš', clothing_010: 'odelo',
  clothing_011: 'pidžamu', clothing_012: 'mantil', clothing_013: 'prsten', clothing_014: 'ogrlicu', clothing_015: 'minđušu',
  clothing_016: 'tašnu', clothing_017: 'kofer', clothing_018: 'džep', clothing_019: 'dugme', clothing_020: 'rukav',
  clothing_021: 'pamuk', clothing_022: 'vunu', clothing_023: 'svilu', clothing_024: 'bluzu', clothing_025: 'šešir',
  clothing_026: 'prsluk', clothing_027: 'čizmu', clothing_028: 'patiku', clothing_029: 'kabinu', clothing_030: 'izlog',
  clothing_031: 'garanciju', clothing_032: 'kusur', clothing_033: 'kovanicu', clothing_034: 'novčanicu', clothing_035: 'bankomat',
  clothing_036: 'supermarket', clothing_037: 'butik', clothing_038: 'rasprodaju', clothing_039: 'ponudu', clothing_040: 'kupovinu',
  clothing_041: 'prodavačicu', clothing_042: 'korpu', clothing_043: 'paket', clothing_044: 'broj', clothing_045: 'modu',
  clothing_046: 'kvalitet', clothing_047: 'narudžbinu', clothing_048: 'dostavu', clothing_049: 'trgovinu', clothing_050: 'stil', clothing_051: 'cenovnik', clothing_052: 'model',

  // Teknoloji/ev ve yolculuk/doğa: cansız eril değişmez (punjač, polazak), -a dişil -u.
  technology_001: 'laptop', technology_002: 'tablet', technology_003: 'ekran', technology_004: 'tastaturu', technology_005: 'punjač',
  technology_006: 'bateriju', technology_007: 'kabl', technology_008: 'internet', technology_009: 'mrežu', technology_010: 'šifru',
  technology_011: 'poruku', technology_012: 'imejl', technology_013: 'aplikaciju', technology_014: 'program', technology_015: 'fajl',
  technology_016: 'fotoaparat', technology_017: 'kameru', technology_018: 'zvučnik', technology_019: 'štampač', technology_020: 'poziv',
  technology_021: 'sajt', technology_022: 'struju', technology_023: 'utičnicu', technology_024: 'sijalicu', technology_025: 'mašinu',
  technology_026: 'usisivač', technology_027: 'peglu', technology_028: 'fen', technology_029: 'četku', technology_030: 'umivaonik',
  technology_031: 'tuš', technology_032: 'fioku', technology_033: 'hodnik', technology_034: 'podrum', technology_035: 'tavan',
  technology_036: 'balkon', technology_037: 'garažu', technology_038: 'fotelju', technology_039: 'zvono', technology_040: 'grejanje',
  technology_041: 'klimu', technology_042: 'sveću', technology_043: 'kantu', technology_044: 'smeće', technology_045: 'metlu',
  technology_046: 'kofu', technology_047: 'čekić', technology_048: 'ekser', technology_049: 'alat', technology_050: 'signal', technology_051: 'monitor', technology_052: 'mikrofon', technology_053: 'kanal',

  journeys_001: 'putovanje', journeys_002: 'prtljag', journeys_003: 'let', journeys_004: 'kapiju', journeys_005: 'vizu',
  journeys_006: 'carinu', journeys_007: 'smeštaj', journeys_008: 'recepciju', journeys_009: 'hostel', journeys_010: 'kamp',
  journeys_011: 'šator', journeys_012: 'razglednicu', journeys_013: 'suvenir', journeys_014: 'menjačnicu', journeys_015: 'peron',
  journeys_016: 'kašnjenje', journeys_017: 'polazak', journeys_018: 'dolazak', journeys_019: 'autoput', journeys_020: 'pumpu',
  journeys_021: 'benzin', journeys_022: 'gumu', journeys_023: 'kamion', journeys_024: 'motor', journeys_025: 'vozilo',
  journeys_026: 'luku', journeys_027: 'tunel', journeys_028: 'pravac', journeys_029: 'sever', journeys_030: 'jug',
  journeys_031: 'istok', journeys_032: 'zapad', journeys_033: 'kraj', journeys_034: 'pećinu', journeys_035: 'vodopad',
  journeys_036: 'dolinu', journeys_037: 'potok', journeys_038: 'talas', journeys_039: 'pustinju', journeys_040: 'okean',
  journeys_041: 'vrh', journeys_042: 'stazu', journeys_043: 'svet', journeys_044: 'prirodu', journeys_045: 'pejzaž',
  journeys_046: 'granu', journeys_047: 'lišće', journeys_048: 'senku', journeys_049: 'pogled', journeys_050: 'razdaljinu', journeys_051: 'terminal', journeys_052: 'stjuardesu',
  furniture_001: 'dnevnu sobu', furniture_002: 'spavaću sobu', furniture_003: 'trpezariju', furniture_004: 'predsoblje',
  furniture_005: 'nameštaj', furniture_006: 'dvosed', furniture_007: 'trosed', furniture_008: 'stočić',
  furniture_009: 'komodu', furniture_010: 'regal', furniture_011: 'ormarić', furniture_012: 'klupu',
  furniture_013: 'vitrinu', furniture_014: 'čiviluk', furniture_015: 'luster', furniture_016: 'parket',
  furniture_017: 'pod', furniture_018: 'plafon', furniture_019: 'stepenice', furniture_020: 'pregradu',
  furniture_021: 'kamin', furniture_022: 'radijator', furniture_023: 'prekidač', furniture_024: 'bravu',
  furniture_025: 'kvaku', furniture_026: 'ram', furniture_027: 'vazu', furniture_028: 'saksiju',
  furniture_029: 'biljku', furniture_030: 'otirač', furniture_031: 'roletnu', furniture_032: 'jorgan',
  furniture_033: 'posteljinu', furniture_034: 'čaršav', furniture_035: 'jastučnicu', furniture_036: 'dušek',
  furniture_037: 'prekrivač', furniture_038: 'igračku', furniture_039: 'lutku', furniture_040: 'loptu',
  furniture_041: 'kolevku', furniture_042: 'ugao', furniture_043: 'sprat', furniture_044: 'prizemlje',
  furniture_045: 'stanara', furniture_046: 'stanodavca', furniture_047: 'kiriju', furniture_048: 'selidbu',
  furniture_049: 'komšiluk', furniture_050: 'svetlo', household_001: 'veš', household_002: 'veš-mašinu', furniture_051: 'potkrovlje', furniture_052: 'garderober', furniture_053: 'utikač', furniture_054: 'pločicu', furniture_055: 'ukras', furniture_056: 'navlaku', furniture_057: 'uzglavlje', furniture_058: 'slagalicu', furniture_059: 'autić', furniture_060: 'klackalicu', furniture_061: 'tobogan', furniture_062: 'depozit', furniture_063: 'oglas', furniture_064: 'cimera',
  household_003: 'sušilicu', household_004: 'zamrzivač', household_005: 'ringlu', household_006: 'plin',
  household_007: 'bojler', household_008: 'drva', household_009: 'krpu', household_010: 'sunđer',
  household_011: 'deterdžent', household_012: 'prašak', household_013: 'prašinu', household_014: 'mrlju',
  household_015: 'đubre', household_016: 'lavor', household_017: 'iglu', household_018: 'konac',
  household_019: 'makaze', household_020: 'šrafciger', household_021: 'merdevine', household_022: 'odvod',
  household_023: 'dimnjak', household_024: 'ugalj', household_025: 'sekiru', household_026: 'šibicu',
  household_027: 'upaljač', household_028: 'čajnik', household_029: 'toster', household_030: 'mikser',
  household_031: 'aspirator', household_032: 'poklopac', household_033: 'dasku', household_034: 'oklagiju',
  household_035: 'posuđe', household_036: 'pranje', household_037: 'peglanje', household_038: 'spremanje',
  household_039: 'kuvanje', household_040: 'red', household_041: 'nered', household_042: 'kvar',
  household_043: 'majstora', household_044: 'popravku', household_045: 'domaćicu', household_046: 'domaćina',
  household_047: 'gosta', household_048: 'obavezu', household_049: 'četkicu', household_050: 'sredstvo', household_051: 'omekšivač', household_052: 'blender', household_053: 'gorivo', household_054: 'pajalicu', household_055: 'šraf', household_056: 'lepak', household_057: 'kutlaču', household_058: 'pribor',
  life_001: 'praznik', life_002: 'uspeh', life_003: 'primer', life_004: 'rod',
  life_005: 'nastavak', life_006: 'detinjstvo', life_007: 'mladost', life_008: 'starost',
  life_009: 'odluku', life_010: 'planetu', life_011: 'život', life_012: 'rođenje',
  life_013: 'venčanje', life_014: 'svadbu', life_015: 'slavlje', life_016: 'slavu',
  life_017: 'božić', life_018: 'uskrs', life_019: 'novu godinu', life_020: 'tradiciju',
  life_021: 'običaj', life_022: 'kulturu', life_023: 'budućnost', life_024: 'prošlost',
  life_025: 'generaciju', life_026: 'mladića', life_027: 'devojku', life_028: 'momka',
  life_029: 'rođaka', life_030: 'tetku', life_031: 'ujaka', life_032: 'strica',
  life_033: 'unuka', life_034: 'unuku', life_035: 'suprugu', life_036: 'supruga',
  life_037: 'brak', life_038: 'vezu', life_039: 'cilj', life_040: 'plan',
  life_041: 'šansu', life_042: 'priliku', life_043: 'problem', life_044: 'rešenje',
  life_045: 'grešku', life_046: 'izbor', life_047: 'razlog', life_048: 'promenu',
  life_049: 'početak', life_050: 'sećanje', life_051: 'kolo', life_052: 'nošnju', life_053: 'zdravicu', life_054: 'odrastanje', life_055: 'verenika', life_056: 'snaju', life_057: 'zeta', life_058: 'nameru',
  // 25 Kasım: errands (resmî işler), 44. ünite. Elle yazıldı, kuraldan türetilmedi.
  errands_001: 'opštinu', errands_002: 'šalter', errands_003: 'formular', errands_004: 'potpis',
  errands_005: 'ličnu kartu', errands_006: 'uplatnicu', errands_007: 'pismo', errands_008: 'kovertu',
  errands_009: 'blagajnu', errands_010: 'dokument', errands_011: 'zahtev', errands_012: 'pečat',
  errands_013: 'službenika', errands_014: 'službenicu', errands_015: 'kredit', errands_016: 'taksu',
  errands_017: 'rok', errands_018: 'ambasadu', errands_019: 'dozvolu', errands_020: 'osiguranje',
  errands_021: 'pošiljku', errands_022: 'kurira', errands_023: 'potvrdu', errands_024: 'iznos',
  errands_025: 'policiju', errands_026: 'proviziju', errands_027: 'kopiju', errands_028: 'stranku',
  errands_029: 'čekaonicu', errands_030: 'kaznu', errands_031: 'porez', errands_032: 'overu',
  errands_033: 'zakon', errands_052: 'državljanstvo', errands_054: 'prijavu', errands_056: 'pakovanje', errands_057: 'kamatu', errands_058: 'sud', errands_059: 'pravilo', errands_060: 'konzulat', errands_063: 'prilog', errands_064: 'original',
  // 26 Kasım: feelings (duygular), 45. ünite. Elle yazıldı, kuraldan türetilmedi.
  feelings_001: 'bes', feelings_002: 'osećanje', feelings_003: 'dosadu', feelings_004: 'želju',
  feelings_005: 'smeh', feelings_006: 'plač', feelings_007: 'poljubac', feelings_008: 'zagrljaj',
  feelings_009: 'mržnju', feelings_010: 'zavist', feelings_011: 'ponos', feelings_012: 'sramotu',
  feelings_013: 'stid', feelings_014: 'hrabrost', feelings_015: 'strpljenje', feelings_016: 'šalu',
  feelings_017: 'vic', feelings_018: 'zabavu', feelings_019: 'uzbuđenje', feelings_020: 'iznenađenje', feelings_058: 'kajanje', feelings_059: 'paniku', feelings_060: 'humor', feelings_062: 'poverenje', feelings_063: 'samopouzdanje',
  // 26 Kasım: directions (yol tarifi), 46. ünite. Elle yazıldı, kuraldan türetilmedi.
  directions_001: 'presedanje', directions_002: 'trolejbus', directions_003: 'liniju', directions_004: 'putnika',
  directions_005: 'pešaka', directions_006: 'kontrolora', directions_007: 'znak', directions_008: 'putokaz',
  directions_009: 'kilometar', directions_010: 'metar', directions_011: 'skretanje', directions_012: 'naselje',
  directions_013: 'predgrađe', directions_014: 'stajalište', directions_015: 'prugu', directions_016: 'prolaz',
  directions_017: 'vožnju', directions_018: 'odredište', directions_019: 'bulevar', directions_020: 'spomenik',
  directions_021: 'prevoz',
  // 26 Kasım: routine (gün düzeni), 47. ünite. Elle yazıldı, kuraldan türetilmedi.
  routine_001: 'jutro', routine_002: 'budilnik', routine_003: 'raspored', routine_004: 'naviku',
  routine_005: 'obrok', routine_006: 'kalendar', routine_007: 'podsetnik', routine_008: 'češalj',
  routine_009: 'brijač', routine_010: 'šampon', routine_011: 'kremu', routine_012: 'parfem',
  routine_013: 'dezodorans', routine_014: 'frizuru',
  // 27 Kasım: work (iş ve ofis), 48. ünite. Elle yazıldı, kuraldan türetilmedi. Kişiler canlı: poslodavca, kandidata; kolega -a ile: kolegu.
  work_001: 'kolegu', work_002: 'poslodavca', work_003: 'kandidata', work_004: 'menadžera', work_005: 'vlasnika',
  work_006: 'tim', work_007: 'intervju', work_008: 'izveštaj', work_009: 'konkurs', work_010: 'rezultat',
  work_011: 'uslov', work_012: 'biografiju', work_013: 'karijeru', work_014: 'povišicu', work_015: 'praksu',
  work_016: 'obuku', work_017: 'prezentaciju', work_018: 'fasciklu', work_019: 'belešku', work_020: 'unapređenje',
  work_021: 'bolovanje', work_022: 'odeljenje',
  // 28 Kasım: education (okul ve üniversite), 49. ünite. Elle yazıldı, kuraldan türetilmedi. Brucoš canlı: brucoša; ötekiler cansız, yalın gibi.
  education_001: 'predavanje', education_002: 'semestar', education_003: 'indeks', education_004: 'stipendiju', education_005: 'školarinu',
  education_006: 'menzu', education_007: 'amfiteatar', education_008: 'smer', education_009: 'esej', education_010: 'udžbenik',
  education_011: 'lektiru', education_012: 'kredu', education_013: 'prosek', education_014: 'znanje', education_015: 'obrazovanje',
  education_016: 'čitaonicu', education_017: 'književnost', education_018: 'pernicu', education_019: 'takmičenje', education_020: 'nagradu',
  education_021: 'gimnaziju', education_022: 'maturu', education_023: 'brucoša', education_024: 'izostanak', education_025: 'kolokvijum',
  education_026: 'eksperiment', education_027: 'ekskurziju', education_028: 'gradivo',
  // 28 Kasım: media (medya ve iletişim), 50. ünite. Elle yazıldı, kuraldan türetilmedi. Canlılar -a: voditelja, urednika; -lac → -oca: gledaoca, slušaoca, čitaoca. novine çoğul-only.
  media_001: 'vest', media_002: 'emisiju', media_003: 'pretplatu', media_004: 'novine', media_005: 'časopis',
  media_006: 'članak', media_007: 'reklamu', media_008: 'seriju', media_009: 'voditelja', media_010: 'gledaoca',
  media_011: 'slušaoca', media_012: 'čitaoca', media_013: 'radio', media_014: 'kritiku', media_015: 'naslov',
  media_016: 'izdanje', media_017: 'štampu', media_018: 'objavu', media_019: 'komentar', media_020: 'snimak',
  media_021: 'antenu', media_022: 'izvor', media_023: 'istinu', media_024: 'glasinu', media_025: 'anketu',
  media_026: 'dokumentarac', media_027: 'urednika', media_028: 'skandal', media_029: 'kviz', media_030: 'tajnu',
  // 28 Kasım: relationships (ilişkiler), 51. ünite. Elle yazıldı, kuraldan türetilmedi. Canlılar -a: poznanika, svedoka, kuma, partnera; kayan a: svekra, samca, udovca; mladoženja -a ismi gibi: mladoženju.
  relationships_001: 'razvod', relationships_002: 'poznanika', relationships_003: 'svađu', relationships_004: 'prijateljstvo', relationships_005: 'poštovanje',
  relationships_006: 'podršku', relationships_007: 'uvredu', relationships_008: 'izvinjenje', relationships_009: 'dogovor', relationships_010: 'sukob',
  relationships_011: 'nesporazum', relationships_012: 'svedoka', relationships_013: 'kuma', relationships_014: 'mladoženju', relationships_015: 'svekrvu',
  relationships_016: 'svekra', relationships_017: 'vernost', relationships_018: 'izdaju', relationships_019: 'druženje', relationships_020: 'posetu',
  relationships_021: 'samca', relationships_022: 'udovicu', relationships_023: 'udovca', relationships_024: 'simpatiju', relationships_025: 'izlazak',
  relationships_026: 'partnera', relationships_027: 'veridbu', relationships_028: 'godišnjicu',
  // 28 Kasım: sport (spor), 52. ünite. Elle yazıldı, kuraldan türetilmedi. Canlılar -a: igrača, trenera, navijača, šampiona, kapitena; -a ile eril isimler -u: sudiju, sportistu; poluvreme nötr, değişmez.
  sport_001: 'trening', sport_002: 'pobedu', sport_003: 'poraz', sport_004: 'gol', sport_005: 'igrača',
  sport_006: 'trenera', sport_007: 'navijača', sport_008: 'sudiju', sport_009: 'teren', sport_010: 'plivanje',
  sport_011: 'trčanje', sport_012: 'odbojku', sport_013: 'rukomet', sport_014: 'skijanje', sport_015: 'šampiona',
  sport_016: 'medalju', sport_017: 'kondiciju', sport_018: 'mišić', sport_019: 'maraton', sport_020: 'prvenstvo',
  sport_021: 'sezonu', sport_022: 'sportistu', sport_023: 'rekord', sport_024: 'poluvreme', sport_025: 'kapitena',
  sport_026: 'dres', sport_027: 'reket', sport_028: 'snagu',
  // 28 Kasım: environment (çevre), 53. ünite. Elle yazıldı, kuraldan türetilmedi. Canlılar -a: insekta, mrava; seme nötr, değişmez.
  environment_001: 'zagađenje', environment_002: 'smog', environment_003: 'dim', environment_004: 'buku', environment_005: 'atmosferu',
  environment_006: 'ekologiju', environment_007: 'otpad', environment_008: 'reciklažu', environment_009: 'plastiku', environment_010: 'ambalažu',
  environment_011: 'karton', environment_012: 'energiju', environment_013: 'naftu', environment_014: 'elektranu', environment_015: 'toplotu',
  environment_016: 'sušu', environment_017: 'poplavu', environment_018: 'zemljotres', environment_019: 'požar', environment_020: 'vulkan',
  environment_021: 'mraz', environment_022: 'munju', environment_023: 'zaštitu', environment_024: 'vrstu', environment_025: 'seme',
  environment_026: 'insekta', environment_027: 'mrava', environment_028: 'zmiju',
  // 29 Kasım: celebrations (bayram), 54. ünite. Elle yazıldı. Canlılar -a: sveštenika, muzičara, anđela (-o → -l-); orkestar cansız, değişmez.
  celebrations_001: 'čestitku', celebrations_002: 'pozivnicu', celebrations_003: 'vatromet', celebrations_004: 'doček', celebrations_005: 'karneval',
  celebrations_006: 'vašar', celebrations_007: 'kostim', celebrations_008: 'gozbu', celebrations_009: 'trpezu', celebrations_010: 'pečenje',
  celebrations_011: 'sarmu', celebrations_012: 'česnicu', celebrations_013: 'badnjak', celebrations_014: 'žito', celebrations_015: 'imendan',
  celebrations_016: 'bajram', celebrations_017: 'ramazan', celebrations_018: 'post', celebrations_019: 'džamiju', celebrations_020: 'molitvu',
  celebrations_021: 'ikonu', celebrations_022: 'sveštenika', celebrations_023: 'anđela', celebrations_024: 'nevestu', celebrations_025: 'muzičara',
  celebrations_026: 'orkestar', celebrations_027: 'trubu', celebrations_028: 'harmoniku',
  // 29 Kasım: abstract (soyut kavramlar), 57. ünite. Elle yazıldı, kuraldan türetilmedi. Canlı yok: eril isimler değişmez (utisak, napredak, pojam); -ost dişil isimler de değişmez (sličnost).
  abstract_001: 'ideju', abstract_002: 'mišljenje', abstract_003: 'stav', abstract_004: 'utisak', abstract_005: 'činjenicu',
  abstract_006: 'dokaz', abstract_007: 'temu', abstract_008: 'pojam', abstract_009: 'teoriju', abstract_010: 'razliku',
  abstract_011: 'sličnost', abstract_012: 'mogućnost', abstract_013: 'situaciju', abstract_014: 'sudbinu', abstract_015: 'sumnju',
  abstract_016: 'pažnju', abstract_017: 'neuspeh', abstract_018: 'napredak', abstract_019: 'vrednost', abstract_020: 'odgovornost',
  abstract_021: 'slobodu', abstract_022: 'pravdu', abstract_023: 'ulogu', abstract_024: 'značaj', abstract_025: 'način',
  abstract_026: 'uticaj', abstract_027: 'sistem', abstract_028: 'prednost', abstract_029: 'rizik', abstract_030: 'opasnost',
  // 29 Kasım: cooking (yemek pişirme), 59. ünite. Elle yazıldı, kuraldan türetilmedi. Canlı yok: eril isimler değişmez (sastojak, bosiljak, kvasac); testo nötr, değişmez.
  cooking_001: 'sastojak', cooking_002: 'varjaču', cooking_003: 'cediljku', cooking_004: 'testo', cooking_005: 'sos',
  cooking_006: 'začin', cooking_007: 'peršun', cooking_008: 'kecelju', cooking_009: 'gibanicu', cooking_010: 'koru',
  cooking_011: 'krišku', cooking_012: 'prstohvat', cooking_013: 'mirođiju', cooking_014: 'bosiljak', cooking_015: 'cimet',
  cooking_016: 'kvasac', cooking_017: 'šlag', cooking_018: 'vanilu', cooking_019: 'pitu', cooking_020: 'kečap',
  cooking_021: 'senf', cooking_022: 'majonez',
  // 29 Kasım: shopping2 (alışveriş 2), 60. ünite. Elle yazıldı, kuraldan türetilmedi. Canlı: potrošača, kasira; litar ve trošak akuzatifte değişmez (cansız eril).
  shopping2_001: 'reklamaciju', shopping2_002: 'potrošača', shopping2_003: 'akciju', shopping2_004: 'proizvod', shopping2_005: 'robu',
  shopping2_006: 'kupon', shopping2_007: 'etiketu', shopping2_008: 'štand', shopping2_009: 'pult', shopping2_010: 'komad',
  shopping2_011: 'kilogram', shopping2_012: 'gram', shopping2_013: 'litar', shopping2_014: 'trošak', shopping2_015: 'zamenu',
  shopping2_016: 'kasira', shopping2_017: 'plaćanje', shopping2_018: 'ratu', shopping2_019: 'prodaju', shopping2_020: 'drogeriju',
  shopping2_021: 'zlataru', shopping2_022: 'optiku', shopping2_023: 'ribarnicu', shopping2_024: 'uputstvo', shopping2_025: 'piljarnicu',
  // 29 Kasım: internet, 61. ünite. Elle yazıldı, kuraldan türetilmedi. Canlı: korisnika, pratioca (l → o); podatak akuzatifte değişmez (cansız eril).
  internet_001: 'nalog', internet_002: 'profil', internet_003: 'korisnika', internet_004: 'link', internet_005: 'pretraživač',
  internet_006: 'obaveštenje', internet_007: 'ažuriranje', internet_008: 'lajk', internet_009: 'pratioca', internet_010: 'kontakt',
  internet_011: 'imenik', internet_012: 'dopunu', internet_013: 'virus', internet_014: 'uređaj', internet_015: 'memoriju',
  internet_016: 'igricu', internet_017: 'emotikon', internet_018: 'lokaciju', internet_019: 'pristup', internet_020: 'brzinu',
  internet_021: 'podatak', internet_022: 'taster', internet_023: 'grupu', internet_024: 'sadržaj',
  // 30 Kasım: culture, 62. ünite. Elle yazıldı, kuraldan türetilmedi. Canlı: umetnika, slikara, pevača, reditelja, pesnika, autora, fotografa; umetnost, bubanj, talenat akuzatifte değişmez.
  culture_001: 'izložbu', culture_002: 'predstavu', culture_003: 'umetnika', culture_004: 'umetnost', culture_005: 'slikara',
  culture_006: 'pevača', culture_007: 'galeriju', culture_008: 'publiku', culture_009: 'reditelja', culture_010: 'scenu',
  culture_011: 'aplauz', culture_012: 'operu', culture_013: 'balet', culture_014: 'hor', culture_015: 'pesnika',
  culture_016: 'roman', culture_017: 'priču', culture_018: 'skulpturu', culture_019: 'portret', culture_020: 'instrument',
  culture_021: 'klavir', culture_022: 'violinu', culture_023: 'bubanj', culture_024: 'nastup', culture_025: 'premijeru',
  culture_026: 'talenat', culture_027: 'delo', culture_028: 'remek-delo', culture_029: 'autora', culture_030: 'lik',
  culture_031: 'probu', culture_032: 'poeziju', culture_033: 'poglavlje', culture_034: 'strip', culture_035: 'fotografa',
  culture_036: 'arhitekturu', culture_037: 'zbirku',
  // 30 Kasım: health2, 63. ünite. Elle yazıldı, kuraldan türetilmedi. Canlı: hirurga, bolničara; specijalista -a ile eril (specijalistu); krv, kost, pritisak, ožiljak akuzatifte değişmez.
  health2_001: 'simptom', health2_002: 'pritisak', health2_003: 'vakcinu', health2_004: 'uput', health2_005: 'nalaz',
  health2_006: 'infekciju', health2_007: 'ožiljak', health2_008: 'modricu', health2_009: 'opekotinu', health2_010: 'prelom',
  health2_011: 'injekciju', health2_012: 'antibiotik', health2_013: 'operaciju', health2_014: 'zubobolju', health2_015: 'vrtoglavicu',
  health2_016: 'proliv', health2_017: 'hirurga', health2_018: 'specijalistu', health2_019: 'dijagnozu', health2_020: 'terapiju',
  health2_021: 'krv', health2_022: 'puls', health2_023: 'jetru', health2_024: 'bubreg', health2_025: 'kost',
  health2_026: 'zglob', health2_027: 'kičmu', health2_028: 'astmu', health2_029: 'dijabetes', health2_030: 'rendgen',
  health2_031: 'ultrazvuk', health2_032: 'dozu', health2_033: 'nuspojavu', health2_034: 'bolničara', health2_035: 'svrab',
  health2_036: 'osip',
  // 30 Kasım: travel2, 64. ünite. Elle yazıldı, kuraldan türetilmedi. Canlı: vodiča, recepcionera, planinara; turista -a ile eril (turistu); dvorac, boravak, turizam, vidikovac cansız, akuzatifte değişmez.
  travel2_001: 'turistu', travel2_002: 'vodiča', travel2_003: 'recepcionera', travel2_004: 'razgledanje', travel2_005: 'krstarenje',
  travel2_006: 'aranžman', travel2_007: 'trajekt', travel2_008: 'znamenitost', travel2_009: 'dvorac', travel2_010: 'tvrđavu',
  travel2_011: 'manastir', travel2_012: 'planinarenje', travel2_013: 'letovanje', travel2_014: 'zimovanje', travel2_015: 'inostranstvo',
  travel2_016: 'vagon', travel2_017: 'kanjon', travel2_018: 'vikendicu', travel2_019: 'valutu', travel2_020: 'navigaciju',
  travel2_021: 'planinara', travel2_022: 'suncobran', travel2_023: 'ležaljku', travel2_024: 'noćenje', travel2_025: 'kompas',
  travel2_026: 'boravak', travel2_027: 'turizam', travel2_028: 'vidikovac',
  // 2 Aralık: body2, 65. ünite. Elle yazıldı, kuraldan türetilmedi. Hepsi cansız: eril isimler akuzatifte değişmez (lakat, palac, mozak); pluća ve grudi çoğul-only, yalınla aynı.
  body2_001: 'telo', body2_002: 'obrvu', body2_003: 'trepavicu', body2_004: 'čelo', body2_005: 'obraz',
  body2_006: 'bradu', body2_007: 'usnu', body2_008: 'vilicu', body2_009: 'slepoočnicu', body2_010: 'potiljak',
  body2_011: 'lobanju', body2_012: 'lakat', body2_013: 'dlan', body2_014: 'pesnicu', body2_015: 'palac',
  body2_016: 'nokat', body2_017: 'struk', body2_018: 'kuk', body2_019: 'pupak', body2_020: 'pazuh',
  body2_021: 'butinu', body2_022: 'petu', body2_023: 'stopalo', body2_024: 'rebro', body2_025: 'mozak',
  body2_026: 'pluća', body2_027: 'grudi', body2_028: 'venu',
  // 3 Aralık: feelings2, 66. ünite. Elle yazıldı, kuraldan türetilmedi. -ost'lu ve savest yalınla aynı (dişil ünsüzle); optimistu, pesimistu (-a ile eril).
  feelings2_001: 'uzdah', feelings2_002: 'usamljenost', feelings2_003: 'nostalgiju', feelings2_004: 'zahvalnost', feelings2_005: 'karakter',
  feelings2_006: 'osobinu', feelings2_007: 'krivicu', feelings2_008: 'saosećanje', feelings2_009: 'kukavicu', feelings2_010: 'lenjost',
  feelings2_011: 'radoznalost', feelings2_012: 'upornost', feelings2_013: 'skromnost', feelings2_014: 'ambiciju', feelings2_015: 'savest',
  feelings2_016: 'inat', feelings2_017: 'ljubaznost', feelings2_018: 'ponašanje', feelings2_019: 'iskrenost', feelings2_020: 'optimistu',
  feelings2_021: 'pesimistu',
  // 3 Aralık: chores, 67. ünite. Elle yazıldı, kuraldan türetilmedi. ljubimca (canlı, kayan a); kamenac, travnjak cansız, değişmez.
  chores_001: 'čišćenje', chores_002: 'prljavštinu', chores_003: 'paučinu', chores_004: 'štipaljku', chores_005: 'vešalicu',
  chores_006: 'džoger', chores_007: 'đubrovnik', chores_008: 'izbeljivač', chores_009: 'kosilicu', chores_010: 'lopatu',
  chores_011: 'korov', chores_012: 'travnjak', chores_013: 'ljubimca', chores_014: 'ostavu', chores_015: 'domaćinstvo',
  chores_016: 'kamenac', chores_017: 'mrvicu', chores_018: 'vešeraj',
  // 3 Aralık: jobsearch, 68. ünite. Elle yazıldı, kuraldan türetilmedi. pripravnika (canlı); nezaposlenost yalınla aynı.
  jobsearch_001: 'veštinu', jobsearch_002: 'kvalifikaciju', jobsearch_003: 'zanimanje', jobsearch_004: 'struku', jobsearch_005: 'pripravnika',
  jobsearch_006: 'zaposlenje', jobsearch_007: 'bonus', jobsearch_008: 'otkaz', jobsearch_009: 'zapošljavanje', jobsearch_010: 'nezaposlenost',
  jobsearch_011: 'sindikat', jobsearch_012: 'štrajk', jobsearch_013: 'prihod', jobsearch_014: 'sektor', jobsearch_015: 'industriju',
  jobsearch_016: 'očekivanje', jobsearch_017: 'nadoknadu', jobsearch_018: 'staž',
  // 3 Aralık: officialdom, 69. ünite. Elle yazıldı, kuraldan türetilmedi. notara, državljanina, carinika (canlı); katastar cansız, değişmez.
  officialdom_001: 'izvod', officialdom_002: 'prebivalište', officialdom_003: 'ministarstvo', officialdom_004: 'prevod', officialdom_005: 'notara',
  officialdom_006: 'apostil', officialdom_007: 'izjavu', officialdom_008: 'punomoćje', officialdom_009: 'birokratiju', officialdom_010: 'žalbu',
  officialdom_011: 'katastar', officialdom_012: 'državljanina', officialdom_013: 'azil', officialdom_014: 'carinika', officialdom_015: 'deklaraciju',
  officialdom_016: 'glasanje', officialdom_017: 'ovlašćenje',
  // 3 Aralık: city2, 70. ünite. Elle yazıldı, kuraldan türetilmedi. gradonačelnika (canlı), biciklistu (-a ile eril); toranj cansız, değişmez.
  city2_001: 'podvožnjak', city2_002: 'nadvožnjak', city2_003: 'pothodnik', city2_004: 'gradilište', city2_005: 'ivičnjak',
  city2_006: 'kanalizaciju', city2_007: 'vodovod', city2_008: 'banderu', city2_009: 'obilaznicu', city2_010: 'kontejner',
  city2_011: 'soliter', city2_012: 'hidrant', city2_013: 'rupu', city2_014: 'gradonačelnika', city2_015: 'kolovoz',
  city2_016: 'igralište', city2_017: 'šetalište', city2_018: 'dizalicu', city2_019: 'bager', city2_020: 'biciklistu',
  city2_021: 'toranj', city2_022: 'ćorsokak',
  // 3 Aralık: nature2, 71. ünite. Elle yazıldı, kuraldan türetilmedi. Hepsi cansız; visoravan dişil ama ünsüzle, yalınla aynı.
  nature2_001: 'visoravan', nature2_002: 'klisuru', nature2_003: 'deltu', nature2_004: 'greben', nature2_005: 'padinu',
  nature2_006: 'močvaru', nature2_007: 'ušće', nature2_008: 'zaliv', nature2_009: 'poluostrvo', nature2_010: 'rt',
  nature2_011: 'moreuz', nature2_012: 'šljunak', nature2_013: 'dinu', nature2_014: 'oazu', nature2_015: 'ravnicu',
  nature2_016: 'prašumu', nature2_017: 'glečer', nature2_018: 'lavinu', nature2_019: 'lavu', nature2_020: 'krater',
  nature2_021: 'plimu', nature2_022: 'oseku', nature2_023: 'kontinent', nature2_024: 'livadu',
  // 3 Aralık: hobbies, 72. ünite. Elle yazıldı, kuraldan türetilmedi. Canlılar -a: protivnika, pobednika, kolekcionara, goluba, člana; mamac cansız, yalınla aynı.
  hobbies_001: 'šah', hobbies_002: 'figuru', hobbies_003: 'partiju', hobbies_004: 'potez', hobbies_005: 'protivnika',
  hobbies_006: 'turnir', hobbies_007: 'pobednika', hobbies_008: 'pletenje', hobbies_009: 'vez', hobbies_010: 'klupko',
  hobbies_011: 'keramiku', hobbies_012: 'glinu', hobbies_013: 'zanat', hobbies_014: 'pecanje', hobbies_015: 'udicu',
  hobbies_016: 'mamac', hobbies_017: 'jahanje', hobbies_018: 'ronjenje', hobbies_019: 'jedrenje', hobbies_020: 'kolekcionara',
  hobbies_021: 'akvarijum', hobbies_022: 'goluba', hobbies_023: 'bilijar', hobbies_024: 'kockicu', hobbies_025: 'klub',
  hobbies_026: 'člana', hobbies_027: 'bend',
  // 3 Aralık: family2, 73. ünite. Elle yazıldı, kuraldan türetilmedi. Canlılar -a: nećaka, tasta, šuraka, devera, polubrata, očuha, dečaka; kayan a: blizanca, starca; pradeda -a ismi gibi: pradedu; smrt yalınla aynı.
  family2_001: 'rodbinu', family2_002: 'strinu', family2_003: 'ujnu', family2_004: 'nećaka', family2_005: 'sestričnu',
  family2_006: 'prababu', family2_007: 'pradedu', family2_008: 'tasta', family2_009: 'taštu', family2_010: 'šuraka',
  family2_011: 'svastiku', family2_012: 'devera', family2_013: 'zaovu', family2_014: 'polubrata', family2_015: 'polusestru',
  family2_016: 'očuha', family2_017: 'kumu', family2_018: 'krštenje', family2_019: 'trudnoću', family2_020: 'dečaka',
  family2_021: 'devojčicu', family2_022: 'blizanca', family2_023: 'starca', family2_024: 'staricu', family2_025: 'smrt',
  family2_026: 'sahranu', family2_027: 'groblje',
  // 3 Aralık: home2, 74. ünite. Elle yazıldı, kuraldan türetilmedi. Canlılar -a: električara, vodoinstalatera, molera, stolara, keramičara; valjak cansız (yalınla aynı).
  home2_001: 'bušilicu', home2_002: 'testeru', home2_003: 'valjak', home2_004: 'libelu', home2_005: 'burgiju',
  home2_006: 'osigurač', home2_007: 'slavinu', home2_008: 'žicu', home2_009: 'električara', home2_010: 'vodoinstalatera',
  home2_011: 'kreč', home2_012: 'gips', home2_013: 'silikon', home2_014: 'pukotinu', home2_015: 'vlagu',
  home2_016: 'molera', home2_017: 'stolara', home2_018: 'keramičara', home2_019: 'ciglu', home2_020: 'malter',
  home2_021: 'izolaciju', home2_022: 'farbu', home2_023: 'ventil', home2_024: 'tipl', home2_025: 'oluk',
  // 3 Aralık: food3, 75. ünite. Elle yazıldı, kuraldan türetilmedi. Hepsi cansız: eril yalınla aynı (prebranac, podvarak, kulen).
  food3_001: 'proju', food3_002: 'prebranac', food3_003: 'podvarak', food3_004: 'urnebes', food3_005: 'turšiju',
  food3_006: 'slaninu', food3_007: 'kulen', food3_008: 'pršutu', food3_009: 'teletinu', food3_010: 'kačamak',
  food3_011: 'lepinju', food3_012: 'krofnu', food3_013: 'tulumbu', food3_014: 'baklavu', food3_015: 'vanilicu',
  food3_016: 'pekmez', food3_017: 'kompot', food3_018: 'šljivovicu', food3_019: 'ražnjić', food3_020: 'krempitu',
};

const NOUNS = INITIAL_VOCABULARY.filter((word) => word.category === 'food' || word.category === 'objects');

function ruleAccusative(wordId: string): string {
  const word = INITIAL_VOCABULARY.find((item) => item.id === wordId)!;
  const noun = getNounGender(word.id, word.serbian, word.category)!;
  return toAccusative(word.serbian, noun).toLowerCase();
}

describe('akuzatif', () => {
  it('tablo yiyecek ve eşya isimlerinin tamamını kapsar', () => {
    expect(Object.keys(ACCUSATIVE_TRUTH).sort()).toEqual(NOUNS.map((word) => word.id).sort());
  });

  it('kural + cinsiyet verisi bağımsız tabloyu birebir üretir', () => {
    const mismatches = Object.entries(ACCUSATIVE_TRUTH)
      .filter(([id, expected]) => ruleAccusative(id) !== expected)
      .map(([id, expected]) => `${id}: beklenen ${expected}, kural ${ruleAccusative(id)}`);
    expect(mismatches).toEqual([]);
  });

  it('örnek cümlelerde nesne olarak geçen biçimle uyuşur', () => {
    // İkinci bağımsız kaynak: vocabularyData'daki örnek cümleler akuzatiften
    // ayrı yazıldı. "Pijem kafu", "Zatvori vrata", "Nosim naočare"...
    const inSentences = ['food_003', 'food_009', 'food_019', 'food_024', 'objects_003', 'objects_016', 'objects_027', 'objects_007', 'objects_008', 'objects_030', 'food_001', 'food_004'];
    const broken = inSentences.filter((id) => {
      const word = INITIAL_VOCABULARY.find((item) => item.id === id)!;
      const tokens = word.exampleSerbianFull.toLowerCase().split(/[\s,.!?]+/);
      return !tokens.includes(ruleAccusative(id));
    });
    expect(broken).toEqual([]);
  });

  it('500 kelimelik genişlemenin (D1 ile 318 isim) isim kategorilerindeki bütün isimler ikinci tabloda', () => {
    const categories = new Set(['schoolwork', 'wellbeing', 'kitchen', 'clothing', 'technology', 'journeys']);
    const newCategoryNouns = INITIAL_VOCABULARY.filter((word) => categories.has(word.category));
    expect(newCategoryNouns).toHaveLength(318);
    expect(newCategoryNouns.filter((word) => !(word.id in NEW_NOUNS_TRUTH)).map((word) => word.id)).toEqual([]);
  });

  it('8-10. ünite isimlerinde kural + veri bağımsız tabloyu birebir üretir', () => {
    const mismatches = Object.entries(NEW_NOUNS_TRUTH)
      .filter(([id, expected]) => ruleAccusative(id) !== expected)
      .map(([id, expected]) => `${id}: beklenen ${expected}, kural ${ruleAccusative(id)}`);
    expect(mismatches).toEqual([]);
  });

  it('8-10. ünite isimleri örnek cümlelerdeki nesne biçimiyle uyuşur', () => {
    // "Imam jednu sestru", "Uzmi jaknu", "U sredu imam pregled"...
    // Durumlardan: "Imam rezervaciju", "Jednu kartu", "idem na pijacu", "ima visoku temperaturu".
    const inSentences = ['family_006', 'body_008', 'body_010', 'body_011', 'body_015', 'body_016', 'calendar_001', 'calendar_003', 'calendar_007', 'restaurant_003', 'travel_005', 'shopping_002', 'health_007'];
    const broken = inSentences.filter((id) => {
      const word = INITIAL_VOCABULARY.find((item) => item.id === id)!;
      const tokens = word.exampleSerbianFull.toLowerCase().split(/[\s,.!?]+/);
      return !tokens.includes(ruleAccusative(id));
    });
    expect(broken).toEqual([]);
  });

  it('-a ile biten eril isim dişil gibi -u alır', () => {
    expect(toAccusative('deda', { gender: 'm', animate: true })).toBe('dedu');
    expect(toAccusative('tata', { gender: 'm', animate: true })).toBe('tatu');
  });

  it('veride yazılı düzensiz biçim kuralın önüne geçer', () => {
    expect(toAccusative('Otac', { gender: 'm', animate: true, accusative: 'oca' })).toBe('oca');
  });

  it('düzensiz biçimin açıklaması ezberlenmesi gerektiğini söyler', () => {
    const text = explainAccusative(getMessages('tr'), 'Otac', { gender: 'm', animate: true, accusative: 'oca' });
    expect(text).toContain('otac → oca');
    expect(text).toContain('Düzensiz');
  });

  it('canlı eril isim -a alır, cansız almaz', () => {
    expect(toAccusative('brat', { gender: 'm', animate: true })).toBe('brata');
    expect(toAccusative('prijatelj', { gender: 'm', animate: true })).toBe('prijatelja');
    expect(toAccusative('hleb', { gender: 'm' })).toBe('hleb');
  });

  it('büyük harfi korur', () => {
    expect(toAccusative('Kafa', { gender: 'f' })).toBe('Kafu');
    expect(toAccusative('KAFA', { gender: 'f' })).toBe('KAFU');
  });

  describe('dikkat dağıtıcılar', () => {
    it('doğru cevabı içermez ve tekrar etmez', () => {
      for (const word of NOUNS) {
        const correct = ruleAccusative(word.id);
        const distractors = accusativeDistractors(word.serbian, correct);
        expect(distractors).not.toContain(correct);
        expect(new Set(distractors).size).toBe(distractors.length);
      }
    });

    it('-a → -u kelimesinde yalın hâl tuzak olarak bulunur', () => {
      expect(accusativeDistractors('Kafa', 'kafu')).toContain('kafa');
    });

    it('iki harflik anlamsız biçim üretmez ("so" → su/sa)', () => {
      expect(accusativeDistractors('So', 'so').every((form) => form.length > 2)).toBe(true);
    });
  });

  it('açıklama doğru biçimi ve kuralı söyler', () => {
    const tr = getMessages('tr');
    expect(explainAccusative(tr, 'Kafa', { gender: 'f' })).toContain('kafa → kafu');
    expect(explainAccusative(tr, 'Vrata', { gender: 'n', pluralOnly: true })).toContain('Çoğul-only');
    expect(explainAccusative(tr, 'So', { gender: 'f' })).toContain('-a ile bitmeyen');
  });

  it('açıklama İngilizce arayüzde İngilizcedir', () => {
    expect(explainAccusative(getMessages('en'), 'Kafa', { gender: 'f' })).toBe('Feminine and ends in -a: -a becomes -u (kafa → kafu).');
  });
});
