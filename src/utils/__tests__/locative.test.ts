import { explainLocative, hasSibilarization, locativeDistractors, toLocative } from '@utils/locative';
import { toAccusative } from '@utils/accusative';
import { getNounGender } from '@data/nounData';
import { SITUATION_PLACE_IDS, WORKPLACES, locativePreposition, workersAt } from '@data/locativeData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { LOCATIVE_QUIZ_MIN_PLACES, generateGrammarQuiz, generateLessonFlow, locativeFrames } from '@services/quizService';
import { getMessages } from '@/i18n';

/**
 * Bağımsız doğruluk tablosu: 338 ismin lokativi. Kuraldan türetilmedi, dil
 * bilgisinden yazıldı. Kuralın zorlandığı yerler: ses değişimi (banci, knjizi,
 * nozi), kayan a (novcu, petku, vetru), -et genişlemesi (detetu, jajetu),
 * -l'li gövde (stolu, poslu), değişime girmeyen baki / ćerki ve çoğullar
 * (vratima, pantalonama, roditeljima).
 */
const TRUTH: Record<string, string> = {
  food_001: 'hlebu', food_002: 'vodi', food_003: 'kafi', food_004: 'čaju', food_005: 'mleku',
  food_006: 'soku', food_007: 'mesu', food_008: 'jagnjetu', food_009: 'piletini', food_010: 'ribi',
  food_011: 'krompiru', food_012: 'paradajzu', food_013: 'luku', food_014: 'pirinču', food_015: 'siru',
  food_016: 'jajetu', food_017: 'voću', food_018: 'povrću', food_019: 'jabuci', food_020: 'banani',
  food_021: 'soli', food_022: 'šećeru', food_023: 'supi', food_024: 'torti', food_025: 'vinu',
  food_026: 'govedini', food_027: 'svinjetini', food_028: 'palačinki',

  objects_001: 'kući', objects_002: 'stanu', objects_003: 'knjizi', objects_004: 'telefonu', objects_005: 'autu',
  objects_006: 'stolu', objects_007: 'stolici', objects_008: 'vratima', objects_009: 'prozoru', objects_010: 'krevetu',
  objects_011: 'ormaru', objects_012: 'torbi', objects_013: 'novcu', objects_014: 'ključu', objects_015: 'olovci',
  objects_016: 'svesci', objects_017: 'novčaniku', objects_018: 'kompjuteru', objects_019: 'televizoru', objects_020: 'frižideru',
  objects_021: 'šolji', objects_022: 'tanjiru', objects_023: 'kašici', objects_024: 'viljušci', objects_025: 'nožu',
  objects_026: 'ogledalu', objects_027: 'lampi', objects_028: 'kišobranu', objects_029: 'časovniku', objects_030: 'naočarima',

  numbers_001: 'nuli', numbers_014: 'hiljadi', numbers_015: 'satu', numbers_016: 'minutu', numbers_017: 'danu',
  numbers_018: 'nedelji', numbers_019: 'mesecu', numbers_020: 'godini', numbers_027: 'podnevu', numbers_028: 'ponoći',
  numbers_029: 'vremenu', numbers_030: 'trenutku',

  family_001: 'porodici', family_002: 'majci', family_003: 'ocu', family_004: 'roditeljima', family_005: 'bratu',
  family_006: 'sestri', family_007: 'sinu', family_008: 'ćerki', family_009: 'mužu', family_010: 'ženi',
  family_011: 'detetu', family_012: 'baki', family_013: 'dedi', family_014: 'prijatelju', family_015: 'bebi', family_016: 'prijateljici',

  body_001: 'glavi', body_002: 'ruci', body_003: 'nozi', body_004: 'oku', body_005: 'uhu',
  body_006: 'ustima', body_007: 'nosu', body_008: 'kosi', body_009: 'srcu', body_010: 'odeći',
  body_011: 'majici', body_012: 'pantalonama', body_013: 'haljini', body_014: 'cipelama', body_015: 'jakni',
  body_016: 'kapi', body_017: 'duksu',

  calendar_001: 'ponedeljku', calendar_002: 'utorku', calendar_003: 'sredi', calendar_004: 'četvrtku', calendar_005: 'petku',
  calendar_006: 'suboti', calendar_007: 'nedelji', calendar_008: 'proleću', calendar_009: 'letu', calendar_010: 'jeseni',
  calendar_011: 'zimi', calendar_012: 'suncu', calendar_013: 'kiši', calendar_014: 'snegu', calendar_015: 'vetru',
  calendar_016: 'oblaku', calendar_017: 'vikendu',

  places_001: 'gradu', places_002: 'selu', places_003: 'školi', places_004: 'poslu', places_005: 'kancelariji',
  places_006: 'parku', places_007: 'banci', places_008: 'pošti', places_009: 'kafiću', places_010: 'bioskopu',
  places_011: 'muzeju', places_012: 'univerzitetu', places_013: 'moru', places_014: 'reci', places_015: 'vrtiću', places_016: 'bazenu',

  adjectives_019: 'boji',

  restaurant_001: 'konobaru', restaurant_002: 'jelovniku', restaurant_003: 'rezervaciji', restaurant_004: 'računu',
  restaurant_005: 'napojnici', restaurant_006: 'čaši', restaurant_007: 'predjelu', restaurant_008: 'glavnom jelu',
  restaurant_009: 'dezertu', restaurant_010: 'preporuci', restaurant_011: 'vegetarijancu',

  health_001: 'lekaru', health_002: 'bolnici', health_003: 'apoteci', health_004: 'leku', health_007: 'temperaturi',
  health_008: 'pregledu', health_010: 'receptu', health_011: 'zubu', health_012: 'zdravlju',

  shopping_001: 'prodavnici', shopping_002: 'pijaci', shopping_003: 'ceni', shopping_007: 'kasi', shopping_008: 'kartici', shopping_013: 'dinaru', shopping_014: 'evru',
  shopping_009: 'gotovini', shopping_010: 'kesi', shopping_011: 'veličini', shopping_012: 'popustu',

  travel_001: 'autobusu', travel_002: 'vozu', travel_003: 'stanici', travel_004: 'aerodromu', travel_005: 'karti',
  travel_009: 'ulici', travel_010: 'mapi', travel_011: 'hotelu',

  produce_001: 'krušci', produce_002: 'šljivi', produce_003: 'breskvi', produce_004: 'kajsiji', produce_005: 'trešnji',
  produce_006: 'višnji', produce_007: 'jagodi', produce_008: 'malini', produce_009: 'grožđu', produce_010: 'lubenici',
  produce_011: 'dinji', produce_012: 'pomorandži', produce_013: 'limunu', produce_014: 'smokvi', produce_015: 'krastavcu',
  produce_016: 'paprici', produce_017: 'šargarepi', produce_018: 'kupusu', produce_019: 'spanaću', produce_020: 'salati',
  produce_021: 'grašku', produce_022: 'pasulju', produce_023: 'pečurci', produce_024: 'kukuruzu',
  produce_025: 'borovnici', produce_026: 'mandarini', produce_027: 'tikvici', produce_028: 'karfiolu', produce_029: 'cvekli', produce_030: 'maslini', produce_031: 'sočivu', produce_032: 'bundevi',

  weather_010: 'magli', weather_011: 'oluji', weather_012: 'stepenu', weather_013: 'prognozi', weather_014: 'ledu',

  jobs_001: 'učitelju', jobs_002: 'profesoru', jobs_003: 'studentu', jobs_004: 'prodavcu', jobs_005: 'kuvaru',
  jobs_006: 'pekaru', jobs_007: 'apotekaru', jobs_008: 'poštaru', jobs_009: 'frizeru', jobs_010: 'mesaru',
  jobs_011: 'glumcu', jobs_012: 'vozaču', jobs_013: 'radniku', jobs_014: 'policajcu', jobs_015: 'pekari',
  jobs_016: 'mesari', jobs_017: 'knjižari', jobs_018: 'biblioteci', jobs_019: 'fakultetu', jobs_020: 'pozorištu',
  jobs_021: 'fabrici', jobs_022: 'restoranu', jobs_023: 'poslastičarnici', jobs_024: 'salonu',
  jobs_025: 'bibliotekaru', jobs_026: 'vatrogascu', jobs_027: 'cvećari', jobs_028: 'samoposluzi', jobs_029: 'trafici', jobs_030: 'kafani', jobs_031: 'radionici', jobs_032: 'laboratoriji',

  home_001: 'sobi', home_002: 'kuhinji', home_003: 'kupatilu', home_004: 'terasi', home_005: 'dvorištu',
  home_006: 'vrtu', home_007: 'zidu', home_008: 'krovu', home_009: 'liftu', home_010: 'ćebetu',
  home_011: 'jastuku', home_012: 'peškiru', home_013: 'sapunu', home_014: 'tepihu', home_015: 'zavesi',
  home_016: 'kauču', home_017: 'polici', home_018: 'šporetu', home_019: 'komšiji', home_020: 'adresi', home_021: 'toaletu', home_022: 'ogradi', home_023: 'ćilimu', home_024: 'komšinici',

  animals_001: 'psu', animals_002: 'mački', animals_003: 'ptici', animals_004: 'konju', animals_005: 'kravi',
  animals_006: 'svinji', animals_007: 'ovci', animals_008: 'kokoški', animals_009: 'patki', animals_010: 'medvedu',
  animals_011: 'vuku', animals_012: 'lisici', animals_013: 'mišu', animals_014: 'pčeli', animals_015: 'leptiru',
  animals_016: 'kornjači', animals_017: 'slonu', animals_018: 'lavu', animals_019: 'majmunu', animals_020: 'životinji', animals_021: 'kozi', animals_022: 'veverici', animals_023: 'tigru', animals_024: 'žirafi',

  nature_001: 'drvetu', nature_002: 'cvetu', nature_003: 'šumi', nature_004: 'planini', nature_005: 'jezeru',
  nature_006: 'nebu', nature_007: 'zvezdi', nature_008: 'travi', nature_009: 'listu', nature_010: 'kamenu',
  nature_011: 'pesku', nature_012: 'ostrvu', nature_013: 'plaži', nature_014: 'obali', nature_015: 'brdu',
  nature_016: 'polju', nature_017: 'vazduhu', nature_018: 'zemlji', nature_019: 'vatri', nature_020: 'cveću', nature_021: 'mesečini', nature_022: 'uvali', nature_023: 'steni', nature_024: 'žbunu',

  countries_001: 'srbiji', countries_002: 'turskoj', countries_003: 'engleskoj', countries_004: 'nemačkoj', countries_005: 'francuskoj',
  countries_006: 'italiji', countries_007: 'grčkoj', countries_008: 'rusiji', countries_009: 'americi', countries_010: 'hrvatskoj',
  countries_011: 'evropi', countries_012: 'beogradu', countries_013: 'istanbulu', countries_014: 'državi', countries_015: 'granici',
  countries_016: 'pasošu', countries_017: 'jeziku', countries_018: 'srbinu', countries_019: 'turčinu', countries_020: 'strancu', countries_021: 'španiji', countries_022: 'austriji', countries_023: 'srpkinji', countries_024: 'turkinji',

  freetime_001: 'fudbalu', freetime_002: 'košarci', freetime_003: 'muzici', freetime_004: 'filmu', freetime_005: 'pesmi',
  freetime_006: 'gitari', freetime_007: 'igri', freetime_008: 'utakmici', freetime_009: 'odmoru', freetime_010: 'izletu',
  freetime_011: 'sportu', freetime_012: 'šetnji', freetime_013: 'slici', freetime_014: 'fotografiji', freetime_015: 'koncertu',
  freetime_016: 'plesu', freetime_017: 'hobiju', freetime_018: 'rođendanu', freetime_019: 'poklonu', freetime_020: 'žurci', freetime_021: 'tenisu', freetime_022: 'pikniku', freetime_023: 'festivalu', freetime_024: 'balonu',

  city_001: 'tramvaju', city_002: 'taksiju', city_003: 'biciklu', city_004: 'avionu', city_005: 'brodu',
  city_006: 'mostu', city_007: 'trgu', city_008: 'zgradi', city_009: 'crkvi', city_010: 'centru',
  city_011: 'semaforu', city_012: 'raskrsnici', city_013: 'parkingu', city_014: 'saobraćaju', city_015: 'trotoaru',
  city_016: 'ulazu', city_017: 'izlazu', city_018: 'putu', city_019: 'gužvi', city_020: 'sedištu', city_021: 'čamcu', city_022: 'stadionu', city_023: 'kiosku', city_024: 'fontani',

  // Okul/iş ve sağlık/duygu: kayan a (zadatku, sastanku, projektu, kašlju, snu, rancu), ramenu, leđima; ses değişimi (gramatici, tuzi, brizi).
  schoolwork_001: 'učeniku', schoolwork_002: 'učenici', schoolwork_003: 'razredu', schoolwork_004: 'učionici', schoolwork_005: 'času',
  schoolwork_006: 'lekciji', schoolwork_007: 'zadatku', schoolwork_008: 'ispitu', schoolwork_009: 'oceni', schoolwork_010: 'pitanju',
  schoolwork_011: 'odgovoru', schoolwork_012: 'reči', schoolwork_013: 'rečenici', schoolwork_014: 'rečniku', schoolwork_015: 'gramatici',
  schoolwork_016: 'papiru', schoolwork_017: 'tabli', schoolwork_018: 'gumici', schoolwork_019: 'lenjiru', schoolwork_020: 'rancu',
  schoolwork_021: 'raspustu', schoolwork_022: 'predmetu', schoolwork_023: 'istoriji', schoolwork_024: 'matematici', schoolwork_025: 'geografiji',
  schoolwork_026: 'fizici', schoolwork_027: 'hemiji', schoolwork_028: 'diplomi', schoolwork_029: 'direktoru', schoolwork_030: 'šefu',
  schoolwork_031: 'sastanku', schoolwork_032: 'plati', schoolwork_033: 'ugovoru', schoolwork_034: 'firmi', schoolwork_035: 'iskustvu',
  schoolwork_036: 'projektu', schoolwork_037: 'pauzi', schoolwork_038: 'smeni', schoolwork_039: 'penziji', schoolwork_040: 'inženjeru',
  schoolwork_041: 'advokatu', schoolwork_042: 'programeru', schoolwork_043: 'novinaru', schoolwork_044: 'zubaru', schoolwork_045: 'pilotu',
  schoolwork_046: 'seljaku', schoolwork_047: 'piscu', schoolwork_048: 'konobarici', schoolwork_049: 'kupcu', schoolwork_050: 'sekretarici', schoolwork_051: 'tekstu', schoolwork_052: 'strani', schoolwork_053: 'bojici', schoolwork_054: 'kalkulatoru', schoolwork_055: 'biologiji',

  wellbeing_001: 'bolu', wellbeing_002: 'prehladi', wellbeing_003: 'gripu', wellbeing_004: 'kašlju', wellbeing_005: 'groznici',
  wellbeing_006: 'alergiji', wellbeing_007: 'tableti', wellbeing_008: 'sirupu', wellbeing_009: 'flasteru', wellbeing_010: 'zavoju',
  wellbeing_011: 'pacijentu', wellbeing_012: 'ordinaciji', wellbeing_013: 'terminu', wellbeing_014: 'toplomeru', wellbeing_015: 'povredi',
  wellbeing_016: 'rani', wellbeing_017: 'bolesti', wellbeing_018: 'stomaku', wellbeing_019: 'grlu', wellbeing_020: 'leđima',
  wellbeing_021: 'ramenu', wellbeing_022: 'licu', wellbeing_023: 'prstu', wellbeing_024: 'kolenu', wellbeing_025: 'koži',
  wellbeing_026: 'vratu', wellbeing_027: 'osmehu', wellbeing_028: 'suzi', wellbeing_029: 'strahu', wellbeing_030: 'ljubavi',
  wellbeing_031: 'sreći', wellbeing_032: 'tuzi', wellbeing_033: 'radosti', wellbeing_034: 'ljutnji', wellbeing_035: 'osećaju',
  wellbeing_036: 'brizi', wellbeing_037: 'nadi', wellbeing_038: 'miru', wellbeing_039: 'stresu', wellbeing_040: 'snu',
  wellbeing_041: 'umoru', wellbeing_042: 'raspoloženju', wellbeing_043: 'vežbi', wellbeing_044: 'teretani', wellbeing_045: 'dijeti',
  wellbeing_046: 'vitaminu', wellbeing_047: 'težini', wellbeing_048: 'visini', wellbeing_049: 'masaži', wellbeing_050: 'glavobolji', wellbeing_051: 'mučnini', wellbeing_052: 'upali', wellbeing_053: 'tišini',

  // Mutfak ve kıyafet/alışveriş: kayan a (loncu, doručku, ručku), maslacu (a düşmez), -et (sirćetu, dugmetu), ses değişimi (pavlaci, patici, kašičici).
  kitchen_001: 'loncu', kitchen_002: 'tiganju', kitchen_003: 'šerpi', kitchen_004: 'činiji', kitchen_005: 'flaši',
  kitchen_006: 'tegli', kitchen_007: 'kutiji', kitchen_008: 'salveti', kitchen_009: 'stolnjaku', kitchen_010: 'rerni',
  kitchen_011: 'sudoperi', kitchen_012: 'česmi', kitchen_013: 'ulju', kitchen_014: 'sirćetu', kitchen_015: 'biberu',
  kitchen_016: 'brašnu', kitchen_017: 'maslacu', kitchen_018: 'jogurtu', kitchen_019: 'pavlaci', kitchen_020: 'kobasici',
  kitchen_021: 'testenini', kitchen_022: 'pici', kitchen_023: 'sendviču', kitchen_024: 'kolaču', kitchen_025: 'keksu',
  kitchen_026: 'čokoladi', kitchen_027: 'medu', kitchen_028: 'džemu', kitchen_029: 'orahu', kitchen_030: 'čorbi',
  kitchen_031: 'gulašu', kitchen_032: 'kifli', kitchen_033: 'pecivu', kitchen_034: 'bureku', kitchen_035: 'ajvaru',
  kitchen_036: 'kajmaku', kitchen_037: 'pljeskavici', kitchen_038: 'doručku', kitchen_039: 'ručku', kitchen_040: 'večeri',
  kitchen_041: 'užini', kitchen_042: 'ukusu', kitchen_043: 'pivu', kitchen_044: 'rakiji', kitchen_045: 'limunadi',
  kitchen_046: 'sladoledu', kitchen_047: 'kašičici', kitchen_048: 'hrani', kitchen_049: 'piću', kitchen_050: 'jelu', kitchen_051: 'porciji', kitchen_052: 'apetitu', kitchen_053: 'zalogaju',

  clothing_001: 'košulji', clothing_002: 'suknji', clothing_003: 'džemperu', clothing_004: 'kaputu', clothing_005: 'šalu',
  clothing_006: 'rukavici', clothing_007: 'čarapi', clothing_008: 'kravati', clothing_009: 'kaišu', clothing_010: 'odelu',
  clothing_011: 'pidžami', clothing_012: 'mantilu', clothing_013: 'prstenu', clothing_014: 'ogrlici', clothing_015: 'minđuši',
  clothing_016: 'tašni', clothing_017: 'koferu', clothing_018: 'džepu', clothing_019: 'dugmetu', clothing_020: 'rukavu',
  clothing_021: 'pamuku', clothing_022: 'vuni', clothing_023: 'svili', clothing_024: 'bluzi', clothing_025: 'šeširu',
  clothing_026: 'prsluku', clothing_027: 'čizmi', clothing_028: 'patici', clothing_029: 'kabini', clothing_030: 'izlogu',
  clothing_031: 'garanciji', clothing_032: 'kusuru', clothing_033: 'kovanici', clothing_034: 'novčanici', clothing_035: 'bankomatu',
  clothing_036: 'supermarketu', clothing_037: 'butiku', clothing_038: 'rasprodaji', clothing_039: 'ponudi', clothing_040: 'kupovini',
  clothing_041: 'prodavačici', clothing_042: 'korpi', clothing_043: 'paketu', clothing_044: 'broju', clothing_045: 'modi',
  clothing_046: 'kvalitetu', clothing_047: 'narudžbini', clothing_048: 'dostavi', clothing_049: 'trgovini', clothing_050: 'stilu', clothing_051: 'cenovniku', clothing_052: 'modelu',

  // Teknoloji/ev ve yolculuk/doğa: četki (-tk-, ses değişimi yok), poruci/fioci/luci/senci (ses değişimi), kayan a (polasku, dolasku), pravcu.
  technology_001: 'laptopu', technology_002: 'tabletu', technology_003: 'ekranu', technology_004: 'tastaturi', technology_005: 'punjaču',
  technology_006: 'bateriji', technology_007: 'kablu', technology_008: 'internetu', technology_009: 'mreži', technology_010: 'šifri',
  technology_011: 'poruci', technology_012: 'imejlu', technology_013: 'aplikaciji', technology_014: 'programu', technology_015: 'fajlu',
  technology_016: 'fotoaparatu', technology_017: 'kameri', technology_018: 'zvučniku', technology_019: 'štampaču', technology_020: 'pozivu',
  technology_021: 'sajtu', technology_022: 'struji', technology_023: 'utičnici', technology_024: 'sijalici', technology_025: 'mašini',
  technology_026: 'usisivaču', technology_027: 'pegli', technology_028: 'fenu', technology_029: 'četki', technology_030: 'umivaoniku',
  technology_031: 'tušu', technology_032: 'fioci', technology_033: 'hodniku', technology_034: 'podrumu', technology_035: 'tavanu',
  technology_036: 'balkonu', technology_037: 'garaži', technology_038: 'fotelji', technology_039: 'zvonu', technology_040: 'grejanju',
  technology_041: 'klimi', technology_042: 'sveći', technology_043: 'kanti', technology_044: 'smeću', technology_045: 'metli',
  technology_046: 'kofi', technology_047: 'čekiću', technology_048: 'ekseru', technology_049: 'alatu', technology_050: 'signalu', technology_051: 'monitoru', technology_052: 'mikrofonu', technology_053: 'kanalu',

  journeys_001: 'putovanju', journeys_002: 'prtljagu', journeys_003: 'letu', journeys_004: 'kapiji', journeys_005: 'vizi',
  journeys_006: 'carini', journeys_007: 'smeštaju', journeys_008: 'recepciji', journeys_009: 'hostelu', journeys_010: 'kampu',
  journeys_011: 'šatoru', journeys_012: 'razglednici', journeys_013: 'suveniru', journeys_014: 'menjačnici', journeys_015: 'peronu',
  journeys_016: 'kašnjenju', journeys_017: 'polasku', journeys_018: 'dolasku', journeys_019: 'autoputu', journeys_020: 'pumpi',
  journeys_021: 'benzinu', journeys_022: 'gumi', journeys_023: 'kamionu', journeys_024: 'motoru', journeys_025: 'vozilu',
  journeys_026: 'luci', journeys_027: 'tunelu', journeys_028: 'pravcu', journeys_029: 'severu', journeys_030: 'jugu',
  journeys_031: 'istoku', journeys_032: 'zapadu', journeys_033: 'kraju', journeys_034: 'pećini', journeys_035: 'vodopadu',
  journeys_036: 'dolini', journeys_037: 'potoku', journeys_038: 'talasu', journeys_039: 'pustinji', journeys_040: 'okeanu',
  journeys_041: 'vrhu', journeys_042: 'stazi', journeys_043: 'svetu', journeys_044: 'prirodi', journeys_045: 'pejzažu',
  journeys_046: 'grani', journeys_047: 'lišću', journeys_048: 'senci', journeys_049: 'pogledu', journeys_050: 'razdaljini', journeys_051: 'terminalu', journeys_052: 'stjuardesi',
  furniture_001: 'dnevnoj sobi', furniture_002: 'spavaćoj sobi', furniture_003: 'trpezariji', furniture_004: 'predsoblju',
  furniture_005: 'nameštaju', furniture_006: 'dvosedu', furniture_007: 'trosedu', furniture_008: 'stočiću',
  furniture_009: 'komodi', furniture_010: 'regalu', furniture_011: 'ormariću', furniture_012: 'klupi',
  furniture_013: 'vitrini', furniture_014: 'čiviluku', furniture_015: 'lusteru', furniture_016: 'parketu',
  furniture_017: 'podu', furniture_018: 'plafonu', furniture_019: 'stepenicama', furniture_020: 'pregradi',
  furniture_021: 'kaminu', furniture_022: 'radijatoru', furniture_023: 'prekidaču', furniture_024: 'bravi',
  furniture_025: 'kvaci', furniture_026: 'ramu', furniture_027: 'vazi', furniture_028: 'saksiji',
  furniture_029: 'biljci', furniture_030: 'otiraču', furniture_031: 'roletni', furniture_032: 'jorganu',
  furniture_033: 'posteljini', furniture_034: 'čaršavu', furniture_035: 'jastučnici', furniture_036: 'dušeku',
  furniture_037: 'prekrivaču', furniture_038: 'igrački', furniture_039: 'lutki', furniture_040: 'lopti',
  furniture_041: 'kolevci', furniture_042: 'uglu', furniture_043: 'spratu', furniture_044: 'prizemlju',
  furniture_045: 'stanaru', furniture_046: 'stanodavcu', furniture_047: 'kiriji', furniture_048: 'selidbi',
  furniture_049: 'komšiluku', furniture_050: 'svetlu', household_001: 'vešu', household_002: 'veš-mašini', furniture_051: 'potkrovlju', furniture_052: 'garderoberu', furniture_053: 'utikaču', furniture_054: 'pločici', furniture_055: 'ukrasu', furniture_056: 'navlaci', furniture_057: 'uzglavlju', furniture_058: 'slagalici', furniture_059: 'autiću', furniture_060: 'klackalici', furniture_061: 'toboganu', furniture_062: 'depozitu', furniture_063: 'oglasu', furniture_064: 'cimeru',
  household_003: 'sušilici', household_004: 'zamrzivaču', household_005: 'ringli', household_006: 'plinu',
  household_007: 'bojleru', household_008: 'drvima', household_009: 'krpi', household_010: 'sunđeru',
  household_011: 'deterdžentu', household_012: 'prašku', household_013: 'prašini', household_014: 'mrlji',
  household_015: 'đubretu', household_016: 'lavoru', household_017: 'igli', household_018: 'koncu',
  household_019: 'makazama', household_020: 'šrafcigeru', household_021: 'merdevinama', household_022: 'odvodu',
  household_023: 'dimnjaku', household_024: 'uglju', household_025: 'sekiri', household_026: 'šibici',
  household_027: 'upaljaču', household_028: 'čajniku', household_029: 'tosteru', household_030: 'mikseru',
  household_031: 'aspiratoru', household_032: 'poklopcu', household_033: 'dasci', household_034: 'oklagiji',
  household_035: 'posuđu', household_036: 'pranju', household_037: 'peglanju', household_038: 'spremanju',
  household_039: 'kuvanju', household_040: 'redu', household_041: 'neredu', household_042: 'kvaru',
  household_043: 'majstoru', household_044: 'popravci', household_045: 'domaćici', household_046: 'domaćinu',
  household_047: 'gostu', household_048: 'obavezi', household_049: 'četkici', household_050: 'sredstvu', household_051: 'omekšivaču', household_052: 'blenderu', household_053: 'gorivu', household_054: 'pajalici', household_055: 'šrafu', household_056: 'lepku', household_057: 'kutlači', household_058: 'priboru',
  life_001: 'prazniku', life_002: 'uspehu', life_003: 'primeru', life_004: 'rodu',
  life_005: 'nastavku', life_006: 'detinjstvu', life_007: 'mladosti', life_008: 'starosti',
  life_009: 'odluci', life_010: 'planeti', life_011: 'životu', life_012: 'rođenju',
  life_013: 'venčanju', life_014: 'svadbi', life_015: 'slavlju', life_016: 'slavi',
  life_017: 'božiću', life_018: 'uskrsu', life_019: 'novoj godini', life_020: 'tradiciji',
  life_021: 'običaju', life_022: 'kulturi', life_023: 'budućnosti', life_024: 'prošlosti',
  life_025: 'generaciji', life_026: 'mladiću', life_027: 'devojci', life_028: 'momku',
  life_029: 'rođaku', life_030: 'tetki', life_031: 'ujaku', life_032: 'stricu',
  life_033: 'unuku', life_034: 'unuci', life_035: 'supruzi', life_036: 'suprugu',
  life_037: 'braku', life_038: 'vezi', life_039: 'cilju', life_040: 'planu',
  life_041: 'šansi', life_042: 'prilici', life_043: 'problemu', life_044: 'rešenju',
  life_045: 'grešci', life_046: 'izboru', life_047: 'razlogu', life_048: 'promeni',
  life_049: 'početku', life_050: 'sećanju', life_051: 'kolu', life_052: 'nošnji', life_053: 'zdravici', life_054: 'odrastanju', life_055: 'vereniku', life_056: 'snaji', life_057: 'zetu', life_058: 'nameri',
  // 25 Kasım: errands (resmî işler), 44. ünite. Elle yazıldı, kuraldan türetilmedi.
  errands_001: 'opštini', errands_002: 'šalteru', errands_003: 'formularu', errands_004: 'potpisu',
  errands_005: 'ličnoj karti', errands_006: 'uplatnici', errands_007: 'pismu', errands_008: 'koverti',
  errands_009: 'blagajni', errands_010: 'dokumentu', errands_011: 'zahtevu', errands_012: 'pečatu',
  errands_013: 'službeniku', errands_014: 'službenici', errands_015: 'kreditu', errands_016: 'taksi',
  errands_017: 'roku', errands_018: 'ambasadi', errands_019: 'dozvoli', errands_020: 'osiguranju',
  errands_021: 'pošiljci', errands_022: 'kuriru', errands_023: 'potvrdi', errands_024: 'iznosu',
  errands_025: 'policiji', errands_026: 'proviziji', errands_027: 'kopiji', errands_028: 'stranci',
  errands_029: 'čekaonici', errands_030: 'kazni', errands_031: 'porezu', errands_032: 'overi',
  errands_033: 'zakonu', errands_052: 'državljanstvu', errands_054: 'prijavi', errands_056: 'pakovanju', errands_057: 'kamati', errands_058: 'sudu', errands_059: 'pravilu', errands_060: 'konzulatu', errands_063: 'prilogu', errands_064: 'originalu',
  // 26 Kasım: feelings (duygular), 45. ünite. Elle yazıldı, kuraldan türetilmedi.
  feelings_001: 'besu', feelings_002: 'osećanju', feelings_003: 'dosadi', feelings_004: 'želji',
  feelings_005: 'smehu', feelings_006: 'plaču', feelings_007: 'poljupcu', feelings_008: 'zagrljaju',
  feelings_009: 'mržnji', feelings_010: 'zavisti', feelings_011: 'ponosu', feelings_012: 'sramoti',
  feelings_013: 'stidu', feelings_014: 'hrabrosti', feelings_015: 'strpljenju', feelings_016: 'šali',
  feelings_017: 'vicu', feelings_018: 'zabavi', feelings_019: 'uzbuđenju', feelings_020: 'iznenađenju', feelings_058: 'kajanju', feelings_059: 'panici', feelings_060: 'humoru', feelings_062: 'poverenju', feelings_063: 'samopouzdanju',
  // 26 Kasım: directions (yol tarifi), 46. ünite. Elle yazıldı, kuraldan türetilmedi.
  directions_001: 'presedanju', directions_002: 'trolejbusu', directions_003: 'liniji', directions_004: 'putniku',
  directions_005: 'pešaku', directions_006: 'kontroloru', directions_007: 'znaku', directions_008: 'putokazu',
  directions_009: 'kilometru', directions_010: 'metru', directions_011: 'skretanju', directions_012: 'naselju',
  directions_013: 'predgrađu', directions_014: 'stajalištu', directions_015: 'pruzi', directions_016: 'prolazu',
  directions_017: 'vožnji', directions_018: 'odredištu', directions_019: 'bulevaru', directions_020: 'spomeniku',
  directions_021: 'prevozu',
  // 26 Kasım: routine (gün düzeni), 47. ünite. Elle yazıldı, kuraldan türetilmedi.
  routine_001: 'jutru', routine_002: 'budilniku', routine_003: 'rasporedu', routine_004: 'navici',
  routine_005: 'obroku', routine_006: 'kalendaru', routine_007: 'podsetniku', routine_008: 'češlju',
  routine_009: 'brijaču', routine_010: 'šamponu', routine_011: 'kremi', routine_012: 'parfemu',
  routine_013: 'dezodoransu', routine_014: 'frizuri',
  // 27 Kasım: work (iş ve ofis), 48. ünite. Elle yazıldı, kuraldan türetilmedi. kolegi (*kolezi değil), belešci, obuci.
  work_001: 'kolegi', work_002: 'poslodavcu', work_003: 'kandidatu', work_004: 'menadžeru', work_005: 'vlasniku',
  work_006: 'timu', work_007: 'intervjuu', work_008: 'izveštaju', work_009: 'konkursu', work_010: 'rezultatu',
  work_011: 'uslovu', work_012: 'biografiji', work_013: 'karijeri', work_014: 'povišici', work_015: 'praksi',
  work_016: 'obuci', work_017: 'prezentaciji', work_018: 'fascikli', work_019: 'belešci', work_020: 'unapređenju',
  work_021: 'bolovanju', work_022: 'odeljenju',
  // 28 Kasım: education (okul ve üniversite), 49. ünite. Elle yazıldı, kuraldan türetilmedi. Lokativ datifle aynı.
  education_001: 'predavanju', education_002: 'semestru', education_003: 'indeksu', education_004: 'stipendiji', education_005: 'školarini',
  education_006: 'menzi', education_007: 'amfiteatru', education_008: 'smeru', education_009: 'eseju', education_010: 'udžbeniku',
  education_011: 'lektiri', education_012: 'kredi', education_013: 'proseku', education_014: 'znanju', education_015: 'obrazovanju',
  education_016: 'čitaonici', education_017: 'književnosti', education_018: 'pernici', education_019: 'takmičenju', education_020: 'nagradi',
  education_021: 'gimnaziji', education_022: 'maturi', education_023: 'brucošu', education_024: 'izostanku', education_025: 'kolokvijumu',
  education_026: 'eksperimentu', education_027: 'ekskurziji', education_028: 'gradivu',
  // 28 Kasım: media, 50. ünite. Elle yazıldı. Lokativ datifle aynı.
  media_001: 'vesti', media_002: 'emisiji', media_003: 'pretplati', media_004: 'novinama', media_005: 'časopisu',
  media_006: 'članku', media_007: 'reklami', media_008: 'seriji', media_009: 'voditelju', media_010: 'gledaocu',
  media_011: 'slušaocu', media_012: 'čitaocu', media_013: 'radiju', media_014: 'kritici', media_015: 'naslovu',
  media_016: 'izdanju', media_017: 'štampi', media_018: 'objavi', media_019: 'komentaru', media_020: 'snimku',
  media_021: 'anteni', media_022: 'izvoru', media_023: 'istini', media_024: 'glasini', media_025: 'anketi',
  media_026: 'dokumentarcu', media_027: 'uredniku', media_028: 'skandalu', media_029: 'kvizu', media_030: 'tajni',
  // 28 Kasım: relationships, 51. ünite. Elle yazıldı. Lokativ datifle aynı.
  relationships_001: 'razvodu', relationships_002: 'poznaniku', relationships_003: 'svađi', relationships_004: 'prijateljstvu', relationships_005: 'poštovanju',
  relationships_006: 'podršci', relationships_007: 'uvredi', relationships_008: 'izvinjenju', relationships_009: 'dogovoru', relationships_010: 'sukobu',
  relationships_011: 'nesporazumu', relationships_012: 'svedoku', relationships_013: 'kumu', relationships_014: 'mladoženji', relationships_015: 'svekrvi',
  relationships_016: 'svekru', relationships_017: 'vernosti', relationships_018: 'izdaji', relationships_019: 'druženju', relationships_020: 'poseti',
  relationships_021: 'samcu', relationships_022: 'udovici', relationships_023: 'udovcu', relationships_024: 'simpatiji', relationships_025: 'izlasku',
  relationships_026: 'partneru', relationships_027: 'veridbi', relationships_028: 'godišnjici',
  // 28 Kasım: sport, 52. ünite. Elle yazıldı. Lokativ datifle aynı: na terenu, u drugom poluvremenu, o snazi.
  sport_001: 'treningu', sport_002: 'pobedi', sport_003: 'porazu', sport_004: 'golu', sport_005: 'igraču',
  sport_006: 'treneru', sport_007: 'navijaču', sport_008: 'sudiji', sport_009: 'terenu', sport_010: 'plivanju',
  sport_011: 'trčanju', sport_012: 'odbojci', sport_013: 'rukometu', sport_014: 'skijanju', sport_015: 'šampionu',
  sport_016: 'medalji', sport_017: 'kondiciji', sport_018: 'mišiću', sport_019: 'maratonu', sport_020: 'prvenstvu',
  sport_021: 'sezoni', sport_022: 'sportisti', sport_023: 'rekordu', sport_024: 'poluvremenu', sport_025: 'kapitenu',
  sport_026: 'dresu', sport_027: 'reketu', sport_028: 'snazi',
  // 28 Kasım: environment, 53. ünite. Elle yazıldı. Lokativ datifle aynı: u elektrani, o zagađenju, u semenu.
  environment_001: 'zagađenju', environment_002: 'smogu', environment_003: 'dimu', environment_004: 'buci', environment_005: 'atmosferi',
  environment_006: 'ekologiji', environment_007: 'otpadu', environment_008: 'reciklaži', environment_009: 'plastici', environment_010: 'ambalaži',
  environment_011: 'kartonu', environment_012: 'energiji', environment_013: 'nafti', environment_014: 'elektrani', environment_015: 'toploti',
  environment_016: 'suši', environment_017: 'poplavi', environment_018: 'zemljotresu', environment_019: 'požaru', environment_020: 'vulkanu',
  environment_021: 'mrazu', environment_022: 'munji', environment_023: 'zaštiti', environment_024: 'vrsti', environment_025: 'semenu',
  environment_026: 'insektu', environment_027: 'mravu', environment_028: 'zmiji',
  // 29 Kasım: celebrations, 54. ünite. Elle yazıldı. Lokativ datifle aynı: na vašaru, u džamiji, o Bajramu.
  celebrations_001: 'čestitki', celebrations_002: 'pozivnici', celebrations_003: 'vatrometu', celebrations_004: 'dočeku', celebrations_005: 'karnevalu',
  celebrations_006: 'vašaru', celebrations_007: 'kostimu', celebrations_008: 'gozbi', celebrations_009: 'trpezi', celebrations_010: 'pečenju',
  celebrations_011: 'sarmi', celebrations_012: 'česnici', celebrations_013: 'badnjaku', celebrations_014: 'žitu', celebrations_015: 'imendanu',
  celebrations_016: 'bajramu', celebrations_017: 'ramazanu', celebrations_018: 'postu', celebrations_019: 'džamiji', celebrations_020: 'molitvi',
  celebrations_021: 'ikoni', celebrations_022: 'svešteniku', celebrations_023: 'anđelu', celebrations_024: 'nevesti', celebrations_025: 'muzičaru',
  celebrations_026: 'orkestru', celebrations_027: 'trubi', celebrations_028: 'harmonici',
  // 29 Kasım: abstract (soyut kavramlar), 57. ünite. Elle yazıldı, kuraldan türetilmedi. Lokativ datifle aynı: o razlici, u ulozi, o napretku, o slobodi.
  abstract_001: 'ideji', abstract_002: 'mišljenju', abstract_003: 'stavu', abstract_004: 'utisku', abstract_005: 'činjenici',
  abstract_006: 'dokazu', abstract_007: 'temi', abstract_008: 'pojmu', abstract_009: 'teoriji', abstract_010: 'razlici',
  abstract_011: 'sličnosti', abstract_012: 'mogućnosti', abstract_013: 'situaciji', abstract_014: 'sudbini', abstract_015: 'sumnji',
  abstract_016: 'pažnji', abstract_017: 'neuspehu', abstract_018: 'napretku', abstract_019: 'vrednosti', abstract_020: 'odgovornosti',
  abstract_021: 'slobodi', abstract_022: 'pravdi', abstract_023: 'ulozi', abstract_024: 'značaju', abstract_025: 'načinu',
  abstract_026: 'uticaju', abstract_027: 'sistemu', abstract_028: 'prednosti', abstract_029: 'riziku', abstract_030: 'opasnosti',
  // 29 Kasım: cooking, 59. ünite. Elle yazıldı. u cediljki, na kriški (ses değişimi yok), u sastojku, u testu, u sosu.
  cooking_001: 'sastojku', cooking_002: 'varjači', cooking_003: 'cediljki', cooking_004: 'testu', cooking_005: 'sosu',
  cooking_006: 'začinu', cooking_007: 'peršunu', cooking_008: 'kecelji', cooking_009: 'gibanici', cooking_010: 'kori',
  cooking_011: 'kriški', cooking_012: 'prstohvatu', cooking_013: 'mirođiji', cooking_014: 'bosiljku', cooking_015: 'cimetu',
  cooking_016: 'kvascu', cooking_017: 'šlagu', cooking_018: 'vanili', cooking_019: 'piti', cooking_020: 'kečapu',
  cooking_021: 'senfu', cooking_022: 'majonezu',
  // 29 Kasım: shopping2 (alışveriş 2), 60. ünite. Elle yazıldı, kuraldan türetilmedi. u optici, u piljarnici, na štandu, na pultu, na etiketi, na akciji.
  shopping2_001: 'reklamaciji', shopping2_002: 'potrošaču', shopping2_003: 'akciji', shopping2_004: 'proizvodu', shopping2_005: 'robi',
  shopping2_006: 'kuponu', shopping2_007: 'etiketi', shopping2_008: 'štandu', shopping2_009: 'pultu', shopping2_010: 'komadu',
  shopping2_011: 'kilogramu', shopping2_012: 'gramu', shopping2_013: 'litru', shopping2_014: 'trošku', shopping2_015: 'zameni',
  shopping2_016: 'kasiru', shopping2_017: 'plaćanju', shopping2_018: 'rati', shopping2_019: 'prodaji', shopping2_020: 'drogeriji',
  shopping2_021: 'zlatari', shopping2_022: 'optici', shopping2_023: 'ribarnici', shopping2_024: 'uputstvu', shopping2_025: 'piljarnici',
  // 29 Kasım: internet, 61. ünite. Elle yazıldı, kuraldan türetilmedi. na profilu, u imeniku, u grupi, o virusu, o sadržaju; pratiocu, podatku.
  internet_001: 'nalogu', internet_002: 'profilu', internet_003: 'korisniku', internet_004: 'linku', internet_005: 'pretraživaču',
  internet_006: 'obaveštenju', internet_007: 'ažuriranju', internet_008: 'lajku', internet_009: 'pratiocu', internet_010: 'kontaktu',
  internet_011: 'imeniku', internet_012: 'dopuni', internet_013: 'virusu', internet_014: 'uređaju', internet_015: 'memoriji',
  internet_016: 'igrici', internet_017: 'emotikonu', internet_018: 'lokaciji', internet_019: 'pristupu', internet_020: 'brzini',
  internet_021: 'podatku', internet_022: 'tasteru', internet_023: 'grupi', internet_024: 'sadržaju',
  // 30 Kasım: culture, 62. ünite. Elle yazıldı, kuraldan türetilmedi. u galeriji, u operi, na sceni, u zbirci, u publici; o bubnju, o talentu.
  culture_001: 'izložbi', culture_002: 'predstavi', culture_003: 'umetniku', culture_004: 'umetnosti', culture_005: 'slikaru',
  culture_006: 'pevaču', culture_007: 'galeriji', culture_008: 'publici', culture_009: 'reditelju', culture_010: 'sceni',
  culture_011: 'aplauzu', culture_012: 'operi', culture_013: 'baletu', culture_014: 'horu', culture_015: 'pesniku',
  culture_016: 'romanu', culture_017: 'priči', culture_018: 'skulpturi', culture_019: 'portretu', culture_020: 'instrumentu',
  culture_021: 'klaviru', culture_022: 'violini', culture_023: 'bubnju', culture_024: 'nastupu', culture_025: 'premijeri',
  culture_026: 'talentu', culture_027: 'delu', culture_028: 'remek-delu', culture_029: 'autoru', culture_030: 'liku',
  culture_031: 'probi', culture_032: 'poeziji', culture_033: 'poglavlju', culture_034: 'stripu', culture_035: 'fotografu',
  culture_036: 'arhitekturi', culture_037: 'zbirci',
  // 30 Kasım: health2, 63. ünite. Elle yazıldı, kuraldan türetilmedi. o pritisku, o ožiljku; u krvi, u kosti, u jetri, u bubregu.
  health2_001: 'simptomu', health2_002: 'pritisku', health2_003: 'vakcini', health2_004: 'uputu', health2_005: 'nalazu',
  health2_006: 'infekciji', health2_007: 'ožiljku', health2_008: 'modrici', health2_009: 'opekotini', health2_010: 'prelomu',
  health2_011: 'injekciji', health2_012: 'antibiotiku', health2_013: 'operaciji', health2_014: 'zubobolji', health2_015: 'vrtoglavici',
  health2_016: 'prolivu', health2_017: 'hirurgu', health2_018: 'specijalisti', health2_019: 'dijagnozi', health2_020: 'terapiji',
  health2_021: 'krvi', health2_022: 'pulsu', health2_023: 'jetri', health2_024: 'bubregu', health2_025: 'kosti',
  health2_026: 'zglobu', health2_027: 'kičmi', health2_028: 'astmi', health2_029: 'dijabetesu', health2_030: 'rendgenu',
  health2_031: 'ultrazvuku', health2_032: 'dozi', health2_033: 'nuspojavi', health2_034: 'bolničaru', health2_035: 'svrabu',
  health2_036: 'osipu',
  // 30 Kasım: travel2, 64. ünite. Elle yazıldı, kuraldan türetilmedi. u manastiru, u tvrđavi, u vikendici, u inostranstvu; na ležaljci (k → c); o boravku, o turizmu (kayan a).
  travel2_001: 'turisti', travel2_002: 'vodiču', travel2_003: 'recepcioneru', travel2_004: 'razgledanju', travel2_005: 'krstarenju',
  travel2_006: 'aranžmanu', travel2_007: 'trajektu', travel2_008: 'znamenitosti', travel2_009: 'dvorcu', travel2_010: 'tvrđavi',
  travel2_011: 'manastiru', travel2_012: 'planinarenju', travel2_013: 'letovanju', travel2_014: 'zimovanju', travel2_015: 'inostranstvu',
  travel2_016: 'vagonu', travel2_017: 'kanjonu', travel2_018: 'vikendici', travel2_019: 'valuti', travel2_020: 'navigaciji',
  travel2_021: 'planinaru', travel2_022: 'suncobranu', travel2_023: 'ležaljci', travel2_024: 'noćenju', travel2_025: 'kompasu',
  travel2_026: 'boravku', travel2_027: 'turizmu', travel2_028: 'vidikovcu',
  // 2 Aralık: body2, 65. ünite. Elle yazıldı, kuraldan türetilmedi. u potiljku, na laktu, na dlanu, u mozgu (kayan a); u plućima, u grudima (çoğul-only).
  body2_001: 'telu', body2_002: 'obrvi', body2_003: 'trepavici', body2_004: 'čelu', body2_005: 'obrazu',
  body2_006: 'bradi', body2_007: 'usni', body2_008: 'vilici', body2_009: 'slepoočnici', body2_010: 'potiljku',
  body2_011: 'lobanji', body2_012: 'laktu', body2_013: 'dlanu', body2_014: 'pesnici', body2_015: 'palcu',
  body2_016: 'noktu', body2_017: 'struku', body2_018: 'kuku', body2_019: 'pupku', body2_020: 'pazuhu',
  body2_021: 'butini', body2_022: 'peti', body2_023: 'stopalu', body2_024: 'rebru', body2_025: 'mozgu',
  body2_026: 'plućima', body2_027: 'grudima', body2_028: 'veni',
  // 3 Aralık: feelings2, 66. ünite. Elle yazıldı, kuraldan türetilmedi. o iskrenosti, o ponašanju, o karakteru, o optimisti.
  feelings2_001: 'uzdahu', feelings2_002: 'usamljenosti', feelings2_003: 'nostalgiji', feelings2_004: 'zahvalnosti', feelings2_005: 'karakteru',
  feelings2_006: 'osobini', feelings2_007: 'krivici', feelings2_008: 'saosećanju', feelings2_009: 'kukavici', feelings2_010: 'lenjosti',
  feelings2_011: 'radoznalosti', feelings2_012: 'upornosti', feelings2_013: 'skromnosti', feelings2_014: 'ambiciji', feelings2_015: 'savesti',
  feelings2_016: 'inatu', feelings2_017: 'ljubaznosti', feelings2_018: 'ponašanju', feelings2_019: 'iskrenosti', feelings2_020: 'optimisti',
  feelings2_021: 'pesimisti',
  // 3 Aralık: chores, 67. ünite. Elle yazıldı, kuraldan türetilmedi. na štipaljci, na travnjaku, u ostavi, u vešeraju.
  chores_001: 'čišćenju', chores_002: 'prljavštini', chores_003: 'paučini', chores_004: 'štipaljci', chores_005: 'vešalici',
  chores_006: 'džogeru', chores_007: 'đubrovniku', chores_008: 'izbeljivaču', chores_009: 'kosilici', chores_010: 'lopati',
  chores_011: 'korovu', chores_012: 'travnjaku', chores_013: 'ljubimcu', chores_014: 'ostavi', chores_015: 'domaćinstvu',
  chores_016: 'kamencu', chores_017: 'mrvici', chores_018: 'vešeraju',
  // 3 Aralık: jobsearch, 68. ünite. Elle yazıldı, kuraldan türetilmedi. u struci, u štrajku, u sektoru, u industriji.
  jobsearch_001: 'veštini', jobsearch_002: 'kvalifikaciji', jobsearch_003: 'zanimanju', jobsearch_004: 'struci', jobsearch_005: 'pripravniku',
  jobsearch_006: 'zaposlenju', jobsearch_007: 'bonusu', jobsearch_008: 'otkazu', jobsearch_009: 'zapošljavanju', jobsearch_010: 'nezaposlenosti',
  jobsearch_011: 'sindikatu', jobsearch_012: 'štrajku', jobsearch_013: 'prihodu', jobsearch_014: 'sektoru', jobsearch_015: 'industriji',
  jobsearch_016: 'očekivanju', jobsearch_017: 'nadoknadi', jobsearch_018: 'stažu',
  // 3 Aralık: officialdom, 69. ünite. Elle yazıldı, kuraldan türetilmedi. u katastru, u ministarstvu, u prebivalištu.
  officialdom_001: 'izvodu', officialdom_002: 'prebivalištu', officialdom_003: 'ministarstvu', officialdom_004: 'prevodu', officialdom_005: 'notaru',
  officialdom_006: 'apostilu', officialdom_007: 'izjavi', officialdom_008: 'punomoćju', officialdom_009: 'birokratiji', officialdom_010: 'žalbi',
  officialdom_011: 'katastru', officialdom_012: 'državljaninu', officialdom_013: 'azilu', officialdom_014: 'cariniku', officialdom_015: 'deklaraciji',
  officialdom_016: 'glasanju', officialdom_017: 'ovlašćenju',
  // 3 Aralık: city2, 70. ünite. Elle yazıldı, kuraldan türetilmedi. na tornju, na igralištu, u ćorsokaku.
  city2_001: 'podvožnjaku', city2_002: 'nadvožnjaku', city2_003: 'pothodniku', city2_004: 'gradilištu', city2_005: 'ivičnjaku',
  city2_006: 'kanalizaciji', city2_007: 'vodovodu', city2_008: 'banderi', city2_009: 'obilaznici', city2_010: 'kontejneru',
  city2_011: 'soliteru', city2_012: 'hidrantu', city2_013: 'rupi', city2_014: 'gradonačelniku', city2_015: 'kolovozu',
  city2_016: 'igralištu', city2_017: 'šetalištu', city2_018: 'dizalici', city2_019: 'bageru', city2_020: 'biciklisti',
  city2_021: 'tornju', city2_022: 'ćorsokaku',
  // 3 Aralık: nature2, 71. ünite. Elle yazıldı, kuraldan türetilmedi. na visoravni, na rtu, na šljunku, u ušću.
  nature2_001: 'visoravni', nature2_002: 'klisuri', nature2_003: 'delti', nature2_004: 'grebenu', nature2_005: 'padini',
  nature2_006: 'močvari', nature2_007: 'ušću', nature2_008: 'zalivu', nature2_009: 'poluostrvu', nature2_010: 'rtu',
  nature2_011: 'moreuzu', nature2_012: 'šljunku', nature2_013: 'dini', nature2_014: 'oazi', nature2_015: 'ravnici',
  nature2_016: 'prašumi', nature2_017: 'glečeru', nature2_018: 'lavini', nature2_019: 'lavi', nature2_020: 'krateru',
  nature2_021: 'plimi', nature2_022: 'oseci', nature2_023: 'kontinentu', nature2_024: 'livadi',
  // 3 Aralık: hobbies, 72. ünite. Elle yazıldı, kuraldan türetilmedi. u keramici, na udici, u klubu, u bendu.
  hobbies_001: 'šahu', hobbies_002: 'figuri', hobbies_003: 'partiji', hobbies_004: 'potezu', hobbies_005: 'protivniku',
  hobbies_006: 'turniru', hobbies_007: 'pobedniku', hobbies_008: 'pletenju', hobbies_009: 'vezu', hobbies_010: 'klupku',
  hobbies_011: 'keramici', hobbies_012: 'glini', hobbies_013: 'zanatu', hobbies_014: 'pecanju', hobbies_015: 'udici',
  hobbies_016: 'mamcu', hobbies_017: 'jahanju', hobbies_018: 'ronjenju', hobbies_019: 'jedrenju', hobbies_020: 'kolekcionaru',
  hobbies_021: 'akvarijumu', hobbies_022: 'golubu', hobbies_023: 'bilijaru', hobbies_024: 'kockici', hobbies_025: 'klubu',
  hobbies_026: 'članu', hobbies_027: 'bendu',
  // 3 Aralık: family2, 73. ünite. Elle yazıldı, kuraldan türetilmedi. na groblju, na sahrani, o smrti, o pradedi.
  family2_001: 'rodbini', family2_002: 'strini', family2_003: 'ujni', family2_004: 'nećaku', family2_005: 'sestrični',
  family2_006: 'prababi', family2_007: 'pradedi', family2_008: 'tastu', family2_009: 'tašti', family2_010: 'šuraku',
  family2_011: 'svastici', family2_012: 'deveru', family2_013: 'zaovi', family2_014: 'polubratu', family2_015: 'polusestri',
  family2_016: 'očuhu', family2_017: 'kumi', family2_018: 'krštenju', family2_019: 'trudnoći', family2_020: 'dečaku',
  family2_021: 'devojčici', family2_022: 'blizancu', family2_023: 'starcu', family2_024: 'starici', family2_025: 'smrti',
  family2_026: 'sahrani', family2_027: 'groblju',
  // 3 Aralık: home2, 74. ünite. Elle yazıldı, kuraldan türetilmedi. u vlazi (g → z), na valjku (kayan a), u žici; od cigle ama na cigli.
  home2_001: 'bušilici', home2_002: 'testeri', home2_003: 'valjku', home2_004: 'libeli', home2_005: 'burgiji',
  home2_006: 'osiguraču', home2_007: 'slavini', home2_008: 'žici', home2_009: 'električaru', home2_010: 'vodoinstalateru',
  home2_011: 'kreču', home2_012: 'gipsu', home2_013: 'silikonu', home2_014: 'pukotini', home2_015: 'vlazi',
  home2_016: 'moleru', home2_017: 'stolaru', home2_018: 'keramičaru', home2_019: 'cigli', home2_020: 'malteru',
  home2_021: 'izolaciji', home2_022: 'farbi', home2_023: 'ventilu', home2_024: 'tiplu', home2_025: 'oluku',
  // 3 Aralık: food3, 75. ünite. Elle yazıldı, kuraldan türetilmedi. u lepinji, u podvarku (kayan a), u prebrancu.
  food3_001: 'proji', food3_002: 'prebrancu', food3_003: 'podvarku', food3_004: 'urnebesu', food3_005: 'turšiji',
  food3_006: 'slanini', food3_007: 'kulenu', food3_008: 'pršuti', food3_009: 'teletini', food3_010: 'kačamaku',
  food3_011: 'lepinji', food3_012: 'krofni', food3_013: 'tulumbi', food3_014: 'baklavi', food3_015: 'vanilici',
  food3_016: 'pekmezu', food3_017: 'kompotu', food3_018: 'šljivovici', food3_019: 'ražnjiću', food3_020: 'krempiti',
};

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
const NOUNS = INITIAL_VOCABULARY.filter((word) => getNounGender(word.id, word.serbian, word.category) !== undefined);

