import { explainInstrumental, instrumentalDistractors, toInstrumental } from '@utils/instrumental';
import { getNounGender } from '@data/nounData';
import { PAIRING_FRAMES, POSITION_FRAMES, TOOL_FRAMES, TRANSPORT_IDS } from '@data/instrumentalData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { findInflectedMatch } from '@utils/dictionary';
import {
  INSTRUMENTAL_QUIZ_MIN_PER_KIND,
  buildQuizOptions,
  generateGrammarQuiz,
  generateQuizGroups,
  instrumentalFrames,
  instrumentalKind,
} from '@services/quizService';
import { getMessages } from '@/i18n';

/**
 * Bağımsız doğruluk tablosu: 338 ismin instrumental tekili. Kuraldan ya da
 * öteki hâllerin tablolarından türetilmedi, dil bilgisinden yazıldı. Kuralın
 * zorlandığı yerler: yumuşak ünsüzden sonra -em (mužem, čajem, ključem,
 * kafićem, prijateljem), kayan a (novcem, petkom, ocem, pirinčem), -et / -en
 * genişlemesi (detetom, vremenom), stolom, poslom, solju ve çoğullar.
 * Önceki hecede e olan yumuşak gövdelerde (mesec, muzej) standart -em ve -om'a
 * ikisine de izin verir; tablo -em'i yazar.
 */
