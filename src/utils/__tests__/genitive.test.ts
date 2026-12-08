import { explainGenitive, genitiveDistractors, toGenitive } from '@utils/genitive';
import { toLocative } from '@utils/locative';
import { getNounGender } from '@data/nounData';
import { DRINK_MEASURES, WEEKDAY_IDS, originPreposition } from '@data/genitiveData';
import { NA_PLACE_IDS } from '@data/locativeData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { findInflectedMatch } from '@utils/dictionary';
import {
  GENITIVE_QUIZ_MIN_PER_KIND,
  buildQuizOptions,
  generateGrammarQuiz,
  generateQuizGroups,
  genitiveFrames,
  genitiveKind,
} from '@services/quizService';
import { getMessages } from '@/i18n';

/**
 * Bağımsız doğruluk tablosu: 338 ismin genitif tekili. Kuraldan ya da lokatif
 * tablosundan türetilmedi, dil bilgisinden yazıldı. Kuralın zorlandığı yerler:
 * kayan a (novca, petka, vetra, oca), -et / -en genişlemesi (deteta, jajeta,
 * vremena, podneva), -l'li gövde (stola, posla), so → soli, ses değişiminin
 * OLMAMASI (banke, knjige, noge) ve çoğullar (vrata, naočara, cipela, roditelja).
 */