function nounOf(wordId: string) {
  const word = byId.get(wordId)!;
  return { word, noun: getNounGender(word.id, word.serbian, word.category)! };
}

function ruleLocative(wordId: string): string {
  const { word, noun } = nounOf(wordId);
  return toLocative(word.serbian, noun).toLowerCase();
}

const tr = getMessages('tr');

describe('lokativ', () => {
  it('tablo isimlerin tamamını kapsar', () => {
    expect(Object.keys(TRUTH).sort()).toEqual(NOUNS.map((word) => word.id).sort());
  });

  it('kural + veri bağımsız tabloyu birebir üretir', () => {
    const mismatches = Object.entries(TRUTH)
      .filter(([id, expected]) => ruleLocative(id) !== expected)
      .map(([id, expected]) => `${id}: beklenen ${expected}, kural ${ruleLocative(id)}`);
    expect(mismatches).toEqual([]);
  });

  it('çoğunluk kuraldan gelir, veride yazılı her biçim gerçekten kuraldan farklıdır', () => {
    const overridden = NOUNS.filter((word) => nounOf(word.id).noun.locative !== undefined);
    expect(overridden).toHaveLength(119);
    const needless = overridden.filter((word) => {
      const { noun } = nounOf(word.id);
      return toLocative(word.serbian, { ...noun, locative: undefined }).toLowerCase() === noun.locative;
    });
    expect(needless.map((word) => word.serbian)).toEqual([]);
  });

  it('örnek cümlelerde edatıyla geçen biçimle uyuşur', () => {
    // İkinci bağımsız kaynak: "Hleb kupujem u pekari", "Studiram na fakultetu"...
    // 44. ünite: "Plaćam na blagajni", "Pismo je u koverti".
    const inSentences = ['jobs_015', 'jobs_016', 'jobs_017', 'jobs_018', 'jobs_019', 'jobs_021', 'jobs_022', 'jobs_023', 'places_012', 'errands_008', 'errands_009'];
    const broken = inSentences.filter((id) => {
      const tokens = byId.get(id)!.exampleSerbianFull.toLowerCase().split(/[\s,.!?]+/);
      const index = tokens.indexOf(ruleLocative(id));
      return index < 1 || tokens[index - 1] !== locativePreposition(id);
    });
    expect(broken).toEqual([]);
  });

  it.each([
    // 44. ünite yerleri: gişeler "na", binalar ve odalar "u". Elle yazıldı.
    ['errands_001', 'u opštini'],
    ['errands_002', 'na šalteru'],
    ['errands_009', 'na blagajni'],
    ['errands_018', 'u ambasadi'],
    ['errands_025', 'u policiji'],
    ['errands_029', 'u čekaonici'],
    // 46. ünite (26 Kasım): semt ve banliyö "u", durak "na" (na stanici gibi).
    ['directions_012', 'u naselju'],
    ['directions_013', 'u predgrađu'],
    ['directions_014', 'na stajalištu'],
  ])('resmî işler yeri %s → %s', (id, phrase) => {
    expect(`${locativePreposition(id)} ${ruleLocative(id)}`).toBe(phrase);
    expect(SITUATION_PLACE_IDS.has(id)).toBe(true);
  });

  describe('ses değişimi', () => {
    it.each([
      ['Banka', 'banci'],
      ['Knjiga', 'knjizi'],
      ['Noga', 'nozi'],
      ['Apoteka', 'apoteci'],
    ])('%s → %s', (noun, expected) => {
      expect(toLocative(noun, { gender: 'f' }).toLowerCase()).toBe(expected);
      expect(hasSibilarization(noun, { gender: 'f' })).toBe(true);
    });

    it('değişime girmeyen biçim veriden gelir (baka → baki, *baci değil)', () => {
      expect(ruleLocative('family_012')).toBe('baki');
      expect(hasSibilarization('Baka', nounOf('family_012').noun)).toBe(false);
    });

    it('değişimi unutan biçim şıklarda tuzak olarak bulunur', () => {
      expect(locativeDistractors('Banka', 'banci')).toContain('banki');
    });
  });

  it('veride yazılı düzensiz biçim kuralın önüne geçer', () => {
    expect(ruleLocative('objects_006')).toBe('stolu');
    expect(ruleLocative('family_011')).toBe('detetu');
    expect(explainLocative(tr, 'Sto', nounOf('objects_006').noun)).toContain('ezberlenir');
  });

  it('-a ile biten eril isim dişil gibi -i alır', () => {
    expect(toLocative('Deda', { gender: 'm' })).toBe('Dedi');
  });

  it('-ak ile biten her isimde a düşmez (oblak → oblaku)', () => {
    expect(ruleLocative('calendar_016')).toBe('oblaku');
    expect(ruleLocative('calendar_005')).toBe('petku');
  });

  it('çoğul-only isim -ima / -ama alır', () => {
    expect(ruleLocative('objects_008')).toBe('vratima');
    expect(ruleLocative('body_012')).toBe('pantalonama');
  });

  it('lokativ akuzatiften farklıdır: gde → u školi, kuda → u školu', () => {
    const { word, noun } = nounOf('places_003');
    expect(toLocative(word.serbian, noun).toLowerCase()).toBe('školi');
    expect(toAccusative(word.serbian, noun).toLowerCase()).toBe('školu');
    expect(locativeDistractors(word.serbian, 'školi')).toContain('školu');
  });

  describe('dikkat dağıtıcılar', () => {
    it('doğru cevabı içermez ve tekrar etmez', () => {
      for (const word of NOUNS) {
        const correct = ruleLocative(word.id);
        const distractors = locativeDistractors(word.serbian, correct);
        expect(distractors).not.toContain(correct);
        expect(new Set(distractors).size).toBe(distractors.length);
      }
    });

    it('yalın hâl tuzak olarak bulunur', () => {
      expect(locativeDistractors('Grad', 'gradu')).toContain('grad');
    });
  });

  it('açıklama doğru biçimi söyler, İngilizce arayüzde İngilizcedir', () => {
    const { word, noun } = nounOf('places_007');
    expect(explainLocative(tr, word.serbian, noun)).toContain('banka → banci');
    expect(explainLocative(getMessages('en'), word.serbian, noun)).toContain('becomes');
  });

  describe('edat', () => {
    it.each([
      ['shopping_002', 'na'],
      ['jobs_019', 'na'],
      ['places_013', 'na'],
      ['travel_003', 'na'],
      ['jobs_015', 'u'],
      ['places_003', 'u'],
      ['health_002', 'u'],
    ])('%s → %s', (id, expected) => {
      expect(locativePreposition(id)).toBe(expected);
    });
  });

  describe('meslek → iş yeri', () => {
    it('bütün kimlikler kelime listesinde, iş yeri bir yer ismidir', () => {
      for (const [jobId, placeId] of Object.entries(WORKPLACES)) {
        expect(byId.has(jobId)).toBe(true);
        const place = byId.get(placeId)!;
        const isPlace = place.category === 'places' || SITUATION_PLACE_IDS.has(placeId) || place.tags.includes('place');
        expect([placeId, isPlace]).toEqual([placeId, true]);
      }
    });

    it('pekar pekarada, lekar bolnicada, kuvar ve konobar restoranda çalışır', () => {
      expect(WORKPLACES.jobs_006).toBe('jobs_015');
      expect(WORKPLACES.health_001).toBe('health_002');
      expect(workersAt('jobs_022').sort()).toEqual(['jobs_005', 'restaurant_001']);
    });
  });

  describe('soru üretimi', () => {
    const questions = Array.from({ length: 40 }, () => generateGrammarQuiz('Locative', { language: 'tr' }))
      .flat()
      .flatMap((group) => group.questions)
      .filter((question) => question.type === 'locative');

    it('doğru cevap tablodaki biçimdir ve şıklarda bir kez geçer', () => {
      expect(questions.length).toBeGreaterThan(100);
      for (const question of questions) {
        expect(question.correctAnswer).toBe(TRUTH[question.word.id]);
        expect(question.options?.filter((option) => option === question.correctAnswer)).toHaveLength(1);
        expect(question.explanation ?? '').toContain(question.correctAnswer);
      }
    });

    it('yer ismi kendi edatıyla, öteki isimler "o" ile sorulur', () => {
      for (const question of questions) {
        // Boşluktan hemen önceki kelime edattır ("Gde si? Ja sam u ___.").
        const before = (question.contextSentence ?? '').split(' ___')[0].split(' ');
        const preposition = before[before.length - 1];
        const isPlace = question.word.category === 'places' || SITUATION_PLACE_IDS.has(question.word.id) || question.word.tags.includes('place');
        expect([question.word.serbian, preposition]).toEqual([question.word.serbian, isPlace ? locativePreposition(question.word.id) : 'o']);
      }
    });

    it('zaman, vücut ve hava isimleri sorulmaz', () => {
      const asked = new Set(questions.map((question) => question.word.category));
      expect(['numbers', 'calendar', 'weather'].filter((category) => asked.has(category as never))).toEqual([]);
      expect(questions.some((question) => question.word.category === 'body' && !question.word.tags.includes('clothes'))).toBe(false);
    });

    it('iş yeri sorusunda orada çalışan meslek özne olabilir ("Pekar radi u ___")', () => {
      // Üretimden örneklemek kararsızdı (40 quizde fırın bu çerçeveyle gelmeyebiliyordu, ~%20).
      const bakeryWord = INITIAL_VOCABULARY.find((item) => item.id === 'jobs_015')!;
      const allowed = locativeFrames(bakeryWord, 'place');
      expect(allowed).toContain('Pekar radi u ___.');
      const bakery = questions.filter((question) => question.word.id === 'jobs_015').map((question) => question.contextSentence);
      for (const sentence of bakery) expect(allowed).toContain(sentence);
    });

    it('konu testinin çoğu yer ismiyle sorulur', () => {
      const all = generateGrammarQuiz('Locative', { language: 'tr' }).flatMap((group) => group.questions);
      const places = all.filter((question) => question.word.category === 'places' || SITUATION_PLACE_IDS.has(question.word.id) || question.word.tags.includes('place'));
      expect(places.length).toBeGreaterThanOrEqual(LOCATIVE_QUIZ_MIN_PLACES);
    });

    it('iş yeri derslerinin akışında lokativ aşaması var', () => {
      for (const lessonId of ['u11_l9', 'u11_l10']) {
        const lesson = UNITS.flatMap((unit) => unit.lessons).find((item) => item.id === lessonId)!;
        const words = INITIAL_VOCABULARY.filter((word) => lesson.wordIds.includes(word.id));
        const stages = generateLessonFlow(words, { language: 'tr' }).filter((group) => group.stage === 'grammar');
        expect(stages.map((group) => group.type)).toEqual(['locative', 'locative']);
      }
    });
  });
});