const TRUTH: Record<string, string> = {
  food_001: 'hlebom', food_002: 'vodom', food_003: 'kafom', food_004: 'čajem', food_005: 'mlekom',
  food_006: 'sokom', food_007: 'mesom', food_008: 'jagnjetom', food_009: 'piletinom', food_010: 'ribom',
  food_011: 'krompirom', food_012: 'paradajzom', food_013: 'lukom', food_014: 'pirinčem', food_015: 'sirom',
  food_016: 'jajetom', food_017: 'voćem', food_018: 'povrćem', food_019: 'jabukom', food_020: 'bananom',
  food_021: 'solju', food_022: 'šećerom', food_023: 'supom', food_024: 'tortom', food_025: 'vinom',
  food_026: 'govedinom', food_027: 'svinjetinom', food_028: 'palačinkom',

  objects_001: 'kućom', objects_002: 'stanom', objects_003: 'knjigom', objects_004: 'telefonom', objects_005: 'autom',
  objects_006: 'stolom', objects_007: 'stolicom', objects_008: 'vratima', objects_009: 'prozorom', objects_010: 'krevetom',
  objects_011: 'ormarom', objects_012: 'torbom', objects_013: 'novcem', objects_014: 'ključem', objects_015: 'olovkom',
  objects_016: 'sveskom', objects_017: 'novčanikom', objects_018: 'kompjuterom', objects_019: 'televizorom', objects_020: 'frižiderom',
  objects_021: 'šoljom', objects_022: 'tanjirom', objects_023: 'kašikom', objects_024: 'viljuškom', objects_025: 'nožem',
  objects_026: 'ogledalom', objects_027: 'lampom', objects_028: 'kišobranom', objects_029: 'časovnikom', objects_030: 'naočarima',

  numbers_001: 'nulom', numbers_014: 'hiljadom', numbers_015: 'satom', numbers_016: 'minutom', numbers_017: 'danom',
  numbers_018: 'nedeljom', numbers_019: 'mesecem', numbers_020: 'godinom', numbers_027: 'podnevom', numbers_028: 'ponoći',
  numbers_029: 'vremenom', numbers_030: 'trenutkom',

  family_001: 'porodicom', family_002: 'majkom', family_003: 'ocem', family_004: 'roditeljima', family_005: 'bratom',
  family_006: 'sestrom', family_007: 'sinom', family_008: 'ćerkom', family_009: 'mužem', family_010: 'ženom',
  family_011: 'detetom', family_012: 'bakom', family_013: 'dedom', family_014: 'prijateljem', family_015: 'bebom', family_016: 'prijateljicom',

  body_001: 'glavom', body_002: 'rukom', body_003: 'nogom', body_004: 'okom', body_005: 'uhom',
  body_006: 'ustima', body_007: 'nosom', body_008: 'kosom', body_009: 'srcem', body_010: 'odećom',
  body_011: 'majicom', body_012: 'pantalonama', body_013: 'haljinom', body_014: 'cipelama', body_015: 'jaknom',
  body_016: 'kapom', body_017: 'duksom',

  calendar_001: 'ponedeljkom', calendar_002: 'utorkom', calendar_003: 'sredom', calendar_004: 'četvrtkom', calendar_005: 'petkom',
  calendar_006: 'subotom', calendar_007: 'nedeljom', calendar_008: 'prolećem', calendar_009: 'letom', calendar_010: 'jeseni',
  calendar_011: 'zimom', calendar_012: 'suncem', calendar_013: 'kišom', calendar_014: 'snegom', calendar_015: 'vetrom',
  calendar_016: 'oblakom', calendar_017: 'vikendom',

  places_001: 'gradom', places_002: 'selom', places_003: 'školom', places_004: 'poslom', places_005: 'kancelarijom',
  places_006: 'parkom', places_007: 'bankom', places_008: 'poštom', places_009: 'kafićem', places_010: 'bioskopom',
  places_011: 'muzejem', places_012: 'univerzitetom', places_013: 'morem', places_014: 'rekom', places_015: 'vrtićem', places_016: 'bazenom',

  adjectives_019: 'bojom',

  restaurant_001: 'konobarom', restaurant_002: 'jelovnikom', restaurant_003: 'rezervacijom', restaurant_004: 'računom',
  restaurant_005: 'napojnicom', restaurant_006: 'čašom', restaurant_007: 'predjelom', restaurant_008: 'glavnim jelom',
  restaurant_009: 'dezertom', restaurant_010: 'preporukom', restaurant_011: 'vegetarijancem',

  health_001: 'lekarom', health_002: 'bolnicom', health_003: 'apotekom', health_004: 'lekom', health_007: 'temperaturom',
  health_008: 'pregledom', health_010: 'receptom', health_011: 'zubom', health_012: 'zdravljem',

  shopping_001: 'prodavnicom', shopping_002: 'pijacom', shopping_003: 'cenom', shopping_007: 'kasom', shopping_008: 'karticom', shopping_013: 'dinarom', shopping_014: 'evrom',
  shopping_009: 'gotovinom', shopping_010: 'kesom', shopping_011: 'veličinom', shopping_012: 'popustom',

  travel_001: 'autobusom', travel_002: 'vozom', travel_003: 'stanicom', travel_004: 'aerodromom', travel_005: 'kartom',
  travel_009: 'ulicom', travel_010: 'mapom', travel_011: 'hotelom',

  produce_001: 'kruškom', produce_002: 'šljivom', produce_003: 'breskvom', produce_004: 'kajsijom', produce_005: 'trešnjom',
  produce_006: 'višnjom', produce_007: 'jagodom', produce_008: 'malinom', produce_009: 'grožđem', produce_010: 'lubenicom',
  produce_011: 'dinjom', produce_012: 'pomorandžom', produce_013: 'limunom', produce_014: 'smokvom', produce_015: 'krastavcem',
  produce_016: 'paprikom', produce_017: 'šargarepom', produce_018: 'kupusom', produce_019: 'spanaćem', produce_020: 'salatom',
  produce_021: 'graškom', produce_022: 'pasuljem', produce_023: 'pečurkom', produce_024: 'kukuruzom',
  produce_025: 'borovnicom', produce_026: 'mandarinom', produce_027: 'tikvicom', produce_028: 'karfiolom', produce_029: 'cveklom', produce_030: 'maslinom', produce_031: 'sočivom', produce_032: 'bundevom',

  weather_010: 'maglom', weather_011: 'olujom', weather_012: 'stepenom', weather_013: 'prognozom', weather_014: 'ledom',

  jobs_001: 'učiteljem', jobs_002: 'profesorom', jobs_003: 'studentom', jobs_004: 'prodavcem', jobs_005: 'kuvarom',
  jobs_006: 'pekarom', jobs_007: 'apotekarom', jobs_008: 'poštarom', jobs_009: 'frizerom', jobs_010: 'mesarom',
  jobs_011: 'glumcem', jobs_012: 'vozačem', jobs_013: 'radnikom', jobs_014: 'policajcem', jobs_015: 'pekarom',
  jobs_016: 'mesarom', jobs_017: 'knjižarom', jobs_018: 'bibliotekom', jobs_019: 'fakultetom', jobs_020: 'pozorištem',
  jobs_021: 'fabrikom', jobs_022: 'restoranom', jobs_023: 'poslastičarnicom', jobs_024: 'salonom',
  jobs_025: 'bibliotekarom', jobs_026: 'vatrogascem', jobs_027: 'cvećarom', jobs_028: 'samoposlugom', jobs_029: 'trafikom', jobs_030: 'kafanom', jobs_031: 'radionicom', jobs_032: 'laboratorijom',

  home_001: 'sobom', home_002: 'kuhinjom', home_003: 'kupatilom', home_004: 'terasom', home_005: 'dvorištem',
  home_006: 'vrtom', home_007: 'zidom', home_008: 'krovom', home_009: 'liftom', home_010: 'ćebetom',
  home_011: 'jastukom', home_012: 'peškirom', home_013: 'sapunom', home_014: 'tepihom', home_015: 'zavesom',
  home_016: 'kaučem', home_017: 'policom', home_018: 'šporetom', home_019: 'komšijom', home_020: 'adresom', home_021: 'toaletom', home_022: 'ogradom', home_023: 'ćilimom', home_024: 'komšinicom',

  animals_001: 'psom', animals_002: 'mačkom', animals_003: 'pticom', animals_004: 'konjem', animals_005: 'kravom',
  animals_006: 'svinjom', animals_007: 'ovcom', animals_008: 'kokoškom', animals_009: 'patkom', animals_010: 'medvedom',
  animals_011: 'vukom', animals_012: 'lisicom', animals_013: 'mišem', animals_014: 'pčelom', animals_015: 'leptirom',
  animals_016: 'kornjačom', animals_017: 'slonom', animals_018: 'lavom', animals_019: 'majmunom', animals_020: 'životinjom', animals_021: 'kozom', animals_022: 'vevericom', animals_023: 'tigrom', animals_024: 'žirafom',

  nature_001: 'drvetom', nature_002: 'cvetom', nature_003: 'šumom', nature_004: 'planinom', nature_005: 'jezerom',
  nature_006: 'nebom', nature_007: 'zvezdom', nature_008: 'travom', nature_009: 'listom', nature_010: 'kamenom',
  nature_011: 'peskom', nature_012: 'ostrvom', nature_013: 'plažom', nature_014: 'obalom', nature_015: 'brdom',
  nature_016: 'poljem', nature_017: 'vazduhom', nature_018: 'zemljom', nature_019: 'vatrom', nature_020: 'cvećem', nature_021: 'mesečinom', nature_022: 'uvalom', nature_023: 'stenom', nature_024: 'žbunom',

  countries_001: 'srbijom', countries_002: 'turskom', countries_003: 'engleskom', countries_004: 'nemačkom', countries_005: 'francuskom',
  countries_006: 'italijom', countries_007: 'grčkom', countries_008: 'rusijom', countries_009: 'amerikom', countries_010: 'hrvatskom',
  countries_011: 'evropom', countries_012: 'beogradom', countries_013: 'istanbulom', countries_014: 'državom', countries_015: 'granicom',
  countries_016: 'pasošem', countries_017: 'jezikom', countries_018: 'srbinom', countries_019: 'turčinom', countries_020: 'strancem', countries_021: 'španijom', countries_022: 'austrijom', countries_023: 'srpkinjom', countries_024: 'turkinjom',

  freetime_001: 'fudbalom', freetime_002: 'košarkom', freetime_003: 'muzikom', freetime_004: 'filmom', freetime_005: 'pesmom',
  freetime_006: 'gitarom', freetime_007: 'igrom', freetime_008: 'utakmicom', freetime_009: 'odmorom', freetime_010: 'izletom',
  freetime_011: 'sportom', freetime_012: 'šetnjom', freetime_013: 'slikom', freetime_014: 'fotografijom', freetime_015: 'koncertom',
  freetime_016: 'plesom', freetime_017: 'hobijem', freetime_018: 'rođendanom', freetime_019: 'poklonom', freetime_020: 'žurkom', freetime_021: 'tenisom', freetime_022: 'piknikom', freetime_023: 'festivalom', freetime_024: 'balonom',

  city_001: 'tramvajem', city_002: 'taksijem', city_003: 'biciklom', city_004: 'avionom', city_005: 'brodom',
  city_006: 'mostom', city_007: 'trgom', city_008: 'zgradom', city_009: 'crkvom', city_010: 'centrom',
  city_011: 'semaforom', city_012: 'raskrsnicom', city_013: 'parkingom', city_014: 'saobraćajem', city_015: 'trotoarom',
  city_016: 'ulazom', city_017: 'izlazom', city_018: 'putem', city_019: 'gužvom', city_020: 'sedištem', city_021: 'čamcem', city_022: 'stadionom', city_023: 'kioskom', city_024: 'fontanom',

  // Okul/iş ve sağlık/duygu: -em (zavojem, osećajem, rancem, piscem, kašljem), kayan a (zadatkom, snom), ramenom, leđima; ünsüzle biten dişil: -st gövdede -i (bolesti, radosti), tek ünsüzlü gövdede -ju (rečju, ljubavlju; -i de geçer).
  schoolwork_001: 'učenikom', schoolwork_002: 'učenicom', schoolwork_003: 'razredom', schoolwork_004: 'učionicom', schoolwork_005: 'časom',
  schoolwork_006: 'lekcijom', schoolwork_007: 'zadatkom', schoolwork_008: 'ispitom', schoolwork_009: 'ocenom', schoolwork_010: 'pitanjem',
  schoolwork_011: 'odgovorom', schoolwork_012: 'rečju', schoolwork_013: 'rečenicom', schoolwork_014: 'rečnikom', schoolwork_015: 'gramatikom',
  schoolwork_016: 'papirom', schoolwork_017: 'tablom', schoolwork_018: 'gumicom', schoolwork_019: 'lenjirom', schoolwork_020: 'rancem',
  schoolwork_021: 'raspustom', schoolwork_022: 'predmetom', schoolwork_023: 'istorijom', schoolwork_024: 'matematikom', schoolwork_025: 'geografijom',
  schoolwork_026: 'fizikom', schoolwork_027: 'hemijom', schoolwork_028: 'diplomom', schoolwork_029: 'direktorom', schoolwork_030: 'šefom',
  schoolwork_031: 'sastankom', schoolwork_032: 'platom', schoolwork_033: 'ugovorom', schoolwork_034: 'firmom', schoolwork_035: 'iskustvom',
  schoolwork_036: 'projektom', schoolwork_037: 'pauzom', schoolwork_038: 'smenom', schoolwork_039: 'penzijom', schoolwork_040: 'inženjerom',
  schoolwork_041: 'advokatom', schoolwork_042: 'programerom', schoolwork_043: 'novinarom', schoolwork_044: 'zubarom', schoolwork_045: 'pilotom',
  schoolwork_046: 'seljakom', schoolwork_047: 'piscem', schoolwork_048: 'konobaricom', schoolwork_049: 'kupcem', schoolwork_050: 'sekretaricom', schoolwork_051: 'tekstom', schoolwork_052: 'stranom', schoolwork_053: 'bojicom', schoolwork_054: 'kalkulatorom', schoolwork_055: 'biologijom',

  wellbeing_001: 'bolom', wellbeing_002: 'prehladom', wellbeing_003: 'gripom', wellbeing_004: 'kašljem', wellbeing_005: 'groznicom',
  wellbeing_006: 'alergijom', wellbeing_007: 'tabletom', wellbeing_008: 'sirupom', wellbeing_009: 'flasterom', wellbeing_010: 'zavojem',
  wellbeing_011: 'pacijentom', wellbeing_012: 'ordinacijom', wellbeing_013: 'terminom', wellbeing_014: 'toplomerom', wellbeing_015: 'povredom',
  wellbeing_016: 'ranom', wellbeing_017: 'bolesti', wellbeing_018: 'stomakom', wellbeing_019: 'grlom', wellbeing_020: 'leđima',
  wellbeing_021: 'ramenom', wellbeing_022: 'licem', wellbeing_023: 'prstom', wellbeing_024: 'kolenom', wellbeing_025: 'kožom',
  wellbeing_026: 'vratom', wellbeing_027: 'osmehom', wellbeing_028: 'suzom', wellbeing_029: 'strahom', wellbeing_030: 'ljubavlju',
  wellbeing_031: 'srećom', wellbeing_032: 'tugom', wellbeing_033: 'radosti', wellbeing_034: 'ljutnjom', wellbeing_035: 'osećajem',
  wellbeing_036: 'brigom', wellbeing_037: 'nadom', wellbeing_038: 'mirom', wellbeing_039: 'stresom', wellbeing_040: 'snom',
  wellbeing_041: 'umorom', wellbeing_042: 'raspoloženjem', wellbeing_043: 'vežbom', wellbeing_044: 'teretanom', wellbeing_045: 'dijetom',
  wellbeing_046: 'vitaminom', wellbeing_047: 'težinom', wellbeing_048: 'visinom', wellbeing_049: 'masažom', wellbeing_050: 'glavoboljom', wellbeing_051: 'mučninom', wellbeing_052: 'upalom', wellbeing_053: 'tišinom',

  // Mutfak ve kıyafet/alışveriş: -em (loncem, tiganjem, maslacem, sendvičem, kolačem, gulašem, kaišem, brojem, uljem, pićem), doručkom, ručkom, sirćetom, dugmetom.
  kitchen_001: 'loncem', kitchen_002: 'tiganjem', kitchen_003: 'šerpom', kitchen_004: 'činijom', kitchen_005: 'flašom',
  kitchen_006: 'teglom', kitchen_007: 'kutijom', kitchen_008: 'salvetom', kitchen_009: 'stolnjakom', kitchen_010: 'rernom',
  kitchen_011: 'sudoperom', kitchen_012: 'česmom', kitchen_013: 'uljem', kitchen_014: 'sirćetom', kitchen_015: 'biberom',
  kitchen_016: 'brašnom', kitchen_017: 'maslacem', kitchen_018: 'jogurtom', kitchen_019: 'pavlakom', kitchen_020: 'kobasicom',
  kitchen_021: 'testeninom', kitchen_022: 'picom', kitchen_023: 'sendvičem', kitchen_024: 'kolačem', kitchen_025: 'keksom',
  kitchen_026: 'čokoladom', kitchen_027: 'medom', kitchen_028: 'džemom', kitchen_029: 'orahom', kitchen_030: 'čorbom',
  kitchen_031: 'gulašem', kitchen_032: 'kiflom', kitchen_033: 'pecivom', kitchen_034: 'burekom', kitchen_035: 'ajvarom',
  kitchen_036: 'kajmakom', kitchen_037: 'pljeskavicom', kitchen_038: 'doručkom', kitchen_039: 'ručkom', kitchen_040: 'večerom',
  kitchen_041: 'užinom', kitchen_042: 'ukusom', kitchen_043: 'pivom', kitchen_044: 'rakijom', kitchen_045: 'limunadom',
  kitchen_046: 'sladoledom', kitchen_047: 'kašičicom', kitchen_048: 'hranom', kitchen_049: 'pićem', kitchen_050: 'jelom', kitchen_051: 'porcijom', kitchen_052: 'apetitom', kitchen_053: 'zalogajem',

  clothing_001: 'košuljom', clothing_002: 'suknjom', clothing_003: 'džemperom', clothing_004: 'kaputom', clothing_005: 'šalom',
  clothing_006: 'rukavicom', clothing_007: 'čarapom', clothing_008: 'kravatom', clothing_009: 'kaišem', clothing_010: 'odelom',
  clothing_011: 'pidžamom', clothing_012: 'mantilom', clothing_013: 'prstenom', clothing_014: 'ogrlicom', clothing_015: 'minđušom',
  clothing_016: 'tašnom', clothing_017: 'koferom', clothing_018: 'džepom', clothing_019: 'dugmetom', clothing_020: 'rukavom',
  clothing_021: 'pamukom', clothing_022: 'vunom', clothing_023: 'svilom', clothing_024: 'bluzom', clothing_025: 'šeširom',
  clothing_026: 'prslukom', clothing_027: 'čizmom', clothing_028: 'patikom', clothing_029: 'kabinom', clothing_030: 'izlogom',
  clothing_031: 'garancijom', clothing_032: 'kusurom', clothing_033: 'kovanicom', clothing_034: 'novčanicom', clothing_035: 'bankomatom',
  clothing_036: 'supermarketom', clothing_037: 'butikom', clothing_038: 'rasprodajom', clothing_039: 'ponudom', clothing_040: 'kupovinom',
  clothing_041: 'prodavačicom', clothing_042: 'korpom', clothing_043: 'paketom', clothing_044: 'brojem', clothing_045: 'modom',
  clothing_046: 'kvalitetom', clothing_047: 'narudžbinom', clothing_048: 'dostavom', clothing_049: 'trgovinom', clothing_050: 'stilom', clothing_051: 'cenovnikom', clothing_052: 'modelom',

  // Teknoloji/ev ve yolculuk/doğa: -em (punjačem, tušem, smeštajem, krajem, pejzažem, pravcem, autoputem), kayan a (polaskom).
  technology_001: 'laptopom', technology_002: 'tabletom', technology_003: 'ekranom', technology_004: 'tastaturom', technology_005: 'punjačem',
  technology_006: 'baterijom', technology_007: 'kablom', technology_008: 'internetom', technology_009: 'mrežom', technology_010: 'šifrom',
  technology_011: 'porukom', technology_012: 'imejlom', technology_013: 'aplikacijom', technology_014: 'programom', technology_015: 'fajlom',
  technology_016: 'fotoaparatom', technology_017: 'kamerom', technology_018: 'zvučnikom', technology_019: 'štampačem', technology_020: 'pozivom',
  technology_021: 'sajtom', technology_022: 'strujom', technology_023: 'utičnicom', technology_024: 'sijalicom', technology_025: 'mašinom',
  technology_026: 'usisivačem', technology_027: 'peglom', technology_028: 'fenom', technology_029: 'četkom', technology_030: 'umivaonikom',
  technology_031: 'tušem', technology_032: 'fiokom', technology_033: 'hodnikom', technology_034: 'podrumom', technology_035: 'tavanom',
  technology_036: 'balkonom', technology_037: 'garažom', technology_038: 'foteljom', technology_039: 'zvonom', technology_040: 'grejanjem',
  technology_041: 'klimom', technology_042: 'svećom', technology_043: 'kantom', technology_044: 'smećem', technology_045: 'metlom',
  technology_046: 'kofom', technology_047: 'čekićem', technology_048: 'ekserom', technology_049: 'alatom', technology_050: 'signalom', technology_051: 'monitorom', technology_052: 'mikrofonom', technology_053: 'kanalom',

  journeys_001: 'putovanjem', journeys_002: 'prtljagom', journeys_003: 'letom', journeys_004: 'kapijom', journeys_005: 'vizom',
  journeys_006: 'carinom', journeys_007: 'smeštajem', journeys_008: 'recepcijom', journeys_009: 'hostelom', journeys_010: 'kampom',
  journeys_011: 'šatorom', journeys_012: 'razglednicom', journeys_013: 'suvenirom', journeys_014: 'menjačnicom', journeys_015: 'peronom',
  journeys_016: 'kašnjenjem', journeys_017: 'polaskom', journeys_018: 'dolaskom', journeys_019: 'autoputem', journeys_020: 'pumpom',
  journeys_021: 'benzinom', journeys_022: 'gumom', journeys_023: 'kamionom', journeys_024: 'motorom', journeys_025: 'vozilom',
  journeys_026: 'lukom', journeys_027: 'tunelom', journeys_028: 'pravcem', journeys_029: 'severom', journeys_030: 'jugom',
  journeys_031: 'istokom', journeys_032: 'zapadom', journeys_033: 'krajem', journeys_034: 'pećinom', journeys_035: 'vodopadom',
  journeys_036: 'dolinom', journeys_037: 'potokom', journeys_038: 'talasom', journeys_039: 'pustinjom', journeys_040: 'okeanom',
  journeys_041: 'vrhom', journeys_042: 'stazom', journeys_043: 'svetom', journeys_044: 'prirodom', journeys_045: 'pejzažem',
  journeys_046: 'granom', journeys_047: 'lišćem', journeys_048: 'senkom', journeys_049: 'pogledom', journeys_050: 'razdaljinom', journeys_051: 'terminalom', journeys_052: 'stjuardesom',
  furniture_001: 'dnevnom sobom', furniture_002: 'spavaćom sobom', furniture_003: 'trpezarijom', furniture_004: 'predsobljem',
  furniture_005: 'nameštajem', furniture_006: 'dvosedom', furniture_007: 'trosedom', furniture_008: 'stočićem',
  furniture_009: 'komodom', furniture_010: 'regalom', furniture_011: 'ormarićem', furniture_012: 'klupom',
  furniture_013: 'vitrinom', furniture_014: 'čivilukom', furniture_015: 'lusterom', furniture_016: 'parketom',
  furniture_017: 'podom', furniture_018: 'plafonom', furniture_019: 'stepenicama', furniture_020: 'pregradom',
  furniture_021: 'kaminom', furniture_022: 'radijatorom', furniture_023: 'prekidačem', furniture_024: 'bravom',
  furniture_025: 'kvakom', furniture_026: 'ramom', furniture_027: 'vazom', furniture_028: 'saksijom',
  furniture_029: 'biljkom', furniture_030: 'otiračem', furniture_031: 'roletnom', furniture_032: 'jorganom',
  furniture_033: 'posteljinom', furniture_034: 'čaršavom', furniture_035: 'jastučnicom', furniture_036: 'dušekom',
  furniture_037: 'prekrivačem', furniture_038: 'igračkom', furniture_039: 'lutkom', furniture_040: 'loptom',
  furniture_041: 'kolevkom', furniture_042: 'uglom', furniture_043: 'spratom', furniture_044: 'prizemljem',
  furniture_045: 'stanarom', furniture_046: 'stanodavcem', furniture_047: 'kirijom', furniture_048: 'selidbom',
  furniture_049: 'komšilukom', furniture_050: 'svetlom', household_001: 'vešem', household_002: 'veš-mašinom', furniture_051: 'potkrovljem', furniture_052: 'garderoberom', furniture_053: 'utikačem', furniture_054: 'pločicom', furniture_055: 'ukrasom', furniture_056: 'navlakom', furniture_057: 'uzglavljem', furniture_058: 'slagalicom', furniture_059: 'autićem', furniture_060: 'klackalicom', furniture_061: 'toboganom', furniture_062: 'depozitom', furniture_063: 'oglasom', furniture_064: 'cimerom',
  household_003: 'sušilicom', household_004: 'zamrzivačem', household_005: 'ringlom', household_006: 'plinom',
  household_007: 'bojlerom', household_008: 'drvima', household_009: 'krpom', household_010: 'sunđerom',
  household_011: 'deterdžentom', household_012: 'praškom', household_013: 'prašinom', household_014: 'mrljom',
  household_015: 'đubretom', household_016: 'lavorom', household_017: 'iglom', household_018: 'koncem',
  household_019: 'makazama', household_020: 'šrafcigerom', household_021: 'merdevinama', household_022: 'odvodom',
  household_023: 'dimnjakom', household_024: 'ugljem', household_025: 'sekirom', household_026: 'šibicom',
  household_027: 'upaljačem', household_028: 'čajnikom', household_029: 'tosterom', household_030: 'mikserom',
  household_031: 'aspiratorom', household_032: 'poklopcem', household_033: 'daskom', household_034: 'oklagijom',
  household_035: 'posuđem', household_036: 'pranjem', household_037: 'peglanjem', household_038: 'spremanjem',
  household_039: 'kuvanjem', household_040: 'redom', household_041: 'neredom', household_042: 'kvarom',
  household_043: 'majstorom', household_044: 'popravkom', household_045: 'domaćicom', household_046: 'domaćinom',
  household_047: 'gostom', household_048: 'obavezom', household_049: 'četkicom', household_050: 'sredstvom', household_051: 'omekšivačem', household_052: 'blenderom', household_053: 'gorivom', household_054: 'pajalicom', household_055: 'šrafom', household_056: 'lepkom', household_057: 'kutlačom', household_058: 'priborom',
  life_001: 'praznikom', life_002: 'uspehom', life_003: 'primerom', life_004: 'rodom',
  life_005: 'nastavkom', life_006: 'detinjstvom', life_007: 'mladosti', life_008: 'starosti',
  life_009: 'odlukom', life_010: 'planetom', life_011: 'životom', life_012: 'rođenjem',
  life_013: 'venčanjem', life_014: 'svadbom', life_015: 'slavljem', life_016: 'slavom',
  life_017: 'božićem', life_018: 'uskrsom', life_019: 'novom godinom', life_020: 'tradicijom',
  life_021: 'običajem', life_022: 'kulturom', life_023: 'budućnosti', life_024: 'prošlosti',
  life_025: 'generacijom', life_026: 'mladićem', life_027: 'devojkom', life_028: 'momkom',
  life_029: 'rođakom', life_030: 'tetkom', life_031: 'ujakom', life_032: 'stricem',
  life_033: 'unukom', life_034: 'unukom', life_035: 'suprugom', life_036: 'suprugom',
  life_037: 'brakom', life_038: 'vezom', life_039: 'ciljem', life_040: 'planom',
  life_041: 'šansom', life_042: 'prilikom', life_043: 'problemom', life_044: 'rešenjem',
  life_045: 'greškom', life_046: 'izborom', life_047: 'razlogom', life_048: 'promenom',
  life_049: 'početkom', life_050: 'sećanjem', life_051: 'kolom', life_052: 'nošnjom', life_053: 'zdravicom', life_054: 'odrastanjem', life_055: 'verenikom', life_056: 'snajom', life_057: 'zetom', life_058: 'namerom',
  // 25 Kasım: errands (resmî işler), 44. ünite. Elle yazıldı, kuraldan türetilmedi.
  errands_001: 'opštinom', errands_002: 'šalterom', errands_003: 'formularom', errands_004: 'potpisom',
  errands_005: 'ličnom kartom', errands_006: 'uplatnicom', errands_007: 'pismom', errands_008: 'kovertom',
  errands_009: 'blagajnom', errands_010: 'dokumentom', errands_011: 'zahtevom', errands_012: 'pečatom',
  errands_013: 'službenikom', errands_014: 'službenicom', errands_015: 'kreditom', errands_016: 'taksom',
  errands_017: 'rokom', errands_018: 'ambasadom', errands_019: 'dozvolom', errands_020: 'osiguranjem',
  errands_021: 'pošiljkom', errands_022: 'kurirom', errands_023: 'potvrdom', errands_024: 'iznosom',
  errands_025: 'policijom', errands_026: 'provizijom', errands_027: 'kopijom', errands_028: 'strankom',
  errands_029: 'čekaonicom', errands_030: 'kaznom', errands_031: 'porezom', errands_032: 'overom',
  errands_033: 'zakonom', errands_052: 'državljanstvom', errands_054: 'prijavom', errands_056: 'pakovanjem', errands_057: 'kamatom', errands_058: 'sudom', errands_059: 'pravilom', errands_060: 'konzulatom', errands_063: 'prilogom', errands_064: 'originalom',
  // 26 Kasım: feelings (duygular), 45. ünite. Elle yazıldı, kuraldan türetilmedi.
  feelings_001: 'besom', feelings_002: 'osećanjem', feelings_003: 'dosadom', feelings_004: 'željom',
  feelings_005: 'smehom', feelings_006: 'plačem', feelings_007: 'poljupcem', feelings_008: 'zagrljajem',
  feelings_009: 'mržnjom', feelings_010: 'zavisti', feelings_011: 'ponosom', feelings_012: 'sramotom',
  feelings_013: 'stidom', feelings_014: 'hrabrosti', feelings_015: 'strpljenjem', feelings_016: 'šalom',
  feelings_017: 'vicem', feelings_018: 'zabavom', feelings_019: 'uzbuđenjem', feelings_020: 'iznenađenjem', feelings_058: 'kajanjem', feelings_059: 'panikom', feelings_060: 'humorom', feelings_062: 'poverenjem', feelings_063: 'samopouzdanjem',
  // 26 Kasım: directions (yol tarifi), 46. ünite. Elle yazıldı, kuraldan türetilmedi.
  directions_001: 'presedanjem', directions_002: 'trolejbusom', directions_003: 'linijom', directions_004: 'putnikom',
  directions_005: 'pešakom', directions_006: 'kontrolorom', directions_007: 'znakom', directions_008: 'putokazom',
  directions_009: 'kilometrom', directions_010: 'metrom', directions_011: 'skretanjem', directions_012: 'naseljem',
  directions_013: 'predgrađem', directions_014: 'stajalištem', directions_015: 'prugom', directions_016: 'prolazom',
  directions_017: 'vožnjom', directions_018: 'odredištem', directions_019: 'bulevarom', directions_020: 'spomenikom',
  directions_021: 'prevozom',
  // 26 Kasım: routine (gün düzeni), 47. ünite. Elle yazıldı, kuraldan türetilmedi.
  routine_001: 'jutrom', routine_002: 'budilnikom', routine_003: 'rasporedom', routine_004: 'navikom',
  routine_005: 'obrokom', routine_006: 'kalendarom', routine_007: 'podsetnikom', routine_008: 'češljem',
  routine_009: 'brijačem', routine_010: 'šamponom', routine_011: 'kremom', routine_012: 'parfemom',
  routine_013: 'dezodoransom', routine_014: 'frizurom',
  // 27 Kasım: work (iş ve ofis), 48. ünite. Elle yazıldı, kuraldan türetilmedi. Yumuşak gövde -em: poslodavcem, izveštajem.
  work_001: 'kolegom', work_002: 'poslodavcem', work_003: 'kandidatom', work_004: 'menadžerom', work_005: 'vlasnikom',
  work_006: 'timom', work_007: 'intervjuom', work_008: 'izveštajem', work_009: 'konkursom', work_010: 'rezultatom',
  work_011: 'uslovom', work_012: 'biografijom', work_013: 'karijerom', work_014: 'povišicom', work_015: 'praksom',
  work_016: 'obukom', work_017: 'prezentacijom', work_018: 'fasciklom', work_019: 'beleškom', work_020: 'unapređenjem',
  work_021: 'bolovanjem', work_022: 'odeljenjem',
  // 28 Kasım: education (okul ve üniversite), 49. ünite. Elle yazıldı, kuraldan türetilmedi. Yumuşak ünsüzden sonra -em: esejem, brucošem, predavanjem; -ost: književnosti (hrabrosti gibi; književnošću da doğru, uygulama -i biçimini öğretiyor).
  education_001: 'predavanjem', education_002: 'semestrom', education_003: 'indeksom', education_004: 'stipendijom', education_005: 'školarinom',
  education_006: 'menzom', education_007: 'amfiteatrom', education_008: 'smerom', education_009: 'esejem', education_010: 'udžbenikom',
  education_011: 'lektirom', education_012: 'kredom', education_013: 'prosekom', education_014: 'znanjem', education_015: 'obrazovanjem',
  education_016: 'čitaonicom', education_017: 'književnosti', education_018: 'pernicom', education_019: 'takmičenjem', education_020: 'nagradom',
  education_021: 'gimnazijom', education_022: 'maturom', education_023: 'brucošem', education_024: 'izostankom', education_025: 'kolokvijumom',
  education_026: 'eksperimentom', education_027: 'ekskurzijom', education_028: 'gradivom',
  // 28 Kasım: media, 50. ünite. Elle yazıldı. vest → vešću (tek heceli dişil, so → solju gibi; vesti de duyulur, uygulama -ju biçimini öğretiyor); yumuşak ünsüzden sonra -em: voditeljem, gledaocem, dokumentarcem.
  media_001: 'vešću', media_002: 'emisijom', media_003: 'pretplatom', media_004: 'novinama', media_005: 'časopisom',
  media_006: 'člankom', media_007: 'reklamom', media_008: 'serijom', media_009: 'voditeljem', media_010: 'gledaocem',
  media_011: 'slušaocem', media_012: 'čitaocem', media_013: 'radiom', media_014: 'kritikom', media_015: 'naslovom',
  media_016: 'izdanjem', media_017: 'štampom', media_018: 'objavom', media_019: 'komentarom', media_020: 'snimkom',
  media_021: 'antenom', media_022: 'izvorom', media_023: 'istinom', media_024: 'glasinom', media_025: 'anketom',
  media_026: 'dokumentarcem', media_027: 'urednikom', media_028: 'skandalom', media_029: 'kvizom', media_030: 'tajnom',
  // 28 Kasım: relationships, 51. ünite. Elle yazıldı. vernost → vernosti (-ost isimlerinde uygulamanın seçtiği biçim: hrabrosti, književnosti); yumuşak c'den sonra -em: samcem, udovcem; mladoženjom.
  relationships_001: 'razvodom', relationships_002: 'poznanikom', relationships_003: 'svađom', relationships_004: 'prijateljstvom', relationships_005: 'poštovanjem',
  relationships_006: 'podrškom', relationships_007: 'uvredom', relationships_008: 'izvinjenjem', relationships_009: 'dogovorom', relationships_010: 'sukobom',
  relationships_011: 'nesporazumom', relationships_012: 'svedokom', relationships_013: 'kumom', relationships_014: 'mladoženjom', relationships_015: 'svekrvom',
  relationships_016: 'svekrom', relationships_017: 'vernosti', relationships_018: 'izdajom', relationships_019: 'druženjem', relationships_020: 'posetom',
  relationships_021: 'samcem', relationships_022: 'udovicom', relationships_023: 'udovcem', relationships_024: 'simpatijom', relationships_025: 'izlaskom',
  relationships_026: 'partnerom', relationships_027: 'veridbom', relationships_028: 'godišnjicom',
  // 28 Kasım: sport, 52. ünite. Elle yazıldı. Yumuşak ünsüzden sonra -em: igračem, navijačem, mišićem; poluvremenom; sudijom, sportistom.
  sport_001: 'treningom', sport_002: 'pobedom', sport_003: 'porazom', sport_004: 'golom', sport_005: 'igračem',
  sport_006: 'trenerom', sport_007: 'navijačem', sport_008: 'sudijom', sport_009: 'terenom', sport_010: 'plivanjem',
  sport_011: 'trčanjem', sport_012: 'odbojkom', sport_013: 'rukometom', sport_014: 'skijanjem', sport_015: 'šampionom',
  sport_016: 'medaljom', sport_017: 'kondicijom', sport_018: 'mišićem', sport_019: 'maratonom', sport_020: 'prvenstvom',
  sport_021: 'sezonom', sport_022: 'sportistom', sport_023: 'rekordom', sport_024: 'poluvremenom', sport_025: 'kapitenom',
  sport_026: 'dresom', sport_027: 'reketom', sport_028: 'snagom',
  // 28 Kasım: environment, 53. ünite. Elle yazıldı. požarom (r'den sonra -om), semenom.
  environment_001: 'zagađenjem', environment_002: 'smogom', environment_003: 'dimom', environment_004: 'bukom', environment_005: 'atmosferom',
  environment_006: 'ekologijom', environment_007: 'otpadom', environment_008: 'reciklažom', environment_009: 'plastikom', environment_010: 'ambalažom',
  environment_011: 'kartonom', environment_012: 'energijom', environment_013: 'naftom', environment_014: 'elektranom', environment_015: 'toplotom',
  environment_016: 'sušom', environment_017: 'poplavom', environment_018: 'zemljotresom', environment_019: 'požarom', environment_020: 'vulkanom',
  environment_021: 'mrazom', environment_022: 'munjom', environment_023: 'zaštitom', environment_024: 'vrstom', environment_025: 'semenom',
  environment_026: 'insektom', environment_027: 'mravom', environment_028: 'zmijom',
  // 29 Kasım: celebrations, 54. ünite. Elle yazıldı. muzičarom ve vašarom (r'den sonra -om), pečenjem (nj'den sonra -em), orkestrom.
  celebrations_001: 'čestitkom', celebrations_002: 'pozivnicom', celebrations_003: 'vatrometom', celebrations_004: 'dočekom', celebrations_005: 'karnevalom',
  celebrations_006: 'vašarom', celebrations_007: 'kostimom', celebrations_008: 'gozbom', celebrations_009: 'trpezom', celebrations_010: 'pečenjem',
  celebrations_011: 'sarmom', celebrations_012: 'česnicom', celebrations_013: 'badnjakom', celebrations_014: 'žitom', celebrations_015: 'imendanom',
  celebrations_016: 'bajramom', celebrations_017: 'ramazanom', celebrations_018: 'postom', celebrations_019: 'džamijom', celebrations_020: 'molitvom',
  celebrations_021: 'ikonom', celebrations_022: 'sveštenikom', celebrations_023: 'anđelom', celebrations_024: 'nevestom', celebrations_025: 'muzičarom',
  celebrations_026: 'orkestrom', celebrations_027: 'trubom', celebrations_028: 'harmonikom',
  // 29 Kasım: abstract (soyut kavramlar), 57. ünite. Elle yazıldı, kuraldan türetilmedi. Yumuşak j'den sonra -em: značajem, uticajem, mišljenjem; -ost: sličnosti (uygulamanın öğrettiği biçim, vernosti gibi).
  abstract_001: 'idejom', abstract_002: 'mišljenjem', abstract_003: 'stavom', abstract_004: 'utiskom', abstract_005: 'činjenicom',
  abstract_006: 'dokazom', abstract_007: 'temom', abstract_008: 'pojmom', abstract_009: 'teorijom', abstract_010: 'razlikom',
  abstract_011: 'sličnosti', abstract_012: 'mogućnosti', abstract_013: 'situacijom', abstract_014: 'sudbinom', abstract_015: 'sumnjom',
  abstract_016: 'pažnjom', abstract_017: 'neuspehom', abstract_018: 'napretkom', abstract_019: 'vrednosti', abstract_020: 'odgovornosti',
  abstract_021: 'slobodom', abstract_022: 'pravdom', abstract_023: 'ulogom', abstract_024: 'značajem', abstract_025: 'načinom',
  abstract_026: 'uticajem', abstract_027: 'sistemom', abstract_028: 'prednosti', abstract_029: 'rizikom', abstract_030: 'opasnosti',
  // 29 Kasım: cooking, 59. ünite. Elle yazıldı. c'den sonra -em: kvascem; kayan a: sastojkom, bosiljkom; sa cimetom, sa šlagom, sa senfom.
  cooking_001: 'sastojkom', cooking_002: 'varjačom', cooking_003: 'cediljkom', cooking_004: 'testom', cooking_005: 'sosom',
  cooking_006: 'začinom', cooking_007: 'peršunom', cooking_008: 'keceljom', cooking_009: 'gibanicom', cooking_010: 'korom',
  cooking_011: 'kriškom', cooking_012: 'prstohvatom', cooking_013: 'mirođijom', cooking_014: 'bosiljkom', cooking_015: 'cimetom',
  cooking_016: 'kvascem', cooking_017: 'šlagom', cooking_018: 'vanilom', cooking_019: 'pitom', cooking_020: 'kečapom',
  cooking_021: 'senfom', cooking_022: 'majonezom',
  // 29 Kasım: shopping2 (alışveriş 2), 60. ünite. Elle yazıldı, kuraldan türetilmedi. č → -em: potrošačem; -nje → -njem: plaćanjem; kayan a: litrom, troškom.
  shopping2_001: 'reklamacijom', shopping2_002: 'potrošačem', shopping2_003: 'akcijom', shopping2_004: 'proizvodom', shopping2_005: 'robom',
  shopping2_006: 'kuponom', shopping2_007: 'etiketom', shopping2_008: 'štandom', shopping2_009: 'pultom', shopping2_010: 'komadom',
  shopping2_011: 'kilogramom', shopping2_012: 'gramom', shopping2_013: 'litrom', shopping2_014: 'troškom', shopping2_015: 'zamenom',
  shopping2_016: 'kasirom', shopping2_017: 'plaćanjem', shopping2_018: 'ratom', shopping2_019: 'prodajom', shopping2_020: 'drogerijom',
  shopping2_021: 'zlatarom', shopping2_022: 'optikom', shopping2_023: 'ribarnicom', shopping2_024: 'uputstvom', shopping2_025: 'piljarnicom',
  // 29 Kasım: internet, 61. ünite. Elle yazıldı, kuraldan türetilmedi. Yumuşak ünsüzden sonra -em: pretraživačem, uređajem, sadržajem, pratiocem; -nje → -njem: obaveštenjem.
  internet_001: 'nalogom', internet_002: 'profilom', internet_003: 'korisnikom', internet_004: 'linkom', internet_005: 'pretraživačem',
  internet_006: 'obaveštenjem', internet_007: 'ažuriranjem', internet_008: 'lajkom', internet_009: 'pratiocem', internet_010: 'kontaktom',
  internet_011: 'imenikom', internet_012: 'dopunom', internet_013: 'virusom', internet_014: 'uređajem', internet_015: 'memorijom',
  internet_016: 'igricom', internet_017: 'emotikonom', internet_018: 'lokacijom', internet_019: 'pristupom', internet_020: 'brzinom',
  internet_021: 'podatkom', internet_022: 'tasterom', internet_023: 'grupom', internet_024: 'sadržajem',
  // 30 Kasım: culture, 62. ünite. Elle yazıldı, kuraldan türetilmedi. Yumuşak ünsüzden sonra -em: pevačem, rediteljem, bubnjem, poglavljem; -r'den sonra -om: slikarom, autorom; umetnosti (-ost, -i).
  culture_001: 'izložbom', culture_002: 'predstavom', culture_003: 'umetnikom', culture_004: 'umetnosti', culture_005: 'slikarom',
  culture_006: 'pevačem', culture_007: 'galerijom', culture_008: 'publikom', culture_009: 'rediteljem', culture_010: 'scenom',
  culture_011: 'aplauzom', culture_012: 'operom', culture_013: 'baletom', culture_014: 'horom', culture_015: 'pesnikom',
  culture_016: 'romanom', culture_017: 'pričom', culture_018: 'skulpturom', culture_019: 'portretom', culture_020: 'instrumentom',
  culture_021: 'klavirom', culture_022: 'violinom', culture_023: 'bubnjem', culture_024: 'nastupom', culture_025: 'premijerom',
  culture_026: 'talentom', culture_027: 'delom', culture_028: 'remek-delom', culture_029: 'autorom', culture_030: 'likom',
  culture_031: 'probom', culture_032: 'poezijom', culture_033: 'poglavljem', culture_034: 'stripom', culture_035: 'fotografom',
  culture_036: 'arhitekturom', culture_037: 'zbirkom',
  // 30 Kasım: health2, 63. ünite. Elle yazıldı, kuraldan türetilmedi. bolničarom (-r'den sonra -om, slikarom gibi); krvlju, košću (tek heceli dişil -ju); pritiskom, ožiljkom (kayan a).
  health2_001: 'simptomom', health2_002: 'pritiskom', health2_003: 'vakcinom', health2_004: 'uputom', health2_005: 'nalazom',
  health2_006: 'infekcijom', health2_007: 'ožiljkom', health2_008: 'modricom', health2_009: 'opekotinom', health2_010: 'prelomom',
  health2_011: 'injekcijom', health2_012: 'antibiotikom', health2_013: 'operacijom', health2_014: 'zuboboljom', health2_015: 'vrtoglavicom',
  health2_016: 'prolivom', health2_017: 'hirurgom', health2_018: 'specijalistom', health2_019: 'dijagnozom', health2_020: 'terapijom',
  health2_021: 'krvlju', health2_022: 'pulsom', health2_023: 'jetrom', health2_024: 'bubregom', health2_025: 'košću',
  health2_026: 'zglobom', health2_027: 'kičmom', health2_028: 'astmom', health2_029: 'dijabetesom', health2_030: 'rendgenom',
  health2_031: 'ultrazvukom', health2_032: 'dozom', health2_033: 'nuspojavom', health2_034: 'bolničarom', health2_035: 'svrabom',
  health2_036: 'osipom',
  // 30 Kasım: travel2, 64. ünite. Elle yazıldı, kuraldan türetilmedi. vodičem, dvorcem, vidikovcem (č / c'den sonra -em); recepcionerom, manastirom, planinarom (-r'den sonra -om); znamenitosti (-ost kararı, umetnosti gibi); boravkom, turizmom (kayan a).
  travel2_001: 'turistom', travel2_002: 'vodičem', travel2_003: 'recepcionerom', travel2_004: 'razgledanjem', travel2_005: 'krstarenjem',
  travel2_006: 'aranžmanom', travel2_007: 'trajektom', travel2_008: 'znamenitosti', travel2_009: 'dvorcem', travel2_010: 'tvrđavom',
  travel2_011: 'manastirom', travel2_012: 'planinarenjem', travel2_013: 'letovanjem', travel2_014: 'zimovanjem', travel2_015: 'inostranstvom',
  travel2_016: 'vagonom', travel2_017: 'kanjonom', travel2_018: 'vikendicom', travel2_019: 'valutom', travel2_020: 'navigacijom',
  travel2_021: 'planinarom', travel2_022: 'suncobranom', travel2_023: 'ležaljkom', travel2_024: 'noćenjem', travel2_025: 'kompasom',
  travel2_026: 'boravkom', travel2_027: 'turizmom', travel2_028: 'vidikovcem',
  // 2 Aralık: body2, 65. ünite. Elle yazıldı, kuraldan türetilmedi. palcem (c'den sonra -em); potiljkom, laktom, noktom, pupkom, mozgom (kayan a); plućima, grudima (çoğul-only).
  body2_001: 'telom', body2_002: 'obrvom', body2_003: 'trepavicom', body2_004: 'čelom', body2_005: 'obrazom',
  body2_006: 'bradom', body2_007: 'usnom', body2_008: 'vilicom', body2_009: 'slepoočnicom', body2_010: 'potiljkom',
  body2_011: 'lobanjom', body2_012: 'laktom', body2_013: 'dlanom', body2_014: 'pesnicom', body2_015: 'palcem',
  body2_016: 'noktom', body2_017: 'strukom', body2_018: 'kukom', body2_019: 'pupkom', body2_020: 'pazuhom',
  body2_021: 'butinom', body2_022: 'petom', body2_023: 'stopalom', body2_024: 'rebrom', body2_025: 'mozgom',
  body2_026: 'plućima', body2_027: 'grudima', body2_028: 'venom',
  // 3 Aralık: feelings2, 66. ünite. Elle yazıldı, kuraldan türetilmedi. çok heceli -ost'lu dişiller -i (sa upornosti, vernosti gibi); savest iki heceli -st, savešću (vest → vešću gibi); optimistom.
  feelings2_001: 'uzdahom', feelings2_002: 'usamljenosti', feelings2_003: 'nostalgijom', feelings2_004: 'zahvalnosti', feelings2_005: 'karakterom',
  feelings2_006: 'osobinom', feelings2_007: 'krivicom', feelings2_008: 'saosećanjem', feelings2_009: 'kukavicom', feelings2_010: 'lenjosti',
  feelings2_011: 'radoznalosti', feelings2_012: 'upornosti', feelings2_013: 'skromnosti', feelings2_014: 'ambicijom', feelings2_015: 'savešću',
  feelings2_016: 'inatom', feelings2_017: 'ljubaznosti', feelings2_018: 'ponašanjem', feelings2_019: 'iskrenosti', feelings2_020: 'optimistom',
  feelings2_021: 'pesimistom',
  // 3 Aralık: chores, 67. ünite. Elle yazıldı, kuraldan türetilmedi. izbeljivačem, vešerajem (yumuşak ünsüz -em); ljubimcem, kamencem (-ac → -cem).
  chores_001: 'čišćenjem', chores_002: 'prljavštinom', chores_003: 'paučinom', chores_004: 'štipaljkom', chores_005: 'vešalicom',
  chores_006: 'džogerom', chores_007: 'đubrovnikom', chores_008: 'izbeljivačem', chores_009: 'kosilicom', chores_010: 'lopatom',
  chores_011: 'korovom', chores_012: 'travnjakom', chores_013: 'ljubimcem', chores_014: 'ostavom', chores_015: 'domaćinstvom',
  chores_016: 'kamencem', chores_017: 'mrvicom', chores_018: 'vešerajem',
  // 3 Aralık: jobsearch, 68. ünite. Elle yazıldı, kuraldan türetilmedi. stažem (ž yumuşak, -em); nezaposlenosti (-ost).
  jobsearch_001: 'veštinom', jobsearch_002: 'kvalifikacijom', jobsearch_003: 'zanimanjem', jobsearch_004: 'strukom', jobsearch_005: 'pripravnikom',
  jobsearch_006: 'zaposlenjem', jobsearch_007: 'bonusom', jobsearch_008: 'otkazom', jobsearch_009: 'zapošljavanjem', jobsearch_010: 'nezaposlenosti',
  jobsearch_011: 'sindikatom', jobsearch_012: 'štrajkom', jobsearch_013: 'prihodom', jobsearch_014: 'sektorom', jobsearch_015: 'industrijom',
  jobsearch_016: 'očekivanjem', jobsearch_017: 'nadoknadom', jobsearch_018: 'stažem',
  // 3 Aralık: officialdom, 69. ünite. Elle yazıldı, kuraldan türetilmedi. katastrom (kayan a); prebivalištem, punomoćjem (-e → -em).
  officialdom_001: 'izvodom', officialdom_002: 'prebivalištem', officialdom_003: 'ministarstvom', officialdom_004: 'prevodom', officialdom_005: 'notarom',
  officialdom_006: 'apostilom', officialdom_007: 'izjavom', officialdom_008: 'punomoćjem', officialdom_009: 'birokratijom', officialdom_010: 'žalbom',
  officialdom_011: 'katastrom', officialdom_012: 'državljaninom', officialdom_013: 'azilom', officialdom_014: 'carinikom', officialdom_015: 'deklaracijom',
  officialdom_016: 'glasanjem', officialdom_017: 'ovlašćenjem',
  // 3 Aralık: city2, 70. ünite. Elle yazıldı, kuraldan türetilmedi. tornjem (kayan a + nj yumuşak), obilaznicom, biciklistom.
  city2_001: 'podvožnjakom', city2_002: 'nadvožnjakom', city2_003: 'pothodnikom', city2_004: 'gradilištem', city2_005: 'ivičnjakom',
  city2_006: 'kanalizacijom', city2_007: 'vodovodom', city2_008: 'banderom', city2_009: 'obilaznicom', city2_010: 'kontejnerom',
  city2_011: 'soliterom', city2_012: 'hidrantom', city2_013: 'rupom', city2_014: 'gradonačelnikom', city2_015: 'kolovozom',
  city2_016: 'igralištem', city2_017: 'šetalištem', city2_018: 'dizalicom', city2_019: 'bagerom', city2_020: 'biciklistom',
  city2_021: 'tornjem', city2_022: 'ćorsokakom',
  // 3 Aralık: nature2, 71. ünite. Elle yazıldı, kuraldan türetilmedi. visoravni (çok heceli dişil ünsüz -i), šljunkom (kayan a), ušćem.
  nature2_001: 'visoravni', nature2_002: 'klisurom', nature2_003: 'deltom', nature2_004: 'grebenom', nature2_005: 'padinom',
  nature2_006: 'močvarom', nature2_007: 'ušćem', nature2_008: 'zalivom', nature2_009: 'poluostrvom', nature2_010: 'rtom',
  nature2_011: 'moreuzom', nature2_012: 'šljunkom', nature2_013: 'dinom', nature2_014: 'oazom', nature2_015: 'ravnicom',
  nature2_016: 'prašumom', nature2_017: 'glečerom', nature2_018: 'lavinom', nature2_019: 'lavom', nature2_020: 'kraterom',
  nature2_021: 'plimom', nature2_022: 'osekom', nature2_023: 'kontinentom', nature2_024: 'livadom',
  // 3 Aralık: hobbies, 72. ünite. Elle yazıldı, kuraldan türetilmedi. mamcem (kayan a, c yumuşak → -em), šahom (h sert).
  hobbies_001: 'šahom', hobbies_002: 'figurom', hobbies_003: 'partijom', hobbies_004: 'potezom', hobbies_005: 'protivnikom',
  hobbies_006: 'turnirom', hobbies_007: 'pobednikom', hobbies_008: 'pletenjem', hobbies_009: 'vezom', hobbies_010: 'klupkom',
  hobbies_011: 'keramikom', hobbies_012: 'glinom', hobbies_013: 'zanatom', hobbies_014: 'pecanjem', hobbies_015: 'udicom',
  hobbies_016: 'mamcem', hobbies_017: 'jahanjem', hobbies_018: 'ronjenjem', hobbies_019: 'jedrenjem', hobbies_020: 'kolekcionarom',
  hobbies_021: 'akvarijumom', hobbies_022: 'golubom', hobbies_023: 'bilijarom', hobbies_024: 'kockicom', hobbies_025: 'klubom',
  hobbies_026: 'članom', hobbies_027: 'bendom',
  // 3 Aralık: family2, 73. ünite. Elle yazıldı, kuraldan türetilmedi. blizancem, starcem (kayan a, c yumuşak → -em), smrću (t + j → ć), krštenjem, grobljem.
  family2_001: 'rodbinom', family2_002: 'strinom', family2_003: 'ujnom', family2_004: 'nećakom', family2_005: 'sestričnom',
  family2_006: 'prababom', family2_007: 'pradedom', family2_008: 'tastom', family2_009: 'taštom', family2_010: 'šurakom',
  family2_011: 'svastikom', family2_012: 'deverom', family2_013: 'zaovom', family2_014: 'polubratom', family2_015: 'polusestrom',
  family2_016: 'očuhom', family2_017: 'kumom', family2_018: 'krštenjem', family2_019: 'trudnoćom', family2_020: 'dečakom',
  family2_021: 'devojčicom', family2_022: 'blizancem', family2_023: 'starcem', family2_024: 'staricom', family2_025: 'smrću',
  family2_026: 'sahranom', family2_027: 'grobljem',
  // 3 Aralık: home2, 74. ünite. Elle yazıldı, kuraldan türetilmedi. valjkom (kayan a), osiguračem ve krečem (č yumuşak → -em), električarom (-ar → -om).
  home2_001: 'bušilicom', home2_002: 'testerom', home2_003: 'valjkom', home2_004: 'libelom', home2_005: 'burgijom',
  home2_006: 'osiguračem', home2_007: 'slavinom', home2_008: 'žicom', home2_009: 'električarom', home2_010: 'vodoinstalaterom',
  home2_011: 'krečem', home2_012: 'gipsom', home2_013: 'silikonom', home2_014: 'pukotinom', home2_015: 'vlagom',
  home2_016: 'molerom', home2_017: 'stolarom', home2_018: 'keramičarom', home2_019: 'ciglom', home2_020: 'malterom',
  home2_021: 'izolacijom', home2_022: 'farbom', home2_023: 'ventilom', home2_024: 'tiplom', home2_025: 'olukom',
  // 3 Aralık: food3, 75. ünite. Elle yazıldı, kuraldan türetilmedi. prebrancem ve ražnjićem (yumuşak ünsüz → -em), podvarkom (kayan a).
  food3_001: 'projom', food3_002: 'prebrancem', food3_003: 'podvarkom', food3_004: 'urnebesom', food3_005: 'turšijom',
  food3_006: 'slaninom', food3_007: 'kulenom', food3_008: 'pršutom', food3_009: 'teletinom', food3_010: 'kačamakom',
  food3_011: 'lepinjom', food3_012: 'krofnom', food3_013: 'tulumbom', food3_014: 'baklavom', food3_015: 'vanilicom',
  food3_016: 'pekmezom', food3_017: 'kompotom', food3_018: 'šljivovicom', food3_019: 'ražnjićem', food3_020: 'krempitom',
};