const TRUTH: Record<string, string> = {
  food_001: 'hleba', food_002: 'vode', food_003: 'kafe', food_004: 'čaja', food_005: 'mleka',
  food_006: 'soka', food_007: 'mesa', food_008: 'jagnjeta', food_009: 'piletine', food_010: 'ribe',
  food_011: 'krompira', food_012: 'paradajza', food_013: 'luka', food_014: 'pirinča', food_015: 'sira',
  food_016: 'jajeta', food_017: 'voća', food_018: 'povrća', food_019: 'jabuke', food_020: 'banane',
  food_021: 'soli', food_022: 'šećera', food_023: 'supe', food_024: 'torte', food_025: 'vina',
  food_026: 'govedine', food_027: 'svinjetine', food_028: 'palačinke',

  objects_001: 'kuće', objects_002: 'stana', objects_003: 'knjige', objects_004: 'telefona', objects_005: 'auta',
  objects_006: 'stola', objects_007: 'stolice', objects_008: 'vrata', objects_009: 'prozora', objects_010: 'kreveta',
  objects_011: 'ormara', objects_012: 'torbe', objects_013: 'novca', objects_014: 'ključa', objects_015: 'olovke',
  objects_016: 'sveske', objects_017: 'novčanika', objects_018: 'kompjutera', objects_019: 'televizora', objects_020: 'frižidera',
  objects_021: 'šolje', objects_022: 'tanjira', objects_023: 'kašike', objects_024: 'viljuške', objects_025: 'noža',
  objects_026: 'ogledala', objects_027: 'lampe', objects_028: 'kišobrana', objects_029: 'časovnika', objects_030: 'naočara',

  numbers_001: 'nule', numbers_014: 'hiljade', numbers_015: 'sata', numbers_016: 'minuta', numbers_017: 'dana',
  numbers_018: 'nedelje', numbers_019: 'meseca', numbers_020: 'godine', numbers_027: 'podneva', numbers_028: 'ponoći',
  numbers_029: 'vremena', numbers_030: 'trenutka',

  family_001: 'porodice', family_002: 'majke', family_003: 'oca', family_004: 'roditelja', family_005: 'brata',
  family_006: 'sestre', family_007: 'sina', family_008: 'ćerke', family_009: 'muža', family_010: 'žene',
  family_011: 'deteta', family_012: 'bake', family_013: 'dede', family_014: 'prijatelja', family_015: 'bebe', family_016: 'prijateljice',

  body_001: 'glave', body_002: 'ruke', body_003: 'noge', body_004: 'oka', body_005: 'uha',
  body_006: 'usta', body_007: 'nosa', body_008: 'kose', body_009: 'srca', body_010: 'odeće',
  body_011: 'majice', body_012: 'pantalona', body_013: 'haljine', body_014: 'cipela', body_015: 'jakne',
  body_016: 'kape', body_017: 'duksa',

  calendar_001: 'ponedeljka', calendar_002: 'utorka', calendar_003: 'srede', calendar_004: 'četvrtka', calendar_005: 'petka',
  calendar_006: 'subote', calendar_007: 'nedelje', calendar_008: 'proleća', calendar_009: 'leta', calendar_010: 'jeseni',
  calendar_011: 'zime', calendar_012: 'sunca', calendar_013: 'kiše', calendar_014: 'snega', calendar_015: 'vetra',
  calendar_016: 'oblaka', calendar_017: 'vikenda',

  places_001: 'grada', places_002: 'sela', places_003: 'škole', places_004: 'posla', places_005: 'kancelarije',
  places_006: 'parka', places_007: 'banke', places_008: 'pošte', places_009: 'kafića', places_010: 'bioskopa',
  places_011: 'muzeja', places_012: 'univerziteta', places_013: 'mora', places_014: 'reke', places_015: 'vrtića', places_016: 'bazena',

  adjectives_019: 'boje',

  restaurant_001: 'konobara', restaurant_002: 'jelovnika', restaurant_003: 'rezervacije', restaurant_004: 'računa',
  restaurant_005: 'napojnice', restaurant_006: 'čaše', restaurant_007: 'predjela', restaurant_008: 'glavnog jela',
  restaurant_009: 'dezerta', restaurant_010: 'preporuke', restaurant_011: 'vegetarijanca',

  health_001: 'lekara', health_002: 'bolnice', health_003: 'apoteke', health_004: 'leka', health_007: 'temperature',
  health_008: 'pregleda', health_010: 'recepta', health_011: 'zuba', health_012: 'zdravlja',

  shopping_001: 'prodavnice', shopping_002: 'pijace', shopping_003: 'cene', shopping_007: 'kase', shopping_008: 'kartice', shopping_013: 'dinara', shopping_014: 'evra',
  shopping_009: 'gotovine', shopping_010: 'kese', shopping_011: 'veličine', shopping_012: 'popusta',

  travel_001: 'autobusa', travel_002: 'voza', travel_003: 'stanice', travel_004: 'aerodroma', travel_005: 'karte',
  travel_009: 'ulice', travel_010: 'mape', travel_011: 'hotela',

  produce_001: 'kruške', produce_002: 'šljive', produce_003: 'breskve', produce_004: 'kajsije', produce_005: 'trešnje',
  produce_006: 'višnje', produce_007: 'jagode', produce_008: 'maline', produce_009: 'grožđa', produce_010: 'lubenice',
  produce_011: 'dinje', produce_012: 'pomorandže', produce_013: 'limuna', produce_014: 'smokve', produce_015: 'krastavca',
  produce_016: 'paprike', produce_017: 'šargarepe', produce_018: 'kupusa', produce_019: 'spanaća', produce_020: 'salate',
  produce_021: 'graška', produce_022: 'pasulja', produce_023: 'pečurke', produce_024: 'kukuruza',
  produce_025: 'borovnice', produce_026: 'mandarine', produce_027: 'tikvice', produce_028: 'karfiola', produce_029: 'cvekle', produce_030: 'masline', produce_031: 'sočiva', produce_032: 'bundeve',

  weather_010: 'magle', weather_011: 'oluje', weather_012: 'stepena', weather_013: 'prognoze', weather_014: 'leda',

  jobs_001: 'učitelja', jobs_002: 'profesora', jobs_003: 'studenta', jobs_004: 'prodavca', jobs_005: 'kuvara',
  jobs_006: 'pekara', jobs_007: 'apotekara', jobs_008: 'poštara', jobs_009: 'frizera', jobs_010: 'mesara',
  jobs_011: 'glumca', jobs_012: 'vozača', jobs_013: 'radnika', jobs_014: 'policajca', jobs_015: 'pekare',
  jobs_016: 'mesare', jobs_017: 'knjižare', jobs_018: 'biblioteke', jobs_019: 'fakulteta', jobs_020: 'pozorišta',
  jobs_021: 'fabrike', jobs_022: 'restorana', jobs_023: 'poslastičarnice', jobs_024: 'salona',
  jobs_025: 'bibliotekara', jobs_026: 'vatrogasca', jobs_027: 'cvećare', jobs_028: 'samoposluge', jobs_029: 'trafike', jobs_030: 'kafane', jobs_031: 'radionice', jobs_032: 'laboratorije',

  home_001: 'sobe', home_002: 'kuhinje', home_003: 'kupatila', home_004: 'terase', home_005: 'dvorišta',
  home_006: 'vrta', home_007: 'zida', home_008: 'krova', home_009: 'lifta', home_010: 'ćebeta',
  home_011: 'jastuka', home_012: 'peškira', home_013: 'sapuna', home_014: 'tepiha', home_015: 'zavese',
  home_016: 'kauča', home_017: 'police', home_018: 'šporeta', home_019: 'komšije', home_020: 'adrese', home_021: 'toaleta', home_022: 'ograde', home_023: 'ćilima', home_024: 'komšinice',

  animals_001: 'psa', animals_002: 'mačke', animals_003: 'ptice', animals_004: 'konja', animals_005: 'krave',
  animals_006: 'svinje', animals_007: 'ovce', animals_008: 'kokoške', animals_009: 'patke', animals_010: 'medveda',
  animals_011: 'vuka', animals_012: 'lisice', animals_013: 'miša', animals_014: 'pčele', animals_015: 'leptira',
  animals_016: 'kornjače', animals_017: 'slona', animals_018: 'lava', animals_019: 'majmuna', animals_020: 'životinje', animals_021: 'koze', animals_022: 'veverice', animals_023: 'tigra', animals_024: 'žirafe',

  nature_001: 'drveta', nature_002: 'cveta', nature_003: 'šume', nature_004: 'planine', nature_005: 'jezera',
  nature_006: 'neba', nature_007: 'zvezde', nature_008: 'trave', nature_009: 'lista', nature_010: 'kamena',
  nature_011: 'peska', nature_012: 'ostrva', nature_013: 'plaže', nature_014: 'obale', nature_015: 'brda',
  nature_016: 'polja', nature_017: 'vazduha', nature_018: 'zemlje', nature_019: 'vatre', nature_020: 'cveća', nature_021: 'mesečine', nature_022: 'uvale', nature_023: 'stene', nature_024: 'žbuna',

  countries_001: 'srbije', countries_002: 'turske', countries_003: 'engleske', countries_004: 'nemačke', countries_005: 'francuske',
  countries_006: 'italije', countries_007: 'grčke', countries_008: 'rusije', countries_009: 'amerike', countries_010: 'hrvatske',
  countries_011: 'evrope', countries_012: 'beograda', countries_013: 'istanbula', countries_014: 'države', countries_015: 'granice',
  countries_016: 'pasoša', countries_017: 'jezika', countries_018: 'srbina', countries_019: 'turčina', countries_020: 'stranca', countries_021: 'španije', countries_022: 'austrije', countries_023: 'srpkinje', countries_024: 'turkinje',

  freetime_001: 'fudbala', freetime_002: 'košarke', freetime_003: 'muzike', freetime_004: 'filma', freetime_005: 'pesme',
  freetime_006: 'gitare', freetime_007: 'igre', freetime_008: 'utakmice', freetime_009: 'odmora', freetime_010: 'izleta',
  freetime_011: 'sporta', freetime_012: 'šetnje', freetime_013: 'slike', freetime_014: 'fotografije', freetime_015: 'koncerta',
  freetime_016: 'plesa', freetime_017: 'hobija', freetime_018: 'rođendana', freetime_019: 'poklona', freetime_020: 'žurke', freetime_021: 'tenisa', freetime_022: 'piknika', freetime_023: 'festivala', freetime_024: 'balona',

  city_001: 'tramvaja', city_002: 'taksija', city_003: 'bicikla', city_004: 'aviona', city_005: 'broda',
  city_006: 'mosta', city_007: 'trga', city_008: 'zgrade', city_009: 'crkve', city_010: 'centra',
  city_011: 'semafora', city_012: 'raskrsnice', city_013: 'parkinga', city_014: 'saobraćaja', city_015: 'trotoara',
  city_016: 'ulaza', city_017: 'izlaza', city_018: 'puta', city_019: 'gužve', city_020: 'sedišta', city_021: 'čamca', city_022: 'stadiona', city_023: 'kioska', city_024: 'fontane',

  // Okul/iş ve sağlık/duygu: kayan a (zadatka, projekta, kašlja, sna, pisca), ramena, leđa; ses değişimi YOK (gramatike, tuge).
  schoolwork_001: 'učenika', schoolwork_002: 'učenice', schoolwork_003: 'razreda', schoolwork_004: 'učionice', schoolwork_005: 'časa',
  schoolwork_006: 'lekcije', schoolwork_007: 'zadatka', schoolwork_008: 'ispita', schoolwork_009: 'ocene', schoolwork_010: 'pitanja',
  schoolwork_011: 'odgovora', schoolwork_012: 'reči', schoolwork_013: 'rečenice', schoolwork_014: 'rečnika', schoolwork_015: 'gramatike',
  schoolwork_016: 'papira', schoolwork_017: 'table', schoolwork_018: 'gumice', schoolwork_019: 'lenjira', schoolwork_020: 'ranca',
  schoolwork_021: 'raspusta', schoolwork_022: 'predmeta', schoolwork_023: 'istorije', schoolwork_024: 'matematike', schoolwork_025: 'geografije',
  schoolwork_026: 'fizike', schoolwork_027: 'hemije', schoolwork_028: 'diplome', schoolwork_029: 'direktora', schoolwork_030: 'šefa',
  schoolwork_031: 'sastanka', schoolwork_032: 'plate', schoolwork_033: 'ugovora', schoolwork_034: 'firme', schoolwork_035: 'iskustva',
  schoolwork_036: 'projekta', schoolwork_037: 'pauze', schoolwork_038: 'smene', schoolwork_039: 'penzije', schoolwork_040: 'inženjera',
  schoolwork_041: 'advokata', schoolwork_042: 'programera', schoolwork_043: 'novinara', schoolwork_044: 'zubara', schoolwork_045: 'pilota',
  schoolwork_046: 'seljaka', schoolwork_047: 'pisca', schoolwork_048: 'konobarice', schoolwork_049: 'kupca', schoolwork_050: 'sekretarice', schoolwork_051: 'teksta', schoolwork_052: 'strane', schoolwork_053: 'bojice', schoolwork_054: 'kalkulatora', schoolwork_055: 'biologije',

  wellbeing_001: 'bola', wellbeing_002: 'prehlade', wellbeing_003: 'gripa', wellbeing_004: 'kašlja', wellbeing_005: 'groznice',
  wellbeing_006: 'alergije', wellbeing_007: 'tablete', wellbeing_008: 'sirupa', wellbeing_009: 'flastera', wellbeing_010: 'zavoja',
  wellbeing_011: 'pacijenta', wellbeing_012: 'ordinacije', wellbeing_013: 'termina', wellbeing_014: 'toplomera', wellbeing_015: 'povrede',
  wellbeing_016: 'rane', wellbeing_017: 'bolesti', wellbeing_018: 'stomaka', wellbeing_019: 'grla', wellbeing_020: 'leđa',
  wellbeing_021: 'ramena', wellbeing_022: 'lica', wellbeing_023: 'prsta', wellbeing_024: 'kolena', wellbeing_025: 'kože',
  wellbeing_026: 'vrata', wellbeing_027: 'osmeha', wellbeing_028: 'suze', wellbeing_029: 'straha', wellbeing_030: 'ljubavi',
  wellbeing_031: 'sreće', wellbeing_032: 'tuge', wellbeing_033: 'radosti', wellbeing_034: 'ljutnje', wellbeing_035: 'osećaja',
  wellbeing_036: 'brige', wellbeing_037: 'nade', wellbeing_038: 'mira', wellbeing_039: 'stresa', wellbeing_040: 'sna',
  wellbeing_041: 'umora', wellbeing_042: 'raspoloženja', wellbeing_043: 'vežbe', wellbeing_044: 'teretane', wellbeing_045: 'dijete',
  wellbeing_046: 'vitamina', wellbeing_047: 'težine', wellbeing_048: 'visine', wellbeing_049: 'masaže', wellbeing_050: 'glavobolje', wellbeing_051: 'mučnine', wellbeing_052: 'upale', wellbeing_053: 'tišine',

  // Mutfak ve kıyafet/alışveriş: lonca, doručka, ručka, maslaca (a düşmez), sirćeta, dugmeta; pavlake (ses değişimi yok).
  kitchen_001: 'lonca', kitchen_002: 'tiganja', kitchen_003: 'šerpe', kitchen_004: 'činije', kitchen_005: 'flaše',
  kitchen_006: 'tegle', kitchen_007: 'kutije', kitchen_008: 'salvete', kitchen_009: 'stolnjaka', kitchen_010: 'rerne',
  kitchen_011: 'sudopere', kitchen_012: 'česme', kitchen_013: 'ulja', kitchen_014: 'sirćeta', kitchen_015: 'bibera',
  kitchen_016: 'brašna', kitchen_017: 'maslaca', kitchen_018: 'jogurta', kitchen_019: 'pavlake', kitchen_020: 'kobasice',
  kitchen_021: 'testenine', kitchen_022: 'pice', kitchen_023: 'sendviča', kitchen_024: 'kolača', kitchen_025: 'keksa',
  kitchen_026: 'čokolade', kitchen_027: 'meda', kitchen_028: 'džema', kitchen_029: 'oraha', kitchen_030: 'čorbe',
  kitchen_031: 'gulaša', kitchen_032: 'kifle', kitchen_033: 'peciva', kitchen_034: 'bureka', kitchen_035: 'ajvara',
  kitchen_036: 'kajmaka', kitchen_037: 'pljeskavice', kitchen_038: 'doručka', kitchen_039: 'ručka', kitchen_040: 'večere',
  kitchen_041: 'užine', kitchen_042: 'ukusa', kitchen_043: 'piva', kitchen_044: 'rakije', kitchen_045: 'limunade',
  kitchen_046: 'sladoleda', kitchen_047: 'kašičice', kitchen_048: 'hrane', kitchen_049: 'pića', kitchen_050: 'jela', kitchen_051: 'porcije', kitchen_052: 'apetita', kitchen_053: 'zalogaja',

  clothing_001: 'košulje', clothing_002: 'suknje', clothing_003: 'džempera', clothing_004: 'kaputa', clothing_005: 'šala',
  clothing_006: 'rukavice', clothing_007: 'čarape', clothing_008: 'kravate', clothing_009: 'kaiša', clothing_010: 'odela',
  clothing_011: 'pidžame', clothing_012: 'mantila', clothing_013: 'prstena', clothing_014: 'ogrlice', clothing_015: 'minđuše',
  clothing_016: 'tašne', clothing_017: 'kofera', clothing_018: 'džepa', clothing_019: 'dugmeta', clothing_020: 'rukava',
  clothing_021: 'pamuka', clothing_022: 'vune', clothing_023: 'svile', clothing_024: 'bluze', clothing_025: 'šešira',
  clothing_026: 'prsluka', clothing_027: 'čizme', clothing_028: 'patike', clothing_029: 'kabine', clothing_030: 'izloga',
  clothing_031: 'garancije', clothing_032: 'kusura', clothing_033: 'kovanice', clothing_034: 'novčanice', clothing_035: 'bankomata',
  clothing_036: 'supermarketa', clothing_037: 'butika', clothing_038: 'rasprodaje', clothing_039: 'ponude', clothing_040: 'kupovine',
  clothing_041: 'prodavačice', clothing_042: 'korpe', clothing_043: 'paketa', clothing_044: 'broja', clothing_045: 'mode',
  clothing_046: 'kvaliteta', clothing_047: 'narudžbine', clothing_048: 'dostave', clothing_049: 'trgovine', clothing_050: 'stila', clothing_051: 'cenovnika', clothing_052: 'modela',

  // Teknoloji/ev ve yolculuk/doğa: ses değişimi yok (poruke, luke), kayan a (polaska, dolaska), pravca.
  technology_001: 'laptopa', technology_002: 'tableta', technology_003: 'ekrana', technology_004: 'tastature', technology_005: 'punjača',
  technology_006: 'baterije', technology_007: 'kabla', technology_008: 'interneta', technology_009: 'mreže', technology_010: 'šifre',
  technology_011: 'poruke', technology_012: 'imejla', technology_013: 'aplikacije', technology_014: 'programa', technology_015: 'fajla',
  technology_016: 'fotoaparata', technology_017: 'kamere', technology_018: 'zvučnika', technology_019: 'štampača', technology_020: 'poziva',
  technology_021: 'sajta', technology_022: 'struje', technology_023: 'utičnice', technology_024: 'sijalice', technology_025: 'mašine',
  technology_026: 'usisivača', technology_027: 'pegle', technology_028: 'fena', technology_029: 'četke', technology_030: 'umivaonika',
  technology_031: 'tuša', technology_032: 'fioke', technology_033: 'hodnika', technology_034: 'podruma', technology_035: 'tavana',
  technology_036: 'balkona', technology_037: 'garaže', technology_038: 'fotelje', technology_039: 'zvona', technology_040: 'grejanja',
  technology_041: 'klime', technology_042: 'sveće', technology_043: 'kante', technology_044: 'smeća', technology_045: 'metle',
  technology_046: 'kofe', technology_047: 'čekića', technology_048: 'eksera', technology_049: 'alata', technology_050: 'signala', technology_051: 'monitora', technology_052: 'mikrofona', technology_053: 'kanala',

  journeys_001: 'putovanja', journeys_002: 'prtljaga', journeys_003: 'leta', journeys_004: 'kapije', journeys_005: 'vize',
  journeys_006: 'carine', journeys_007: 'smeštaja', journeys_008: 'recepcije', journeys_009: 'hostela', journeys_010: 'kampa',
  journeys_011: 'šatora', journeys_012: 'razglednice', journeys_013: 'suvenira', journeys_014: 'menjačnice', journeys_015: 'perona',
  journeys_016: 'kašnjenja', journeys_017: 'polaska', journeys_018: 'dolaska', journeys_019: 'autoputa', journeys_020: 'pumpe',
  journeys_021: 'benzina', journeys_022: 'gume', journeys_023: 'kamiona', journeys_024: 'motora', journeys_025: 'vozila',
  journeys_026: 'luke', journeys_027: 'tunela', journeys_028: 'pravca', journeys_029: 'severa', journeys_030: 'juga',
  journeys_031: 'istoka', journeys_032: 'zapada', journeys_033: 'kraja', journeys_034: 'pećine', journeys_035: 'vodopada',
  journeys_036: 'doline', journeys_037: 'potoka', journeys_038: 'talasa', journeys_039: 'pustinje', journeys_040: 'okeana',
  journeys_041: 'vrha', journeys_042: 'staze', journeys_043: 'sveta', journeys_044: 'prirode', journeys_045: 'pejzaža',
  journeys_046: 'grane', journeys_047: 'lišća', journeys_048: 'senke', journeys_049: 'pogleda', journeys_050: 'razdaljine', journeys_051: 'terminala', journeys_052: 'stjuardese',
  furniture_001: 'dnevne sobe', furniture_002: 'spavaće sobe', furniture_003: 'trpezarije', furniture_004: 'predsoblja',
  furniture_005: 'nameštaja', furniture_006: 'dvoseda', furniture_007: 'troseda', furniture_008: 'stočića',
  furniture_009: 'komode', furniture_010: 'regala', furniture_011: 'ormarića', furniture_012: 'klupe',
  furniture_013: 'vitrine', furniture_014: 'čiviluka', furniture_015: 'lustera', furniture_016: 'parketa',
  furniture_017: 'poda', furniture_018: 'plafona', furniture_019: 'stepenica', furniture_020: 'pregrade',
  furniture_021: 'kamina', furniture_022: 'radijatora', furniture_023: 'prekidača', furniture_024: 'brave',
  furniture_025: 'kvake', furniture_026: 'rama', furniture_027: 'vaze', furniture_028: 'saksije',
  furniture_029: 'biljke', furniture_030: 'otirača', furniture_031: 'roletne', furniture_032: 'jorgana',
  furniture_033: 'posteljine', furniture_034: 'čaršava', furniture_035: 'jastučnice', furniture_036: 'dušeka',
  furniture_037: 'prekrivača', furniture_038: 'igračke', furniture_039: 'lutke', furniture_040: 'lopte',
  furniture_041: 'kolevke', furniture_042: 'ugla', furniture_043: 'sprata', furniture_044: 'prizemlja',
  furniture_045: 'stanara', furniture_046: 'stanodavca', furniture_047: 'kirije', furniture_048: 'selidbe',
  furniture_049: 'komšiluka', furniture_050: 'svetla', household_001: 'veša', household_002: 'veš-mašine', furniture_051: 'potkrovlja', furniture_052: 'garderobera', furniture_053: 'utikača', furniture_054: 'pločice', furniture_055: 'ukrasa', furniture_056: 'navlake', furniture_057: 'uzglavlja', furniture_058: 'slagalice', furniture_059: 'autića', furniture_060: 'klackalice', furniture_061: 'tobogana', furniture_062: 'depozita', furniture_063: 'oglasa', furniture_064: 'cimera',
  household_003: 'sušilice', household_004: 'zamrzivača', household_005: 'ringle', household_006: 'plina',
  household_007: 'bojlera', household_008: 'drva', household_009: 'krpe', household_010: 'sunđera',
  household_011: 'deterdženta', household_012: 'praška', household_013: 'prašine', household_014: 'mrlje',
  household_015: 'đubreta', household_016: 'lavora', household_017: 'igle', household_018: 'konca',
  household_019: 'makaza', household_020: 'šrafcigera', household_021: 'merdevina', household_022: 'odvoda',
  household_023: 'dimnjaka', household_024: 'uglja', household_025: 'sekire', household_026: 'šibice',
  household_027: 'upaljača', household_028: 'čajnika', household_029: 'tostera', household_030: 'miksera',
  household_031: 'aspiratora', household_032: 'poklopca', household_033: 'daske', household_034: 'oklagije',
  household_035: 'posuđa', household_036: 'pranja', household_037: 'peglanja', household_038: 'spremanja',
  household_039: 'kuvanja', household_040: 'reda', household_041: 'nereda', household_042: 'kvara',
  household_043: 'majstora', household_044: 'popravke', household_045: 'domaćice', household_046: 'domaćina',
  household_047: 'gosta', household_048: 'obaveze', household_049: 'četkice', household_050: 'sredstva', household_051: 'omekšivača', household_052: 'blendera', household_053: 'goriva', household_054: 'pajalice', household_055: 'šrafa', household_056: 'lepka', household_057: 'kutlače', household_058: 'pribora',
  life_001: 'praznika', life_002: 'uspeha', life_003: 'primera', life_004: 'roda',
  life_005: 'nastavka', life_006: 'detinjstva', life_007: 'mladosti', life_008: 'starosti',
  life_009: 'odluke', life_010: 'planete', life_011: 'života', life_012: 'rođenja',
  life_013: 'venčanja', life_014: 'svadbe', life_015: 'slavlja', life_016: 'slave',
  life_017: 'božića', life_018: 'uskrsa', life_019: 'nove godine', life_020: 'tradicije',
  life_021: 'običaja', life_022: 'kulture', life_023: 'budućnosti', life_024: 'prošlosti',
  life_025: 'generacije', life_026: 'mladića', life_027: 'devojke', life_028: 'momka',
  life_029: 'rođaka', life_030: 'tetke', life_031: 'ujaka', life_032: 'strica',
  life_033: 'unuka', life_034: 'unuke', life_035: 'supruge', life_036: 'supruga',
  life_037: 'braka', life_038: 'veze', life_039: 'cilja', life_040: 'plana',
  life_041: 'šanse', life_042: 'prilike', life_043: 'problema', life_044: 'rešenja',
  life_045: 'greške', life_046: 'izbora', life_047: 'razloga', life_048: 'promene',
  life_049: 'početka', life_050: 'sećanja', life_051: 'kola', life_052: 'nošnje', life_053: 'zdravice', life_054: 'odrastanja', life_055: 'verenika', life_056: 'snaje', life_057: 'zeta', life_058: 'namere',
  // 25 Kasım: errands (resmî işler), 44. ünite. Elle yazıldı, kuraldan türetilmedi.
  errands_001: 'opštine', errands_002: 'šaltera', errands_003: 'formulara', errands_004: 'potpisa',
  errands_005: 'lične karte', errands_006: 'uplatnice', errands_007: 'pisma', errands_008: 'koverte',
  errands_009: 'blagajne', errands_010: 'dokumenta', errands_011: 'zahteva', errands_012: 'pečata',
  errands_013: 'službenika', errands_014: 'službenice', errands_015: 'kredita', errands_016: 'takse',
  errands_017: 'roka', errands_018: 'ambasade', errands_019: 'dozvole', errands_020: 'osiguranja',
  errands_021: 'pošiljke', errands_022: 'kurira', errands_023: 'potvrde', errands_024: 'iznosa',
  errands_025: 'policije', errands_026: 'provizije', errands_027: 'kopije', errands_028: 'stranke',
  errands_029: 'čekaonice', errands_030: 'kazne', errands_031: 'poreza', errands_032: 'overe',
  errands_033: 'zakona', errands_052: 'državljanstva', errands_054: 'prijave', errands_056: 'pakovanja', errands_057: 'kamate', errands_058: 'suda', errands_059: 'pravila', errands_060: 'konzulata', errands_063: 'priloga', errands_064: 'originala',
  // 26 Kasım: feelings (duygular), 45. ünite. Elle yazıldı, kuraldan türetilmedi.
  feelings_001: 'besa', feelings_002: 'osećanja', feelings_003: 'dosade', feelings_004: 'želje',
  feelings_005: 'smeha', feelings_006: 'plača', feelings_007: 'poljupca', feelings_008: 'zagrljaja',
  feelings_009: 'mržnje', feelings_010: 'zavisti', feelings_011: 'ponosa', feelings_012: 'sramote',
  feelings_013: 'stida', feelings_014: 'hrabrosti', feelings_015: 'strpljenja', feelings_016: 'šale',
  feelings_017: 'vica', feelings_018: 'zabave', feelings_019: 'uzbuđenja', feelings_020: 'iznenađenja', feelings_058: 'kajanja', feelings_059: 'panike', feelings_060: 'humora', feelings_062: 'poverenja', feelings_063: 'samopouzdanja',
  // 26 Kasım: directions (yol tarifi), 46. ünite. Elle yazıldı, kuraldan türetilmedi.
  directions_001: 'presedanja', directions_002: 'trolejbusa', directions_003: 'linije', directions_004: 'putnika',
  directions_005: 'pešaka', directions_006: 'kontrolora', directions_007: 'znaka', directions_008: 'putokaza',
  directions_009: 'kilometra', directions_010: 'metra', directions_011: 'skretanja', directions_012: 'naselja',
  directions_013: 'predgrađa', directions_014: 'stajališta', directions_015: 'pruge', directions_016: 'prolaza',
  directions_017: 'vožnje', directions_018: 'odredišta', directions_019: 'bulevara', directions_020: 'spomenika',
  directions_021: 'prevoza',
  // 26 Kasım: routine (gün düzeni), 47. ünite. Elle yazıldı, kuraldan türetilmedi.
  routine_001: 'jutra', routine_002: 'budilnika', routine_003: 'rasporeda', routine_004: 'navike',
  routine_005: 'obroka', routine_006: 'kalendara', routine_007: 'podsetnika', routine_008: 'češlja',
  routine_009: 'brijača', routine_010: 'šampona', routine_011: 'kreme', routine_012: 'parfema',
  routine_013: 'dezodoransa', routine_014: 'frizure',
  // 27 Kasım: work (iş ve ofis), 48. ünite. Elle yazıldı, kuraldan türetilmedi.
  work_001: 'kolege', work_002: 'poslodavca', work_003: 'kandidata', work_004: 'menadžera', work_005: 'vlasnika',
  work_006: 'tima', work_007: 'intervjua', work_008: 'izveštaja', work_009: 'konkursa', work_010: 'rezultata',
  work_011: 'uslova', work_012: 'biografije', work_013: 'karijere', work_014: 'povišice', work_015: 'prakse',
  work_016: 'obuke', work_017: 'prezentacije', work_018: 'fascikle', work_019: 'beleške', work_020: 'unapređenja',
  work_021: 'bolovanja', work_022: 'odeljenja',
  // 28 Kasım: education (okul ve üniversite), 49. ünite. Elle yazıldı, kuraldan türetilmedi. Kayan a: semestra, amfiteatra, izostanka.
  education_001: 'predavanja', education_002: 'semestra', education_003: 'indeksa', education_004: 'stipendije', education_005: 'školarine',
  education_006: 'menze', education_007: 'amfiteatra', education_008: 'smera', education_009: 'eseja', education_010: 'udžbenika',
  education_011: 'lektire', education_012: 'krede', education_013: 'proseka', education_014: 'znanja', education_015: 'obrazovanja',
  education_016: 'čitaonice', education_017: 'književnosti', education_018: 'pernice', education_019: 'takmičenja', education_020: 'nagrade',
  education_021: 'gimnazije', education_022: 'mature', education_023: 'brucoša', education_024: 'izostanka', education_025: 'kolokvijuma',
  education_026: 'eksperimenta', education_027: 'ekskurzije', education_028: 'gradiva',
  // 28 Kasım: media, 50. ünite. Elle yazıldı. Kayan a: članka, snimka, dokumentarca; -lac → -oca; radio → radija; novine → novina.
  media_001: 'vesti', media_002: 'emisije', media_003: 'pretplate', media_004: 'novina', media_005: 'časopisa',
  media_006: 'članka', media_007: 'reklame', media_008: 'serije', media_009: 'voditelja', media_010: 'gledaoca',
  media_011: 'slušaoca', media_012: 'čitaoca', media_013: 'radija', media_014: 'kritike', media_015: 'naslova',
  media_016: 'izdanja', media_017: 'štampe', media_018: 'objave', media_019: 'komentara', media_020: 'snimka',
  media_021: 'antene', media_022: 'izvora', media_023: 'istine', media_024: 'glasine', media_025: 'ankete',
  media_026: 'dokumentarca', media_027: 'urednika', media_028: 'skandala', media_029: 'kviza', media_030: 'tajne',
  // 28 Kasım: relationships, 51. ünite. Elle yazıldı. Kayan a: svekra, samca, udovca, izlaska; vernost → vernosti.
  relationships_001: 'razvoda', relationships_002: 'poznanika', relationships_003: 'svađe', relationships_004: 'prijateljstva', relationships_005: 'poštovanja',
  relationships_006: 'podrške', relationships_007: 'uvrede', relationships_008: 'izvinjenja', relationships_009: 'dogovora', relationships_010: 'sukoba',
  relationships_011: 'nesporazuma', relationships_012: 'svedoka', relationships_013: 'kuma', relationships_014: 'mladoženje', relationships_015: 'svekrve',
  relationships_016: 'svekra', relationships_017: 'vernosti', relationships_018: 'izdaje', relationships_019: 'druženja', relationships_020: 'posete',
  relationships_021: 'samca', relationships_022: 'udovice', relationships_023: 'udovca', relationships_024: 'simpatije', relationships_025: 'izlaska',
  relationships_026: 'partnera', relationships_027: 'veridbe', relationships_028: 'godišnjice',
  // 28 Kasım: sport, 52. ünite. Elle yazıldı. poluvreme → poluvremena (-men- genişlemesi, vreme gibi).
  sport_001: 'treninga', sport_002: 'pobede', sport_003: 'poraza', sport_004: 'gola', sport_005: 'igrača',
  sport_006: 'trenera', sport_007: 'navijača', sport_008: 'sudije', sport_009: 'terena', sport_010: 'plivanja',
  sport_011: 'trčanja', sport_012: 'odbojke', sport_013: 'rukometa', sport_014: 'skijanja', sport_015: 'šampiona',
  sport_016: 'medalje', sport_017: 'kondicije', sport_018: 'mišića', sport_019: 'maratona', sport_020: 'prvenstva',
  sport_021: 'sezone', sport_022: 'sportiste', sport_023: 'rekorda', sport_024: 'poluvremena', sport_025: 'kapitena',
  sport_026: 'dresa', sport_027: 'reketa', sport_028: 'snage',
  // 28 Kasım: environment, 53. ünite. Elle yazıldı. seme → semena (-men- genişlemesi, vreme gibi).
  environment_001: 'zagađenja', environment_002: 'smoga', environment_003: 'dima', environment_004: 'buke', environment_005: 'atmosfere',
  environment_006: 'ekologije', environment_007: 'otpada', environment_008: 'reciklaže', environment_009: 'plastike', environment_010: 'ambalaže',
  environment_011: 'kartona', environment_012: 'energije', environment_013: 'nafte', environment_014: 'elektrane', environment_015: 'toplote',
  environment_016: 'suše', environment_017: 'poplave', environment_018: 'zemljotresa', environment_019: 'požara', environment_020: 'vulkana',
  environment_021: 'mraza', environment_022: 'munje', environment_023: 'zaštite', environment_024: 'vrste', environment_025: 'semena',
  environment_026: 'insekta', environment_027: 'mrava', environment_028: 'zmije',
  // 29 Kasım: celebrations, 54. ünite. Elle yazıldı. Kayan a: orkestra; anđeo → anđela.
  celebrations_001: 'čestitke', celebrations_002: 'pozivnice', celebrations_003: 'vatrometa', celebrations_004: 'dočeka', celebrations_005: 'karnevala',
  celebrations_006: 'vašara', celebrations_007: 'kostima', celebrations_008: 'gozbe', celebrations_009: 'trpeze', celebrations_010: 'pečenja',
  celebrations_011: 'sarme', celebrations_012: 'česnice', celebrations_013: 'badnjaka', celebrations_014: 'žita', celebrations_015: 'imendana',
  celebrations_016: 'bajrama', celebrations_017: 'ramazana', celebrations_018: 'posta', celebrations_019: 'džamije', celebrations_020: 'molitve',
  celebrations_021: 'ikone', celebrations_022: 'sveštenika', celebrations_023: 'anđela', celebrations_024: 'neveste', celebrations_025: 'muzičara',
  celebrations_026: 'orkestra', celebrations_027: 'trube', celebrations_028: 'harmonike',
  // 29 Kasım: abstract (soyut kavramlar), 57. ünite. Elle yazıldı, kuraldan türetilmedi. Kayan a: utiska, pojma, napretka (d → t); -ost: sličnosti.
  abstract_001: 'ideje', abstract_002: 'mišljenja', abstract_003: 'stava', abstract_004: 'utiska', abstract_005: 'činjenice',
  abstract_006: 'dokaza', abstract_007: 'teme', abstract_008: 'pojma', abstract_009: 'teorije', abstract_010: 'razlike',
  abstract_011: 'sličnosti', abstract_012: 'mogućnosti', abstract_013: 'situacije', abstract_014: 'sudbine', abstract_015: 'sumnje',
  abstract_016: 'pažnje', abstract_017: 'neuspeha', abstract_018: 'napretka', abstract_019: 'vrednosti', abstract_020: 'odgovornosti',
  abstract_021: 'slobode', abstract_022: 'pravde', abstract_023: 'uloge', abstract_024: 'značaja', abstract_025: 'načina',
  abstract_026: 'uticaja', abstract_027: 'sistema', abstract_028: 'prednosti', abstract_029: 'rizika', abstract_030: 'opasnosti',
  // 29 Kasım: cooking, 59. ünite. Elle yazıldı. Kayan a: sastojka, bosiljka, kvasca (prstohvat soli, malo peršuna).
  cooking_001: 'sastojka', cooking_002: 'varjače', cooking_003: 'cediljke', cooking_004: 'testa', cooking_005: 'sosa',
  cooking_006: 'začina', cooking_007: 'peršuna', cooking_008: 'kecelje', cooking_009: 'gibanice', cooking_010: 'kore',
  cooking_011: 'kriške', cooking_012: 'prstohvata', cooking_013: 'mirođije', cooking_014: 'bosiljka', cooking_015: 'cimeta',
  cooking_016: 'kvasca', cooking_017: 'šlaga', cooking_018: 'vanile', cooking_019: 'pite', cooking_020: 'kečapa',
  cooking_021: 'senfa', cooking_022: 'majoneza',
  // 29 Kasım: shopping2 (alışveriş 2), 60. ünite. Elle yazıldı, kuraldan türetilmedi. Kayan a: litra, troška (litar mleka, sto grama, dva komada).
  shopping2_001: 'reklamacije', shopping2_002: 'potrošača', shopping2_003: 'akcije', shopping2_004: 'proizvoda', shopping2_005: 'robe',
  shopping2_006: 'kupona', shopping2_007: 'etikete', shopping2_008: 'štanda', shopping2_009: 'pulta', shopping2_010: 'komada',
  shopping2_011: 'kilograma', shopping2_012: 'grama', shopping2_013: 'litra', shopping2_014: 'troška', shopping2_015: 'zamene',
  shopping2_016: 'kasira', shopping2_017: 'plaćanja', shopping2_018: 'rate', shopping2_019: 'prodaje', shopping2_020: 'drogerije',
  shopping2_021: 'zlatare', shopping2_022: 'optike', shopping2_023: 'ribarnice', shopping2_024: 'uputstva', shopping2_025: 'piljarnice',
  // 29 Kasım: internet, 61. ünite. Elle yazıldı, kuraldan türetilmedi. Kayan a: podatka; -lac → -oca: pratioca (nema signala, sto lajkova).
  internet_001: 'naloga', internet_002: 'profila', internet_003: 'korisnika', internet_004: 'linka', internet_005: 'pretraživača',
  internet_006: 'obaveštenja', internet_007: 'ažuriranja', internet_008: 'lajka', internet_009: 'pratioca', internet_010: 'kontakta',
  internet_011: 'imenika', internet_012: 'dopune', internet_013: 'virusa', internet_014: 'uređaja', internet_015: 'memorije',
  internet_016: 'igrice', internet_017: 'emotikona', internet_018: 'lokacije', internet_019: 'pristupa', internet_020: 'brzine',
  internet_021: 'podatka', internet_022: 'tastera', internet_023: 'grupe', internet_024: 'sadržaja',
  // 30 Kasım: culture, 62. ünite. Elle yazıldı, kuraldan türetilmedi. Kayan a: bubnja, talenta (nema talenta); umetnosti (-ost dişil).
  culture_001: 'izložbe', culture_002: 'predstave', culture_003: 'umetnika', culture_004: 'umetnosti', culture_005: 'slikara',
  culture_006: 'pevača', culture_007: 'galerije', culture_008: 'publike', culture_009: 'reditelja', culture_010: 'scene',
  culture_011: 'aplauza', culture_012: 'opere', culture_013: 'baleta', culture_014: 'hora', culture_015: 'pesnika',
  culture_016: 'romana', culture_017: 'priče', culture_018: 'skulpture', culture_019: 'portreta', culture_020: 'instrumenta',
  culture_021: 'klavira', culture_022: 'violine', culture_023: 'bubnja', culture_024: 'nastupa', culture_025: 'premijere',
  culture_026: 'talenta', culture_027: 'dela', culture_028: 'remek-dela', culture_029: 'autora', culture_030: 'lika',
  culture_031: 'probe', culture_032: 'poezije', culture_033: 'poglavlja', culture_034: 'stripa', culture_035: 'fotografa',
  culture_036: 'arhitekture', culture_037: 'zbirke',
  // 30 Kasım: health2, 63. ünite. Elle yazıldı, kuraldan türetilmedi. Kayan a: pritiska, ožiljka; krvi, kosti (ünsüzlü dişil); specijaliste (-a'lı eril).
  health2_001: 'simptoma', health2_002: 'pritiska', health2_003: 'vakcine', health2_004: 'uputa', health2_005: 'nalaza',
  health2_006: 'infekcije', health2_007: 'ožiljka', health2_008: 'modrice', health2_009: 'opekotine', health2_010: 'preloma',
  health2_011: 'injekcije', health2_012: 'antibiotika', health2_013: 'operacije', health2_014: 'zubobolje', health2_015: 'vrtoglavice',
  health2_016: 'proliva', health2_017: 'hirurga', health2_018: 'specijaliste', health2_019: 'dijagnoze', health2_020: 'terapije',
  health2_021: 'krvi', health2_022: 'pulsa', health2_023: 'jetre', health2_024: 'bubrega', health2_025: 'kosti',
  health2_026: 'zgloba', health2_027: 'kičme', health2_028: 'astme', health2_029: 'dijabetesa', health2_030: 'rendgena',
  health2_031: 'ultrazvuka', health2_032: 'doze', health2_033: 'nuspojave', health2_034: 'bolničara', health2_035: 'svraba',
  health2_036: 'osipa',
  // 30 Kasım: travel2, 64. ünite. Elle yazıldı, kuraldan türetilmedi. Kayan a: dvorca, boravka, turizma, vidikovca; znamenitosti (-ost dişil); turiste (-a'lı eril).
  travel2_001: 'turiste', travel2_002: 'vodiča', travel2_003: 'recepcionera', travel2_004: 'razgledanja', travel2_005: 'krstarenja',
  travel2_006: 'aranžmana', travel2_007: 'trajekta', travel2_008: 'znamenitosti', travel2_009: 'dvorca', travel2_010: 'tvrđave',
  travel2_011: 'manastira', travel2_012: 'planinarenja', travel2_013: 'letovanja', travel2_014: 'zimovanja', travel2_015: 'inostranstva',
  travel2_016: 'vagona', travel2_017: 'kanjona', travel2_018: 'vikendice', travel2_019: 'valute', travel2_020: 'navigacije',
  travel2_021: 'planinara', travel2_022: 'suncobrana', travel2_023: 'ležaljke', travel2_024: 'noćenja', travel2_025: 'kompasa',
  travel2_026: 'boravka', travel2_027: 'turizma', travel2_028: 'vidikovca',
  // 2 Aralık: body2, 65. ünite. Elle yazıldı, kuraldan türetilmedi. Kayan a: potiljka, lakta, nokta, pupka, mozga (k → g); palca (-ac); pluća, grudi çoğul-only, yalınla aynı.
  body2_001: 'tela', body2_002: 'obrve', body2_003: 'trepavice', body2_004: 'čela', body2_005: 'obraza',
  body2_006: 'brade', body2_007: 'usne', body2_008: 'vilice', body2_009: 'slepoočnice', body2_010: 'potiljka',
  body2_011: 'lobanje', body2_012: 'lakta', body2_013: 'dlana', body2_014: 'pesnice', body2_015: 'palca',
  body2_016: 'nokta', body2_017: 'struka', body2_018: 'kuka', body2_019: 'pupka', body2_020: 'pazuha',
  body2_021: 'butine', body2_022: 'pete', body2_023: 'stopala', body2_024: 'rebra', body2_025: 'mozga',
  body2_026: 'pluća', body2_027: 'grudi', body2_028: 'vene',
  // 3 Aralık: feelings2, 66. ünite. Elle yazıldı, kuraldan türetilmedi. iz inata, bez savesti, iz radoznalosti; optimiste (-a ile eril, -e).
  feelings2_001: 'uzdaha', feelings2_002: 'usamljenosti', feelings2_003: 'nostalgije', feelings2_004: 'zahvalnosti', feelings2_005: 'karaktera',
  feelings2_006: 'osobine', feelings2_007: 'krivice', feelings2_008: 'saosećanja', feelings2_009: 'kukavice', feelings2_010: 'lenjosti',
  feelings2_011: 'radoznalosti', feelings2_012: 'upornosti', feelings2_013: 'skromnosti', feelings2_014: 'ambicije', feelings2_015: 'savesti',
  feelings2_016: 'inata', feelings2_017: 'ljubaznosti', feelings2_018: 'ponašanja', feelings2_019: 'iskrenosti', feelings2_020: 'optimiste',
  feelings2_021: 'pesimiste',
  // 3 Aralık: chores, 67. ünite. Elle yazıldı, kuraldan türetilmedi. bez ljubimca, mnogo korova, kamenca (kayan a).
  chores_001: 'čišćenja', chores_002: 'prljavštine', chores_003: 'paučine', chores_004: 'štipaljke', chores_005: 'vešalice',
  chores_006: 'džogera', chores_007: 'đubrovnika', chores_008: 'izbeljivača', chores_009: 'kosilice', chores_010: 'lopate',
  chores_011: 'korova', chores_012: 'travnjaka', chores_013: 'ljubimca', chores_014: 'ostave', chores_015: 'domaćinstva',
  chores_016: 'kamenca', chores_017: 'mrvice', chores_018: 'vešeraja',
  // 3 Aralık: jobsearch, 68. ünite. Elle yazıldı, kuraldan türetilmedi. bez otkaza, stopa nezaposlenosti, godina staža.
  jobsearch_001: 'veštine', jobsearch_002: 'kvalifikacije', jobsearch_003: 'zanimanja', jobsearch_004: 'struke', jobsearch_005: 'pripravnika',
  jobsearch_006: 'zaposlenja', jobsearch_007: 'bonusa', jobsearch_008: 'otkaza', jobsearch_009: 'zapošljavanja', jobsearch_010: 'nezaposlenosti',
  jobsearch_011: 'sindikata', jobsearch_012: 'štrajka', jobsearch_013: 'prihoda', jobsearch_014: 'sektora', jobsearch_015: 'industrije',
  jobsearch_016: 'očekivanja', jobsearch_017: 'nadoknade', jobsearch_018: 'staža',
  // 3 Aralık: officialdom, 69. ünite. Elle yazıldı, kuraldan türetilmedi. iz katastra (kayan a), kod notara.
  officialdom_001: 'izvoda', officialdom_002: 'prebivališta', officialdom_003: 'ministarstva', officialdom_004: 'prevoda', officialdom_005: 'notara',
  officialdom_006: 'apostila', officialdom_007: 'izjave', officialdom_008: 'punomoćja', officialdom_009: 'birokratije', officialdom_010: 'žalbe',
  officialdom_011: 'katastra', officialdom_012: 'državljanina', officialdom_013: 'azila', officialdom_014: 'carinika', officialdom_015: 'deklaracije',
  officialdom_016: 'glasanja', officialdom_017: 'ovlašćenja',
  // 3 Aralık: city2, 70. ünite. Elle yazıldı, kuraldan türetilmedi. sa tornja (kayan a), ispred hidranta.
  city2_001: 'podvožnjaka', city2_002: 'nadvožnjaka', city2_003: 'pothodnika', city2_004: 'gradilišta', city2_005: 'ivičnjaka',
  city2_006: 'kanalizacije', city2_007: 'vodovoda', city2_008: 'bandere', city2_009: 'obilaznice', city2_010: 'kontejnera',
  city2_011: 'solitera', city2_012: 'hidranta', city2_013: 'rupe', city2_014: 'gradonačelnika', city2_015: 'kolovoza',
  city2_016: 'igrališta', city2_017: 'šetališta', city2_018: 'dizalice', city2_019: 'bagera', city2_020: 'bicikliste',
  city2_021: 'tornja', city2_022: 'ćorsokaka',
  // 3 Aralık: nature2, 71. ünite. Elle yazıldı, kuraldan türetilmedi. od šljunka (kayan a), sa rta, visoravni.
  nature2_001: 'visoravni', nature2_002: 'klisure', nature2_003: 'delte', nature2_004: 'grebena', nature2_005: 'padine',
  nature2_006: 'močvare', nature2_007: 'ušća', nature2_008: 'zaliva', nature2_009: 'poluostrva', nature2_010: 'rta',
  nature2_011: 'moreuza', nature2_012: 'šljunka', nature2_013: 'dine', nature2_014: 'oaze', nature2_015: 'ravnice',
  nature2_016: 'prašume', nature2_017: 'glečera', nature2_018: 'lavine', nature2_019: 'lave', nature2_020: 'kratera',
  nature2_021: 'plime', nature2_022: 'oseke', nature2_023: 'kontinenta', nature2_024: 'livade',
  // 3 Aralık: hobbies, 72. ünite. Elle yazıldı, kuraldan türetilmedi. bez mamca (kayan a), partija šaha.
  hobbies_001: 'šaha', hobbies_002: 'figure', hobbies_003: 'partije', hobbies_004: 'poteza', hobbies_005: 'protivnika',
  hobbies_006: 'turnira', hobbies_007: 'pobednika', hobbies_008: 'pletenja', hobbies_009: 'veza', hobbies_010: 'klupka',
  hobbies_011: 'keramike', hobbies_012: 'gline', hobbies_013: 'zanata', hobbies_014: 'pecanja', hobbies_015: 'udice',
  hobbies_016: 'mamca', hobbies_017: 'jahanja', hobbies_018: 'ronjenja', hobbies_019: 'jedrenja', hobbies_020: 'kolekcionara',
  hobbies_021: 'akvarijuma', hobbies_022: 'goluba', hobbies_023: 'bilijara', hobbies_024: 'kockice', hobbies_025: 'kluba',
  hobbies_026: 'člana', hobbies_027: 'benda',
  // 3 Aralık: family2, 73. ünite. Elle yazıldı, kuraldan türetilmedi. bez blizanca / starca (kayan a), posle smrti, pradede.
  family2_001: 'rodbine', family2_002: 'strine', family2_003: 'ujne', family2_004: 'nećaka', family2_005: 'sestrične',
  family2_006: 'prababe', family2_007: 'pradede', family2_008: 'tasta', family2_009: 'tašte', family2_010: 'šuraka',
  family2_011: 'svastike', family2_012: 'devera', family2_013: 'zaove', family2_014: 'polubrata', family2_015: 'polusestre',
  family2_016: 'očuha', family2_017: 'kume', family2_018: 'krštenja', family2_019: 'trudnoće', family2_020: 'dečaka',
  family2_021: 'devojčice', family2_022: 'blizanca', family2_023: 'starca', family2_024: 'starice', family2_025: 'smrti',
  family2_026: 'sahrane', family2_027: 'groblja',
  // 3 Aralık: home2, 74. ünite. Elle yazıldı, kuraldan türetilmedi. bez valjka (kayan a), od cigle, bez maltera, mnogo vlage.
  home2_001: 'bušilice', home2_002: 'testere', home2_003: 'valjka', home2_004: 'libele', home2_005: 'burgije',
  home2_006: 'osigurača', home2_007: 'slavine', home2_008: 'žice', home2_009: 'električara', home2_010: 'vodoinstalatera',
  home2_011: 'kreča', home2_012: 'gipsa', home2_013: 'silikona', home2_014: 'pukotine', home2_015: 'vlage',
  home2_016: 'molera', home2_017: 'stolara', home2_018: 'keramičara', home2_019: 'cigle', home2_020: 'maltera',
  home2_021: 'izolacije', home2_022: 'farbe', home2_023: 'ventila', home2_024: 'tipla', home2_025: 'oluka',
  // 3 Aralık: food3, 75. ünite. Elle yazıldı, kuraldan türetilmedi. od prebranca, sa podvarka (kayan a), od šljiva → šljivovice.
  food3_001: 'proje', food3_002: 'prebranca', food3_003: 'podvarka', food3_004: 'urnebesa', food3_005: 'turšije',
  food3_006: 'slanine', food3_007: 'kulena', food3_008: 'pršute', food3_009: 'teletine', food3_010: 'kačamaka',
  food3_011: 'lepinje', food3_012: 'krofne', food3_013: 'tulumbe', food3_014: 'baklave', food3_015: 'vanilice',
  food3_016: 'pekmeza', food3_017: 'kompota', food3_018: 'šljivovice', food3_019: 'ražnjića', food3_020: 'krempite',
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

function genitiveOf(id: string): string {
  const { word, noun } = byId(id);
  return toGenitive(word.serbian, noun).toLowerCase();
}

describe('genitiv', () => {
  it('tablo isimlerin tamamını kapsar', () => {
    expect(Object.keys(TRUTH).sort()).toEqual(NOUNS.map((item) => item.word.id).sort());
  });

  it('kural + veri bağımsız tabloyu birebir üretir', () => {
    const wrong = NOUNS.filter(({ word }) => genitiveOf(word.id) !== TRUTH[word.id]).map(
      ({ word }) => `${word.serbian}: ${genitiveOf(word.id)} ≠ ${TRUTH[word.id]}`,
    );
    expect(wrong).toEqual([]);
  });

  it('çoğunluk kuraldan gelir, veride yazılı her biçim gerçekten kuraldan farklıdır', () => {
    const overridden = NOUNS.filter(({ noun }) => noun.genitive !== undefined);
    expect(overridden.length).toBeLessThan(NOUNS.length / 8);
    for (const { word, noun } of overridden) {
      const ruleOnly = toGenitive(word.serbian, { gender: noun.gender, pluralOnly: noun.pluralOnly }).toLowerCase();
      expect(`${word.serbian}: ${ruleOnly}`).not.toBe(`${word.serbian}: ${noun.genitive}`);
    }
  });

  it('-a ile biten isimde ses değişimi olmaz: banka → banke (lokativde banci)', () => {
    expect(genitiveOf('places_007')).toBe('banke');
    expect(genitiveOf('objects_003')).toBe('knjige');
    expect(genitiveOf('body_003')).toBe('noge');
    expect(toLocative('Banka', byId('places_007').noun).toLowerCase()).toBe('banci');
  });

  it('-a ile biten eril isim dişil gibi -e alır (deda → dede)', () => {
    expect(genitiveOf('family_013')).toBe('dede');
  });

  it('-ac ile biten eril isimde kayan a düşer, -ak ile bitenlerde düşmesi veriden gelir', () => {
    expect(genitiveOf('objects_013')).toBe('novca');
    expect(genitiveOf('produce_015')).toBe('krastavca');
    expect(genitiveOf('calendar_005')).toBe('petka');
    expect(genitiveOf('calendar_016')).toBe('oblaka');
  });

  it('çoğul-only isim: nötr aynı kalır, dişil -a alır', () => {
    expect(genitiveOf('objects_008')).toBe('vrata');
    expect(genitiveOf('body_006')).toBe('usta');
    expect(genitiveOf('objects_030')).toBe('naočara');
    expect(genitiveOf('body_012')).toBe('pantalona');
  });

  describe('dikkat dağıtıcılar', () => {
    it('doğru cevabı içermez ve tekrar etmez', () => {
      for (const { word } of NOUNS) {
        const correct = TRUTH[word.id];
        const distractors = genitiveDistractors(word.serbian, correct);
        expect(distractors).not.toContain(correct);
        expect(new Set(distractors).size).toBe(distractors.length);
      }
    });

    it('lokativle karıştırma (*školi) ve ses değişimini taşıma (*bance) şıklarda bulunur', () => {
      expect(genitiveDistractors('Škola', 'škole')).toContain('školi');
      expect(genitiveDistractors('Banka', 'banke')).toContain('bance');
      expect(genitiveDistractors('Grad', 'grada')).toEqual(expect.arrayContaining(['gradu', 'grad']));
    });
  });

  it('açıklama doğru biçimi söyler, İngilizce arayüzde İngilizcedir', () => {
    const { noun } = byId('places_003');
    expect(explainGenitive(getMessages('tr'), 'Škola', noun)).toContain('škole');
    const en = explainGenitive(getMessages('en'), 'Škola', noun);
    expect(en).toContain('škole');
    expect(en).toMatch(/becomes -e/);
    expect(explainGenitive(getMessages('tr'), 'Sto', byId('objects_006').noun)).toMatch(/Düzensiz/);
  });

  describe('edat: u → iz, na → sa', () => {
    it('lokativde "na" alan yerden "sa" ile gelinir', () => {
      for (const id of NA_PLACE_IDS) expect(originPreposition(id)).toBe('sa');
    });

    it('öteki yerler "iz" alır (iz škole, iz banke)', () => {
      expect(originPreposition('places_003')).toBe('iz');
      expect(originPreposition('places_007')).toBe('iz');
      expect(originPreposition('places_004')).toBe('sa');
    });
  });

  it('sözlük genitif biçimiyle ismi bulur ("škole" → Škola)', () => {
    const skola = byId('places_003').word;
    expect(findInflectedMatch(skola, 'škole')?.kind).toBe('genitive');
  });

  describe('soru üretimi', () => {
    const t = getMessages('tr');
    const questions = () =>
      generateGrammarQuiz('Genitive', { language: 'tr' })
        .flatMap((group) => group.questions)
        .filter((question) => question.type === 'genitive');

    it('doğru cevap tablodaki biçimdir ve şıklarda bir kez geçer', () => {
      for (let run = 0; run < 20; run++) {
        for (const question of questions()) {
          expect(question.correctAnswer).toBe(TRUTH[question.word.id]);
          expect(question.options.filter((option) => option === question.correctAnswer)).toHaveLength(1);
          expect(question.explanation).toBeTruthy();
        }
      }
      expect(t.exercise.genitive).toBeTruthy();
    });

    it('kalıp ismin türüne uyar: yokluk, köken, kişi, gün', () => {
      const word = (id: string) => byId(id).word;
      expect(genitiveFrames(word('food_001'), 'thing')).toEqual(expect.arrayContaining(['Nema ___.', 'Nema više ___.']));
      expect(genitiveFrames(word('food_001'), 'thing').some((frame) => frame.startsWith('Šolja') || frame.startsWith('Čaša'))).toBe(false);
      expect(genitiveFrames(word('food_003'), 'thing')).toContain('Šolja ___.');
      expect(genitiveFrames(word('places_003'), 'place')).toEqual(expect.arrayContaining(['Dolazim iz ___.', 'Vraćam se iz ___.']));
      expect(genitiveFrames(word('places_004'), 'place')).toEqual(expect.arrayContaining(['Dolazim sa ___.', 'Vraćam se sa ___.']));
      expect(genitiveFrames(word('places_004'), 'place').some((frame) => frame.includes(' iz '))).toBe(false);
      expect(genitiveKind(word('health_001'))).toBe('person');
      expect(genitiveKind(word('calendar_005'))).toBe('day');
      expect(Object.keys(DRINK_MEASURES).every((id) => genitiveKind(word(id)) === 'thing')).toBe(true);
    });

    it('vücut, hava ve zaman isimleri sorulmaz', () => {
      for (const { word } of NOUNS) {
        const kind = genitiveKind(word);
        if (word.category === 'body' && !word.tags.includes('clothes')) expect(kind).toBeNull();
        if (word.category === 'weather' || word.category === 'numbers') expect(kind).toBeNull();
        if (word.category === 'calendar' && !WEEKDAY_IDS.has(word.id)) expect(kind).toBeNull();
      }
    });

    it('konu testi dört kalıbın her birinden en az GENITIVE_QUIZ_MIN_PER_KIND soru içerir', () => {
      for (let run = 0; run < 20; run++) {
        const all = generateGrammarQuiz('Genitive', { language: 'tr' }).flatMap((group) => group.questions);
        expect(all).toHaveLength(12);
        for (const kind of ['thing', 'place', 'person', 'day'] as const) {
          expect(all.filter((question) => genitiveKind(question.word) === kind).length).toBeGreaterThanOrEqual(GENITIVE_QUIZ_MIN_PER_KIND);
        }
      }
    });

    it('karışık quizde "Nema ___" sorulmaz; yer quizinde genitiv sorusu çıkar', () => {
      const food = INITIAL_VOCABULARY.filter((word) => word.category === 'food');
      const places = INITIAL_VOCABULARY.filter((word) => word.category === 'places');
      let placeGenitives = 0;
      for (let run = 0; run < 40; run++) {
        const foodQuiz = generateQuizGroups(food, buildQuizOptions(food, 'latin', { language: 'tr' }));
        expect(foodQuiz.flatMap((group) => group.questions).some((question) => question.type === 'genitive')).toBe(false);
        const placeQuiz = generateQuizGroups(places, buildQuizOptions(places, 'latin', { language: 'tr' }));
        placeGenitives += placeQuiz.flatMap((group) => group.questions).filter((question) => question.type === 'genitive').length;
      }
      expect(placeGenitives).toBeGreaterThan(0);
    });
  });
});