const NOUNS = INITIAL_VOCABULARY.flatMap((word) => {
  const noun = getNounGender(word.id, word.serbian, word.category);
  return noun ? [{ word, noun }] : [];
});

function byId(id: string) {
  const entry = NOUNS.find((item) => item.word.id === id);
  if (!entry) throw new Error(`isim yok: ${id}`);
  return entry;
}

function instrumentalOf(id: string): string {
  const { word, noun } = byId(id);
  return toInstrumental(word.serbian, noun).toLowerCase();
}

describe('instrumental', () => {
  it('tablo isimlerin tamamını kapsar', () => {
    expect(Object.keys(TRUTH).sort()).toEqual(NOUNS.map((item) => item.word.id).sort());
  });

  it('kural + veri bağımsız tabloyu birebir üretir', () => {
    const wrong = NOUNS.filter(({ word }) => instrumentalOf(word.id) !== TRUTH[word.id]).map(
      ({ word }) => `${word.serbian}: ${instrumentalOf(word.id)} ≠ ${TRUTH[word.id]}`,
    );
    expect(wrong).toEqual([]);
  });

  it('çoğunluk kuraldan gelir, veride yazılı her biçim gerçekten kuraldan farklıdır', () => {
    const overridden = NOUNS.filter(({ noun }) => noun.instrumental !== undefined);
    expect(overridden.length).toBeLessThan(NOUNS.length / 8);
    for (const { word, noun } of overridden) {
      const ruleOnly = toInstrumental(word.serbian, { gender: noun.gender, pluralOnly: noun.pluralOnly }).toLowerCase();
      expect(`${word.serbian}: ${ruleOnly}`).not.toBe(`${word.serbian}: ${noun.instrumental}`);
    }
  });

  it('yumuşak ünsüzden sonra -em, sert ünsüzden sonra -om', () => {
    expect(instrumentalOf('family_009')).toBe('mužem');
    expect(instrumentalOf('food_004')).toBe('čajem');
    expect(instrumentalOf('family_014')).toBe('prijateljem');
    expect(instrumentalOf('places_009')).toBe('kafićem');
    expect(instrumentalOf('family_005')).toBe('bratom');
    expect(instrumentalOf('food_022')).toBe('šećerom');
  });

  it('nötr -o → -om, nötr -e → -em', () => {
    expect(instrumentalOf('places_002')).toBe('selom');
    expect(instrumentalOf('places_013')).toBe('morem');
    expect(instrumentalOf('body_009')).toBe('srcem');
  });

  it('-a ile biten isim -om alır, ses değişimi olmaz (majka → majkom, deda → dedom)', () => {
    expect(instrumentalOf('family_002')).toBe('majkom');
    expect(instrumentalOf('places_007')).toBe('bankom');
    expect(instrumentalOf('family_013')).toBe('dedom');
  });

  it('-ac ile biten eril isimde kayan a düşer ve -em gelir', () => {
    expect(instrumentalOf('objects_013')).toBe('novcem');
    expect(instrumentalOf('jobs_011')).toBe('glumcem');
  });

  describe('dikkat dağıtıcılar', () => {
    it('doğru cevabı içermez ve tekrar etmez', () => {
      for (const { word } of NOUNS) {
        const correct = TRUTH[word.id];
        const distractors = instrumentalDistractors(word.serbian, correct);
        expect(distractors).not.toContain(correct);
        expect(new Set(distractors).size).toBe(distractors.length);
      }
    });

    it('-om / -em karışıklığı şıklarda bulunur (*mužom, *gradem)', () => {
      expect(instrumentalDistractors('Muž', 'mužem')).toContain('mužom');
      expect(instrumentalDistractors('Grad', 'gradom')).toContain('gradem');
    });
  });

  it('açıklama doğru biçimi söyler, İngilizce arayüzde İngilizcedir', () => {
    const muz = byId('family_009');
    expect(explainInstrumental(getMessages('tr'), 'Muž', muz.noun)).toContain('mužem');
    expect(explainInstrumental(getMessages('en'), 'Muž', muz.noun)).toMatch(/soft consonant/);
    expect(explainInstrumental(getMessages('tr'), 'So', byId('food_021').noun)).toMatch(/Düzensiz/);
  });

  it('sözlük instrumental biçimiyle ismi bulur ("bratom" → Brat)', () => {
    expect(findInflectedMatch(byId('family_005').word, 'bratom')?.kind).toBe('instrumental');
  });

  describe('soru üretimi', () => {
    it('kalıp listelerindeki her kimlik kelime listesinde ve bir isim', () => {
      const ids = [...TRANSPORT_IDS, ...Object.keys(TOOL_FRAMES), ...Object.keys(PAIRING_FRAMES), ...Object.keys(POSITION_FRAMES)];
      for (const id of ids) expect(byId(id)).toBeDefined();
    });

    it('doğru cevap tablodaki biçimdir ve şıklarda bir kez geçer', () => {
      for (let run = 0; run < 20; run++) {
        const questions = generateGrammarQuiz('Instrumental', { language: 'tr' })
          .flatMap((group) => group.questions)
          .filter((question) => question.type === 'instrumental');
        for (const question of questions) {
          expect(question.correctAnswer).toBe(TRUTH[question.word.id]);
          expect(question.options.filter((option) => option === question.correctAnswer)).toHaveLength(1);
        }
      }
    });

    it('kalıp ismin türüne uyar', () => {
      const word = (id: string) => byId(id).word;
      expect(instrumentalKind(word('family_005'))).toBe('person');
      expect(instrumentalFrames(word('family_005'), 'person')).toEqual(expect.arrayContaining(['Idem sa ___.', 'Pričam sa ___.']));
      expect(instrumentalFrames(word('travel_001'), 'transport')).toEqual(expect.arrayContaining(['Idem ___.', 'Putujem ___.']));
      expect(instrumentalFrames(word('objects_015'), 'tool')).toEqual(['Pišem ___.']);
      expect(instrumentalFrames(word('food_005'), 'pairing')).toEqual(['Kafa sa ___.']);
      expect(instrumentalFrames(word('objects_006'), 'position')).toEqual(['Sedimo za ___.']);
      expect(instrumentalKind(word('body_001'))).toBeNull();
      expect(instrumentalKind(word('places_001'))).toBeNull();
    });

    it('konu testi beş kalıbın her birinden en az INSTRUMENTAL_QUIZ_MIN_PER_KIND soru içerir', () => {
      for (let run = 0; run < 20; run++) {
        const all = generateGrammarQuiz('Instrumental', { language: 'tr' }).flatMap((group) => group.questions);
        expect(all).toHaveLength(12);
        for (const kind of ['person', 'transport', 'tool', 'pairing', 'position'] as const) {
          expect(all.filter((question) => instrumentalKind(question.word) === kind).length).toBeGreaterThanOrEqual(INSTRUMENTAL_QUIZ_MIN_PER_KIND);
        }
      }
    });

    it('karışık quizde yalnızca kişi ve ulaşım sorulur', () => {
      const objects = INITIAL_VOCABULARY.filter((word) => word.category === 'objects' || word.category === 'food');
      const family = INITIAL_VOCABULARY.filter((word) => word.category === 'family');
      let familyInstrumentals = 0;
      for (let run = 0; run < 40; run++) {
        const groups = generateQuizGroups(objects, buildQuizOptions(objects, 'latin', { language: 'tr' }));
        for (const question of groups.flatMap((group) => group.questions)) {
          if (question.type === 'instrumental') expect(['person', 'transport']).toContain(instrumentalKind(question.word));
        }
        const familyQuiz = generateQuizGroups(family, buildQuizOptions(family, 'latin', { language: 'tr' }));
        familyInstrumentals += familyQuiz.flatMap((group) => group.questions).filter((question) => question.type === 'instrumental').length;
      }
      expect(familyInstrumentals).toBeGreaterThan(0);
    });
  });

  it('ünsüzle biten dişil isimler instrumental quizinde sorulmaz (-i ve -ju ikisi de doğru)', () => {
    // ljubav → ljubavlju doğru cevapken "ljubavi" yanlış şık olarak çıkarsa öğrenci haksız yere yanlış alır.
    const iStem = INITIAL_VOCABULARY.filter((word) => {
      const gender = getNounGender(word.id, word.serbian, word.category);
      return gender?.gender === 'f' && !gender.pluralOnly && /[^aeiou]$/i.test(word.serbian);
    });
    expect(iStem.map((word) => word.id)).toEqual(
      expect.arrayContaining(['schoolwork_012', 'wellbeing_030', 'wellbeing_033']),
    );
    for (const word of iStem) {
      expect(instrumentalKind(word)).toBeNull();
    }
  });
});
