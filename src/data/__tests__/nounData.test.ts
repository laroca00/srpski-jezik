import { GENDER_EXCEPTION_IDS, getNounGender } from '@data/nounData';
import { predictGenderFromEnding } from '@utils/gender';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { Gender } from '@/types/grammar';

/**
 * Bağımsız doğruluk tablosu: 640 A1 isminin GERÇEK cinsiyeti.
 *
 * Bu tablo kuraldan türetilmedi, dil bilgisinden yazıldı — testin değeri tam
 * olarak burada: kural + istisna listesi bu tabloyu birebir üretebiliyor mu?
 * Kural değişir ya da bir istisna düşerse test kırılır.
 */
const TRUTH: Record<string, Gender> = {
  food_001: 'm', food_002: 'f', food_003: 'f', food_004: 'm', food_005: 'n',
  food_006: 'm', food_007: 'n', food_008: 'n', food_009: 'f', food_010: 'f',
  food_011: 'm', food_012: 'm', food_013: 'm', food_014: 'm', food_015: 'm',
  food_016: 'n', food_017: 'n', food_018: 'n', food_019: 'f', food_020: 'f',
  food_021: 'f', food_022: 'm', food_023: 'f', food_024: 'f', food_025: 'n',
  food_026: 'f', food_027: 'f', food_028: 'f',

  objects_001: 'f', objects_002: 'm', objects_003: 'f', objects_004: 'm', objects_005: 'm',
  objects_006: 'm', objects_007: 'f', objects_008: 'n', objects_009: 'm', objects_010: 'm',
  objects_011: 'm', objects_012: 'f', objects_013: 'm', objects_014: 'm', objects_015: 'f',
  objects_016: 'f', objects_017: 'm', objects_018: 'm', objects_019: 'm', objects_020: 'm',
  objects_021: 'f', objects_022: 'm', objects_023: 'f', objects_024: 'f', objects_025: 'm',
  objects_026: 'n', objects_027: 'f', objects_028: 'm', objects_029: 'm', objects_030: 'f',

  numbers_001: 'f', numbers_014: 'f', numbers_015: 'm', numbers_016: 'm', numbers_017: 'm',
  numbers_018: 'f', numbers_019: 'm', numbers_020: 'f', numbers_027: 'n', numbers_028: 'f',
  numbers_029: 'n', numbers_030: 'm',

  family_001: 'f', family_002: 'f', family_003: 'm', family_004: 'm', family_005: 'm',
  family_006: 'f', family_007: 'm', family_008: 'f', family_009: 'm', family_010: 'f',
  family_011: 'n', family_012: 'f', family_013: 'm', family_014: 'm', family_015: 'f', family_016: 'f',

  body_001: 'f', body_002: 'f', body_003: 'f', body_004: 'n', body_005: 'n',
  body_006: 'n', body_007: 'm', body_008: 'f', body_009: 'n', body_010: 'f',
  body_011: 'f', body_012: 'f', body_013: 'f', body_014: 'f', body_015: 'f', body_016: 'f', body_017: 'm',

  calendar_001: 'm', calendar_002: 'm', calendar_003: 'f', calendar_004: 'm', calendar_005: 'm',
  calendar_006: 'f', calendar_007: 'f', calendar_008: 'n', calendar_009: 'n', calendar_010: 'f',
  calendar_011: 'f', calendar_012: 'n', calendar_013: 'f', calendar_014: 'm', calendar_015: 'm', calendar_016: 'm', calendar_017: 'm',

  places_001: 'm', places_002: 'n', places_003: 'f', places_004: 'm', places_005: 'f',
  places_006: 'm', places_007: 'f', places_008: 'f', places_009: 'm', places_010: 'm',
  places_011: 'm', places_012: 'm', places_013: 'n', places_014: 'f', places_015: 'm', places_016: 'm',

  adjectives_019: 'f',

  // Durum kategorileri: yalnızca gerçek isimler (kalıp, sıfat ve yön zarfı yok).
  restaurant_001: 'm', restaurant_002: 'm', restaurant_003: 'f', restaurant_004: 'm', restaurant_005: 'f',
  restaurant_006: 'f', restaurant_007: 'n', restaurant_008: 'n', restaurant_009: 'm', restaurant_010: 'f',
  restaurant_011: 'm',

  health_001: 'm', health_002: 'f', health_003: 'f', health_004: 'm', health_007: 'f',
  health_008: 'm', health_010: 'm', health_011: 'm', health_012: 'n',

  shopping_001: 'f', shopping_002: 'f', shopping_003: 'f', shopping_007: 'f', shopping_008: 'f',
  shopping_009: 'f', shopping_010: 'f', shopping_011: 'f', shopping_012: 'm',
  shopping_013: 'm', shopping_014: 'm',

  travel_001: 'm', travel_002: 'm', travel_003: 'f', travel_004: 'm', travel_005: 'f',
  travel_009: 'f', travel_010: 'f', travel_011: 'm',

  // 11. ünite: meyve-sebze, hava isimleri, meslekler ve iş yerleri.
  produce_001: 'f', produce_002: 'f', produce_003: 'f', produce_004: 'f', produce_005: 'f',
  produce_006: 'f', produce_007: 'f', produce_008: 'f', produce_009: 'n', produce_010: 'f',
  produce_011: 'f', produce_012: 'f', produce_013: 'm', produce_014: 'f', produce_015: 'm',
  produce_016: 'f', produce_017: 'f', produce_018: 'm', produce_019: 'm', produce_020: 'f',
  produce_021: 'm', produce_022: 'm', produce_023: 'f', produce_024: 'm',
  produce_025: 'f', produce_026: 'f', produce_027: 'f', produce_028: 'm', produce_029: 'f', produce_030: 'f', produce_031: 'n', produce_032: 'f',

  weather_010: 'f', weather_011: 'f', weather_012: 'm', weather_013: 'f', weather_014: 'm',

  jobs_001: 'm', jobs_002: 'm', jobs_003: 'm', jobs_004: 'm', jobs_005: 'm',
  jobs_006: 'm', jobs_007: 'm', jobs_008: 'm', jobs_009: 'm', jobs_010: 'm',
  jobs_011: 'm', jobs_012: 'm', jobs_013: 'm', jobs_014: 'm', jobs_015: 'f',
  jobs_016: 'f', jobs_017: 'f', jobs_018: 'f', jobs_019: 'm', jobs_020: 'n',
  jobs_021: 'f', jobs_022: 'm', jobs_023: 'f', jobs_024: 'm',
  jobs_025: 'm', jobs_026: 'm', jobs_027: 'f', jobs_028: 'f', jobs_029: 'f', jobs_030: 'f', jobs_031: 'f', jobs_032: 'f',

  home_001: 'f', home_002: 'f', home_003: 'n', home_004: 'f', home_005: 'n',
  home_006: 'm', home_007: 'm', home_008: 'm', home_009: 'm', home_010: 'n',
  home_011: 'm', home_012: 'm', home_013: 'm', home_014: 'm', home_015: 'f',
  home_016: 'm', home_017: 'f', home_018: 'm', home_019: 'm', home_020: 'f', home_021: 'm', home_022: 'f', home_023: 'm', home_024: 'f',

  animals_001: 'm', animals_002: 'f', animals_003: 'f', animals_004: 'm', animals_005: 'f',
  animals_006: 'f', animals_007: 'f', animals_008: 'f', animals_009: 'f', animals_010: 'm',
  animals_011: 'm', animals_012: 'f', animals_013: 'm', animals_014: 'f', animals_015: 'm',
  animals_016: 'f', animals_017: 'm', animals_018: 'm', animals_019: 'm', animals_020: 'f', animals_021: 'f', animals_022: 'f', animals_023: 'm', animals_024: 'f',

  nature_001: 'n', nature_002: 'm', nature_003: 'f', nature_004: 'f', nature_005: 'n',
  nature_006: 'n', nature_007: 'f', nature_008: 'f', nature_009: 'm', nature_010: 'm',
  nature_011: 'm', nature_012: 'n', nature_013: 'f', nature_014: 'f', nature_015: 'n',
  nature_016: 'n', nature_017: 'm', nature_018: 'f', nature_019: 'f', nature_020: 'n', nature_021: 'f', nature_022: 'f', nature_023: 'f', nature_024: 'm',

  countries_001: 'f', countries_002: 'f', countries_003: 'f', countries_004: 'f', countries_005: 'f',
  countries_006: 'f', countries_007: 'f', countries_008: 'f', countries_009: 'f', countries_010: 'f',
  countries_011: 'f', countries_012: 'm', countries_013: 'm', countries_014: 'f', countries_015: 'f',
  countries_016: 'm', countries_017: 'm', countries_018: 'm', countries_019: 'm', countries_020: 'm', countries_021: 'f', countries_022: 'f', countries_023: 'f', countries_024: 'f',

  freetime_001: 'm', freetime_002: 'f', freetime_003: 'f', freetime_004: 'm', freetime_005: 'f',
  freetime_006: 'f', freetime_007: 'f', freetime_008: 'f', freetime_009: 'm', freetime_010: 'm',
  freetime_011: 'm', freetime_012: 'f', freetime_013: 'f', freetime_014: 'f', freetime_015: 'm',
  freetime_016: 'm', freetime_017: 'm', freetime_018: 'm', freetime_019: 'm', freetime_020: 'f', freetime_021: 'm', freetime_022: 'm', freetime_023: 'm', freetime_024: 'm',

  city_001: 'm', city_002: 'm', city_003: 'm', city_004: 'm', city_005: 'm',
  city_006: 'm', city_007: 'm', city_008: 'f', city_009: 'f', city_010: 'm',
  city_011: 'm', city_012: 'f', city_013: 'm', city_014: 'm', city_015: 'm',
  city_016: 'm', city_017: 'm', city_018: 'm', city_019: 'f', city_020: 'n', city_021: 'm', city_022: 'm', city_023: 'm', city_024: 'f',

  // 3. madde, 3. parti: reč, bolest, ljubav, radost ünsüzle biten dişil; leđa nötr çoğul.
  schoolwork_001: 'm', schoolwork_002: 'f', schoolwork_003: 'm', schoolwork_004: 'f', schoolwork_005: 'm',
  schoolwork_006: 'f', schoolwork_007: 'm', schoolwork_008: 'm', schoolwork_009: 'f', schoolwork_010: 'n',
  schoolwork_011: 'm', schoolwork_012: 'f', schoolwork_013: 'f', schoolwork_014: 'm', schoolwork_015: 'f',
  schoolwork_016: 'm', schoolwork_017: 'f', schoolwork_018: 'f', schoolwork_019: 'm', schoolwork_020: 'm',
  schoolwork_021: 'm', schoolwork_022: 'm', schoolwork_023: 'f', schoolwork_024: 'f', schoolwork_025: 'f',
  schoolwork_026: 'f', schoolwork_027: 'f', schoolwork_028: 'f', schoolwork_029: 'm', schoolwork_030: 'm',
  schoolwork_031: 'm', schoolwork_032: 'f', schoolwork_033: 'm', schoolwork_034: 'f', schoolwork_035: 'n',
  schoolwork_036: 'm', schoolwork_037: 'f', schoolwork_038: 'f', schoolwork_039: 'f', schoolwork_040: 'm',
  schoolwork_041: 'm', schoolwork_042: 'm', schoolwork_043: 'm', schoolwork_044: 'm', schoolwork_045: 'm',
  schoolwork_046: 'm', schoolwork_047: 'm', schoolwork_048: 'f', schoolwork_049: 'm', schoolwork_050: 'f', schoolwork_051: 'm', schoolwork_052: 'f', schoolwork_053: 'f', schoolwork_054: 'm', schoolwork_055: 'f',

  wellbeing_001: 'm', wellbeing_002: 'f', wellbeing_003: 'm', wellbeing_004: 'm', wellbeing_005: 'f',
  wellbeing_006: 'f', wellbeing_007: 'f', wellbeing_008: 'm', wellbeing_009: 'm', wellbeing_010: 'm',
  wellbeing_011: 'm', wellbeing_012: 'f', wellbeing_013: 'm', wellbeing_014: 'm', wellbeing_015: 'f',
  wellbeing_016: 'f', wellbeing_017: 'f', wellbeing_018: 'm', wellbeing_019: 'n', wellbeing_020: 'n',
  wellbeing_021: 'n', wellbeing_022: 'n', wellbeing_023: 'm', wellbeing_024: 'n', wellbeing_025: 'f',
  wellbeing_026: 'm', wellbeing_027: 'm', wellbeing_028: 'f', wellbeing_029: 'm', wellbeing_030: 'f',
  wellbeing_031: 'f', wellbeing_032: 'f', wellbeing_033: 'f', wellbeing_034: 'f', wellbeing_035: 'm',
  wellbeing_036: 'f', wellbeing_037: 'f', wellbeing_038: 'm', wellbeing_039: 'm', wellbeing_040: 'm',
  wellbeing_041: 'm', wellbeing_042: 'n', wellbeing_043: 'f', wellbeing_044: 'f', wellbeing_045: 'f',
  wellbeing_046: 'm', wellbeing_047: 'f', wellbeing_048: 'f', wellbeing_049: 'f', wellbeing_050: 'f', wellbeing_051: 'f', wellbeing_052: 'f', wellbeing_053: 'f',

  // 3. madde, 4. parti: mutfak ve kıyafet/alışveriş; hepsi kurala uyar.
  kitchen_001: 'm', kitchen_002: 'm', kitchen_003: 'f', kitchen_004: 'f', kitchen_005: 'f',
  kitchen_006: 'f', kitchen_007: 'f', kitchen_008: 'f', kitchen_009: 'm', kitchen_010: 'f',
  kitchen_011: 'f', kitchen_012: 'f', kitchen_013: 'n', kitchen_014: 'n', kitchen_015: 'm',
  kitchen_016: 'n', kitchen_017: 'm', kitchen_018: 'm', kitchen_019: 'f', kitchen_020: 'f',
  kitchen_021: 'f', kitchen_022: 'f', kitchen_023: 'm', kitchen_024: 'm', kitchen_025: 'm',
  kitchen_026: 'f', kitchen_027: 'm', kitchen_028: 'm', kitchen_029: 'm', kitchen_030: 'f',
  kitchen_031: 'm', kitchen_032: 'f', kitchen_033: 'n', kitchen_034: 'm', kitchen_035: 'm',
  kitchen_036: 'm', kitchen_037: 'f', kitchen_038: 'm', kitchen_039: 'm', kitchen_040: 'f',
  kitchen_041: 'f', kitchen_042: 'm', kitchen_043: 'n', kitchen_044: 'f', kitchen_045: 'f',
  kitchen_046: 'm', kitchen_047: 'f', kitchen_048: 'f', kitchen_049: 'n', kitchen_050: 'n', kitchen_051: 'f', kitchen_052: 'm', kitchen_053: 'm',

  clothing_001: 'f', clothing_002: 'f', clothing_003: 'm', clothing_004: 'm', clothing_005: 'm',
  clothing_006: 'f', clothing_007: 'f', clothing_008: 'f', clothing_009: 'm', clothing_010: 'n',
  clothing_011: 'f', clothing_012: 'm', clothing_013: 'm', clothing_014: 'f', clothing_015: 'f',
  clothing_016: 'f', clothing_017: 'm', clothing_018: 'm', clothing_019: 'n', clothing_020: 'm',
  clothing_021: 'm', clothing_022: 'f', clothing_023: 'f', clothing_024: 'f', clothing_025: 'm',
  clothing_026: 'm', clothing_027: 'f', clothing_028: 'f', clothing_029: 'f', clothing_030: 'm',
  clothing_031: 'f', clothing_032: 'm', clothing_033: 'f', clothing_034: 'f', clothing_035: 'm',
  clothing_036: 'm', clothing_037: 'm', clothing_038: 'f', clothing_039: 'f', clothing_040: 'f',
  clothing_041: 'f', clothing_042: 'f', clothing_043: 'm', clothing_044: 'm', clothing_045: 'f',
  clothing_046: 'm', clothing_047: 'f', clothing_048: 'f', clothing_049: 'f', clothing_050: 'm', clothing_051: 'm', clothing_052: 'm',

  // 3. madde, 5. parti: teknoloji/ev ve yolculuk/doğa; hepsi kurala uyar.
  technology_001: 'm', technology_002: 'm', technology_003: 'm', technology_004: 'f', technology_005: 'm',
  technology_006: 'f', technology_007: 'm', technology_008: 'm', technology_009: 'f', technology_010: 'f',
  technology_011: 'f', technology_012: 'm', technology_013: 'f', technology_014: 'm', technology_015: 'm',
  technology_016: 'm', technology_017: 'f', technology_018: 'm', technology_019: 'm', technology_020: 'm',
  technology_021: 'm', technology_022: 'f', technology_023: 'f', technology_024: 'f', technology_025: 'f',
  technology_026: 'm', technology_027: 'f', technology_028: 'm', technology_029: 'f', technology_030: 'm',
  technology_031: 'm', technology_032: 'f', technology_033: 'm', technology_034: 'm', technology_035: 'm',
  technology_036: 'm', technology_037: 'f', technology_038: 'f', technology_039: 'n', technology_040: 'n',
  technology_041: 'f', technology_042: 'f', technology_043: 'f', technology_044: 'n', technology_045: 'f',
  technology_046: 'f', technology_047: 'm', technology_048: 'm', technology_049: 'm', technology_050: 'm', technology_051: 'm', technology_052: 'm', technology_053: 'm',

  journeys_001: 'n', journeys_002: 'm', journeys_003: 'm', journeys_004: 'f', journeys_005: 'f',
  journeys_006: 'f', journeys_007: 'm', journeys_008: 'f', journeys_009: 'm', journeys_010: 'm',
  journeys_011: 'm', journeys_012: 'f', journeys_013: 'm', journeys_014: 'f', journeys_015: 'm',
  journeys_016: 'n', journeys_017: 'm', journeys_018: 'm', journeys_019: 'm', journeys_020: 'f',
  journeys_021: 'm', journeys_022: 'f', journeys_023: 'm', journeys_024: 'm', journeys_025: 'n',
  journeys_026: 'f', journeys_027: 'm', journeys_028: 'm', journeys_029: 'm', journeys_030: 'm',
  journeys_031: 'm', journeys_032: 'm', journeys_033: 'm', journeys_034: 'f', journeys_035: 'm',
  journeys_036: 'f', journeys_037: 'm', journeys_038: 'm', journeys_039: 'f', journeys_040: 'm',
  journeys_041: 'm', journeys_042: 'f', journeys_043: 'm', journeys_044: 'f', journeys_045: 'm',
  journeys_046: 'f', journeys_047: 'n', journeys_048: 'f', journeys_049: 'm', journeys_050: 'f', journeys_051: 'm', journeys_052: 'f',
  furniture_001: 'f', furniture_002: 'f', furniture_003: 'f', furniture_004: 'n', furniture_005: 'm',
  furniture_006: 'm', furniture_007: 'm', furniture_008: 'm', furniture_009: 'f', furniture_010: 'm',
  furniture_011: 'm', furniture_012: 'f', furniture_013: 'f', furniture_014: 'm', furniture_015: 'm',
  furniture_016: 'm', furniture_017: 'm', furniture_018: 'm', furniture_019: 'f', furniture_020: 'f',
  furniture_021: 'm', furniture_022: 'm', furniture_023: 'm', furniture_024: 'f', furniture_025: 'f',
  furniture_026: 'm', furniture_027: 'f', furniture_028: 'f', furniture_029: 'f', furniture_030: 'm',
  furniture_031: 'f', furniture_032: 'm', furniture_033: 'f', furniture_034: 'm', furniture_035: 'f',
  furniture_036: 'm', furniture_037: 'm', furniture_038: 'f', furniture_039: 'f', furniture_040: 'f',
  furniture_041: 'f', furniture_042: 'm', furniture_043: 'm', furniture_044: 'n', furniture_045: 'm',
  furniture_046: 'm', furniture_047: 'f', furniture_048: 'f', furniture_049: 'm', furniture_050: 'n', furniture_051: 'n', furniture_052: 'm', furniture_053: 'm', furniture_054: 'f', furniture_055: 'm', furniture_056: 'f', furniture_057: 'n', furniture_058: 'f', furniture_059: 'm', furniture_060: 'f', furniture_061: 'm', furniture_062: 'm', furniture_063: 'm', furniture_064: 'm',
  household_001: 'm', household_002: 'f', household_003: 'f', household_004: 'm', household_005: 'f',
  household_006: 'm', household_007: 'm', household_008: 'n', household_009: 'f', household_010: 'm',
  household_011: 'm', household_012: 'm', household_013: 'f', household_014: 'f', household_015: 'n',
  household_016: 'm', household_017: 'f', household_018: 'm', household_019: 'f', household_020: 'm',
  household_021: 'f', household_022: 'm', household_023: 'm', household_024: 'm', household_025: 'f',
  household_026: 'f', household_027: 'm', household_028: 'm', household_029: 'm', household_030: 'm',
  household_031: 'm', household_032: 'm', household_033: 'f', household_034: 'f', household_035: 'n',
  household_036: 'n', household_037: 'n', household_038: 'n', household_039: 'n', household_040: 'm',
  household_041: 'm', household_042: 'm', household_043: 'm', household_044: 'f', household_045: 'f',
  household_046: 'm', household_047: 'm', household_048: 'f', household_049: 'f', household_050: 'n', household_051: 'm', household_052: 'm', household_053: 'n', household_054: 'f', household_055: 'm', household_056: 'm', household_057: 'f', household_058: 'm',
  life_001: 'm', life_002: 'm', life_003: 'm', life_004: 'm', life_005: 'm',
  life_006: 'n', life_007: 'f', life_008: 'f', life_009: 'f', life_010: 'f',
  life_011: 'm', life_012: 'n', life_013: 'n', life_014: 'f', life_015: 'n',
  life_016: 'f', life_017: 'm', life_018: 'm', life_019: 'f', life_020: 'f',
  life_021: 'm', life_022: 'f', life_023: 'f', life_024: 'f', life_025: 'f',
  life_026: 'm', life_027: 'f', life_028: 'm', life_029: 'm', life_030: 'f',
  life_031: 'm', life_032: 'm', life_033: 'm', life_034: 'f', life_035: 'f',
  life_036: 'm', life_037: 'm', life_038: 'f', life_039: 'm', life_040: 'm',
  life_041: 'f', life_042: 'f', life_043: 'm', life_044: 'n', life_045: 'f',
  life_046: 'm', life_047: 'm', life_048: 'f', life_049: 'm', life_050: 'n', life_051: 'n', life_052: 'f', life_053: 'f', life_054: 'n', life_055: 'm', life_056: 'f', life_057: 'm', life_058: 'f',
  // 25 Kasım: errands isimleri (errands_001-033); fiil, sıfat ve zarf isim değil.
  errands_001: 'f', errands_002: 'm', errands_003: 'm', errands_004: 'm', errands_005: 'f',
  errands_006: 'f', errands_007: 'n', errands_008: 'f', errands_009: 'f', errands_010: 'm',
  errands_011: 'm', errands_012: 'm', errands_013: 'm', errands_014: 'f', errands_015: 'm',
  errands_016: 'f', errands_017: 'm', errands_018: 'f', errands_019: 'f', errands_020: 'n',
  errands_021: 'f', errands_022: 'm', errands_023: 'f', errands_024: 'm', errands_025: 'f',
  errands_026: 'f', errands_027: 'f', errands_028: 'f', errands_029: 'f', errands_030: 'f',
  errands_031: 'm', errands_032: 'f', errands_033: 'm', errands_052: 'n', errands_054: 'f', errands_056: 'n', errands_057: 'f', errands_058: 'm', errands_059: 'n', errands_060: 'm', errands_063: 'm', errands_064: 'm',
  // 26 Kasım: feelings isimleri; zavist ve hrabrost ünsüzle biten dişil (istisna).
  feelings_001: 'm', feelings_002: 'n', feelings_003: 'f', feelings_004: 'f', feelings_005: 'm',
  feelings_006: 'm', feelings_007: 'm', feelings_008: 'm', feelings_009: 'f', feelings_010: 'f',
  feelings_011: 'm', feelings_012: 'f', feelings_013: 'm', feelings_014: 'f', feelings_015: 'n',
  feelings_016: 'f', feelings_017: 'm', feelings_018: 'f', feelings_019: 'n', feelings_020: 'n', feelings_058: 'n', feelings_059: 'f', feelings_060: 'm', feelings_062: 'n', feelings_063: 'n',
  // 26 Kasım: directions isimleri (yol tarifi); hepsi kuralla.
  directions_001: 'n', directions_002: 'm', directions_003: 'f', directions_004: 'm', directions_005: 'm',
  directions_006: 'm', directions_007: 'm', directions_008: 'm', directions_009: 'm', directions_010: 'm',
  directions_011: 'n', directions_012: 'n', directions_013: 'n', directions_014: 'n', directions_015: 'f',
  directions_016: 'm', directions_017: 'f', directions_018: 'n', directions_019: 'm', directions_020: 'm',
  directions_021: 'm',
  // 26 Kasım: routine isimleri (gün düzeni); hepsi kuralla (jutro orta, navika / krema / frizura dişil).
  routine_001: 'n', routine_002: 'm', routine_003: 'm', routine_004: 'f', routine_005: 'm',
  routine_006: 'm', routine_007: 'm', routine_008: 'm', routine_009: 'm', routine_010: 'm',
  routine_011: 'f', routine_012: 'm', routine_013: 'm', routine_014: 'f',
  // 27 Kasım: work isimleri. kolega -a ile ama eril (komšija gibi).
  work_001: 'm', work_002: 'm', work_003: 'm', work_004: 'm', work_005: 'm',
  work_006: 'm', work_007: 'm', work_008: 'm', work_009: 'm', work_010: 'm',
  work_011: 'm', work_012: 'f', work_013: 'f', work_014: 'f', work_015: 'f',
  work_016: 'f', work_017: 'f', work_018: 'f', work_019: 'f', work_020: 'n',
  work_021: 'n', work_022: 'n',
  // 28 Kasım: education isimleri. književnost ünsüzle ama dişil (-ost).
  education_001: 'n', education_002: 'm', education_003: 'm', education_004: 'f', education_005: 'f',
  education_006: 'f', education_007: 'm', education_008: 'm', education_009: 'm', education_010: 'm',
  education_011: 'f', education_012: 'f', education_013: 'm', education_014: 'n', education_015: 'n',
  education_016: 'f', education_017: 'f', education_018: 'f', education_019: 'n', education_020: 'f',
  education_021: 'f', education_022: 'f', education_023: 'm', education_024: 'm', education_025: 'm',
  education_026: 'm', education_027: 'f', education_028: 'n',
  // 28 Kasım: media isimleri. vest ünsüzle ama dişil; novine çoğul-only dişil; radio -o ile ama eril.
  media_001: 'f', media_002: 'f', media_003: 'f', media_004: 'f', media_005: 'm',
  media_006: 'm', media_007: 'f', media_008: 'f', media_009: 'm', media_010: 'm',
  media_011: 'm', media_012: 'm', media_013: 'm', media_014: 'f', media_015: 'm',
  media_016: 'n', media_017: 'f', media_018: 'f', media_019: 'm', media_020: 'm',
  media_021: 'f', media_022: 'm', media_023: 'f', media_024: 'f', media_025: 'f',
  media_026: 'm', media_027: 'm', media_028: 'm', media_029: 'm', media_030: 'f',
  // 28 Kasım: relationships isimleri. mladoženja -a ile ama eril; vernost ünsüzle ama dişil (-ost).
  relationships_001: 'm', relationships_002: 'm', relationships_003: 'f', relationships_004: 'n', relationships_005: 'n',
  relationships_006: 'f', relationships_007: 'f', relationships_008: 'n', relationships_009: 'm', relationships_010: 'm',
  relationships_011: 'm', relationships_012: 'm', relationships_013: 'm', relationships_014: 'm', relationships_015: 'f',
  relationships_016: 'm', relationships_017: 'f', relationships_018: 'f', relationships_019: 'n', relationships_020: 'f',
  relationships_021: 'm', relationships_022: 'f', relationships_023: 'm', relationships_024: 'f', relationships_025: 'm',
  relationships_026: 'm', relationships_027: 'f', relationships_028: 'f',
  // 28 Kasım: sport isimleri. sudija ve sportista -a ile ama eril; poluvreme nötr (-me).
  sport_001: 'm', sport_002: 'f', sport_003: 'm', sport_004: 'm', sport_005: 'm',
  sport_006: 'm', sport_007: 'm', sport_008: 'm', sport_009: 'm', sport_010: 'n',
  sport_011: 'n', sport_012: 'f', sport_013: 'm', sport_014: 'n', sport_015: 'm',
  sport_016: 'f', sport_017: 'f', sport_018: 'm', sport_019: 'm', sport_020: 'n',
  sport_021: 'f', sport_022: 'm', sport_023: 'm', sport_024: 'n', sport_025: 'm',
  sport_026: 'm', sport_027: 'm', sport_028: 'f',
  // 28 Kasım: environment isimleri. Hepsi kuraldan: -e nötr (zagađenje, seme), -a dişil, ünsüz eril.
  environment_001: 'n', environment_002: 'm', environment_003: 'm', environment_004: 'f', environment_005: 'f',
  environment_006: 'f', environment_007: 'm', environment_008: 'f', environment_009: 'f', environment_010: 'f',
  environment_011: 'm', environment_012: 'f', environment_013: 'f', environment_014: 'f', environment_015: 'f',
  environment_016: 'f', environment_017: 'f', environment_018: 'm', environment_019: 'm', environment_020: 'm',
  environment_021: 'm', environment_022: 'f', environment_023: 'f', environment_024: 'f', environment_025: 'n',
  environment_026: 'm', environment_027: 'm', environment_028: 'f',
  // 29 Kasım: celebrations isimleri. anđeo -o ile biter ama eril (istisna); geri kalanı kuraldan.
  celebrations_001: 'f', celebrations_002: 'f', celebrations_003: 'm', celebrations_004: 'm', celebrations_005: 'm',
  celebrations_006: 'm', celebrations_007: 'm', celebrations_008: 'f', celebrations_009: 'f', celebrations_010: 'n',
  celebrations_011: 'f', celebrations_012: 'f', celebrations_013: 'm', celebrations_014: 'n', celebrations_015: 'm',
  celebrations_016: 'm', celebrations_017: 'm', celebrations_018: 'm', celebrations_019: 'f', celebrations_020: 'f',
  celebrations_021: 'f', celebrations_022: 'm', celebrations_023: 'm', celebrations_024: 'f', celebrations_025: 'm',
  celebrations_026: 'm', celebrations_027: 'f', celebrations_028: 'f',
  // 29 Kasım: abstract isimleri. -ost ile biten altı isim ünsüzle bitse de dişil (istisna); geri kalanı kuraldan.
  abstract_001: 'f', abstract_002: 'n', abstract_003: 'm', abstract_004: 'm', abstract_005: 'f',
  abstract_006: 'm', abstract_007: 'f', abstract_008: 'm', abstract_009: 'f', abstract_010: 'f',
  abstract_011: 'f', abstract_012: 'f', abstract_013: 'f', abstract_014: 'f', abstract_015: 'f',
  abstract_016: 'f', abstract_017: 'm', abstract_018: 'm', abstract_019: 'f', abstract_020: 'f',
  abstract_021: 'f', abstract_022: 'f', abstract_023: 'f', abstract_024: 'm', abstract_025: 'm',
  abstract_026: 'm', abstract_027: 'm', abstract_028: 'f', abstract_029: 'm', abstract_030: 'f',
  // 29 Kasım: cooking isimleri. Hepsi kuraldan: ünsüz eril, -a dişil, testo nötr.
  cooking_001: 'm', cooking_002: 'f', cooking_003: 'f', cooking_004: 'n', cooking_005: 'm',
  cooking_006: 'm', cooking_007: 'm', cooking_008: 'f', cooking_009: 'f', cooking_010: 'f',
  cooking_011: 'f', cooking_012: 'm', cooking_013: 'f', cooking_014: 'm', cooking_015: 'm',
  cooking_016: 'm', cooking_017: 'm', cooking_018: 'f', cooking_019: 'f', cooking_020: 'm',
  cooking_021: 'm', cooking_022: 'm',
  // 29 Kasım: shopping2 isimleri. Hepsi kuraldan: ünsüz eril, -a dişil, uputstvo ve plaćanje nötr.
  shopping2_001: 'f', shopping2_002: 'm', shopping2_003: 'f', shopping2_004: 'm', shopping2_005: 'f',
  shopping2_006: 'm', shopping2_007: 'f', shopping2_008: 'm', shopping2_009: 'm', shopping2_010: 'm',
  shopping2_011: 'm', shopping2_012: 'm', shopping2_013: 'm', shopping2_014: 'm', shopping2_015: 'f',
  shopping2_016: 'm', shopping2_017: 'n', shopping2_018: 'f', shopping2_019: 'f', shopping2_020: 'f',
  shopping2_021: 'f', shopping2_022: 'f', shopping2_023: 'f', shopping2_024: 'n', shopping2_025: 'f',
  // 29 Kasım: internet isimleri. Hepsi kuraldan: ünsüz eril (pratilac, podatak dâhil), -a dişil, obaveštenje ve ažuriranje nötr.
  internet_001: 'm', internet_002: 'm', internet_003: 'm', internet_004: 'm', internet_005: 'm',
  internet_006: 'n', internet_007: 'n', internet_008: 'm', internet_009: 'm', internet_010: 'm',
  internet_011: 'm', internet_012: 'f', internet_013: 'm', internet_014: 'm', internet_015: 'f',
  internet_016: 'f', internet_017: 'm', internet_018: 'f', internet_019: 'm', internet_020: 'f',
  internet_021: 'm', internet_022: 'm', internet_023: 'f', internet_024: 'm',
  // 30 Kasım: culture isimleri. umetnost -ost ile dişil (istisna); öteki ünsüzle bitenler eril (bubanj, talenat dâhil), -a dişil, delo / remek-delo / poglavlje nötr.
  culture_001: 'f', culture_002: 'f', culture_003: 'm', culture_004: 'f', culture_005: 'm',
  culture_006: 'm', culture_007: 'f', culture_008: 'f', culture_009: 'm', culture_010: 'f',
  culture_011: 'm', culture_012: 'f', culture_013: 'm', culture_014: 'm', culture_015: 'm',
  culture_016: 'm', culture_017: 'f', culture_018: 'f', culture_019: 'm', culture_020: 'm',
  culture_021: 'm', culture_022: 'f', culture_023: 'm', culture_024: 'm', culture_025: 'f',
  culture_026: 'm', culture_027: 'n', culture_028: 'n', culture_029: 'm', culture_030: 'm',
  culture_031: 'f', culture_032: 'f', culture_033: 'n', culture_034: 'm', culture_035: 'm',
  culture_036: 'f', culture_037: 'f',
  // 30 Kasım: health2 isimleri. krv, kost ünsüzle dişil (istisna); specijalista -a ile eril (istisna); öteki ünsüzle bitenler eril, -a dişil.
  health2_001: 'm', health2_002: 'm', health2_003: 'f', health2_004: 'm', health2_005: 'm',
  health2_006: 'f', health2_007: 'm', health2_008: 'f', health2_009: 'f', health2_010: 'm',
  health2_011: 'f', health2_012: 'm', health2_013: 'f', health2_014: 'f', health2_015: 'f',
  health2_016: 'm', health2_017: 'm', health2_018: 'm', health2_019: 'f', health2_020: 'f',
  health2_021: 'f', health2_022: 'm', health2_023: 'f', health2_024: 'm', health2_025: 'f',
  health2_026: 'm', health2_027: 'f', health2_028: 'f', health2_029: 'm', health2_030: 'm',
  health2_031: 'm', health2_032: 'f', health2_033: 'f', health2_034: 'm', health2_035: 'm',
  health2_036: 'm',
  // 30 Kasım: travel2 isimleri. turista -a ile eril (istisna); znamenitost -ost ile dişil (istisna); -nje / -stvo nötr; öteki ünsüzle bitenler eril, -a dişil.
  travel2_001: 'm', travel2_002: 'm', travel2_003: 'm', travel2_004: 'n', travel2_005: 'n',
  travel2_006: 'm', travel2_007: 'm', travel2_008: 'f', travel2_009: 'm', travel2_010: 'f',
  travel2_011: 'm', travel2_012: 'n', travel2_013: 'n', travel2_014: 'n', travel2_015: 'n',
  travel2_016: 'm', travel2_017: 'm', travel2_018: 'f', travel2_019: 'f', travel2_020: 'f',
  travel2_021: 'm', travel2_022: 'm', travel2_023: 'f', travel2_024: 'n', travel2_025: 'm',
  travel2_026: 'm', travel2_027: 'm', travel2_028: 'm',
  // 2 Aralık: body2, 65. ünite. Elle yazıldı, kuraldan türetilmedi. pluća çoğul-only nötr, grudi çoğul-only dişil (istisna); -o nötr, -a dişil, ünsüzle bitenler eril.
  body2_001: 'n', body2_002: 'f', body2_003: 'f', body2_004: 'n', body2_005: 'm',
  body2_006: 'f', body2_007: 'f', body2_008: 'f', body2_009: 'f', body2_010: 'm',
  body2_011: 'f', body2_012: 'm', body2_013: 'm', body2_014: 'f', body2_015: 'm',
  body2_016: 'm', body2_017: 'm', body2_018: 'm', body2_019: 'm', body2_020: 'm',
  body2_021: 'f', body2_022: 'f', body2_023: 'n', body2_024: 'n', body2_025: 'm',
  body2_026: 'n', body2_027: 'f', body2_028: 'f',
  // 3 Aralık: feelings2, 66. ünite. Elle yazıldı, kuraldan türetilmedi. -ost'lu sekiz isim ve savest ünsüzle dişil, optimista / pesimista -a ile eril (istisna); kukavica dişil (erkeğe de söylenir).
  feelings2_001: 'm', feelings2_002: 'f', feelings2_003: 'f', feelings2_004: 'f', feelings2_005: 'm',
  feelings2_006: 'f', feelings2_007: 'f', feelings2_008: 'n', feelings2_009: 'f', feelings2_010: 'f',
  feelings2_011: 'f', feelings2_012: 'f', feelings2_013: 'f', feelings2_014: 'f', feelings2_015: 'f',
  feelings2_016: 'm', feelings2_017: 'f', feelings2_018: 'n', feelings2_019: 'f', feelings2_020: 'm',
  feelings2_021: 'm',
  // 3 Aralık: chores, 67. ünite. Elle yazıldı, kuraldan türetilmedi. Hepsi kuraldan: -a dişil, -e / -o nötr, ünsüzle bitenler eril.
  chores_001: 'n', chores_002: 'f', chores_003: 'f', chores_004: 'f', chores_005: 'f',
  chores_006: 'm', chores_007: 'm', chores_008: 'm', chores_009: 'f', chores_010: 'f',
  chores_011: 'm', chores_012: 'm', chores_013: 'm', chores_014: 'f', chores_015: 'n',
  chores_016: 'm', chores_017: 'f', chores_018: 'm',
  // 3 Aralık: jobsearch, 68. ünite. Elle yazıldı, kuraldan türetilmedi. nezaposlenost -ost ile dişil (istisna); öteki 17 kuraldan.
  jobsearch_001: 'f', jobsearch_002: 'f', jobsearch_003: 'n', jobsearch_004: 'f', jobsearch_005: 'm',
  jobsearch_006: 'n', jobsearch_007: 'm', jobsearch_008: 'm', jobsearch_009: 'n', jobsearch_010: 'f',
  jobsearch_011: 'm', jobsearch_012: 'm', jobsearch_013: 'm', jobsearch_014: 'm', jobsearch_015: 'f',
  jobsearch_016: 'n', jobsearch_017: 'f', jobsearch_018: 'm',
  // 3 Aralık: officialdom, 69. ünite. Elle yazıldı, kuraldan türetilmedi. Hepsi kuraldan: -a dişil, -e / -o nötr, ünsüzle bitenler eril.
  officialdom_001: 'm', officialdom_002: 'n', officialdom_003: 'n', officialdom_004: 'm', officialdom_005: 'm',
  officialdom_006: 'm', officialdom_007: 'f', officialdom_008: 'n', officialdom_009: 'f', officialdom_010: 'f',
  officialdom_011: 'm', officialdom_012: 'm', officialdom_013: 'm', officialdom_014: 'm', officialdom_015: 'f',
  officialdom_016: 'n', officialdom_017: 'n',
  // 3 Aralık: city2, 70. ünite. Elle yazıldı, kuraldan türetilmedi. biciklista -a ile eril (istisna); öteki 21 kuraldan.
  city2_001: 'm', city2_002: 'm', city2_003: 'm', city2_004: 'n', city2_005: 'm',
  city2_006: 'f', city2_007: 'm', city2_008: 'f', city2_009: 'f', city2_010: 'm',
  city2_011: 'm', city2_012: 'm', city2_013: 'f', city2_014: 'm', city2_015: 'm',
  city2_016: 'n', city2_017: 'n', city2_018: 'f', city2_019: 'm', city2_020: 'm',
  city2_021: 'm', city2_022: 'm',
  // 3 Aralık: nature2, 71. ünite. Elle yazıldı, kuraldan türetilmedi. visoravan ünsüzle dişil (istisna); öteki 23 kuraldan.
  nature2_001: 'f', nature2_002: 'f', nature2_003: 'f', nature2_004: 'm', nature2_005: 'f',
  nature2_006: 'f', nature2_007: 'n', nature2_008: 'm', nature2_009: 'n', nature2_010: 'm',
  nature2_011: 'm', nature2_012: 'm', nature2_013: 'f', nature2_014: 'f', nature2_015: 'f',
  nature2_016: 'f', nature2_017: 'm', nature2_018: 'f', nature2_019: 'f', nature2_020: 'm',
  nature2_021: 'f', nature2_022: 'f', nature2_023: 'm', nature2_024: 'f',
  // 3 Aralık: hobbies, 72. ünite. Elle yazıldı, kuraldan türetilmedi. Hepsi kuraldan (istisna yok).
  hobbies_001: 'm', hobbies_002: 'f', hobbies_003: 'f', hobbies_004: 'm', hobbies_005: 'm',
  hobbies_006: 'm', hobbies_007: 'm', hobbies_008: 'n', hobbies_009: 'm', hobbies_010: 'n',
  hobbies_011: 'f', hobbies_012: 'f', hobbies_013: 'm', hobbies_014: 'n', hobbies_015: 'f',
  hobbies_016: 'm', hobbies_017: 'n', hobbies_018: 'n', hobbies_019: 'n', hobbies_020: 'm',
  hobbies_021: 'm', hobbies_022: 'm', hobbies_023: 'm', hobbies_024: 'f', hobbies_025: 'm',
  hobbies_026: 'm', hobbies_027: 'm',
  // 3 Aralık: family2, 73. ünite. Elle yazıldı, kuraldan türetilmedi. pradeda eril (deda gibi), smrt dişil (noć gibi): iki istisna.
  family2_001: 'f', family2_002: 'f', family2_003: 'f', family2_004: 'm', family2_005: 'f',
  family2_006: 'f', family2_007: 'm', family2_008: 'm', family2_009: 'f', family2_010: 'm',
  family2_011: 'f', family2_012: 'm', family2_013: 'f', family2_014: 'm', family2_015: 'f',
  family2_016: 'm', family2_017: 'f', family2_018: 'n', family2_019: 'f', family2_020: 'm',
  family2_021: 'f', family2_022: 'm', family2_023: 'm', family2_024: 'f', family2_025: 'f',
  family2_026: 'f', family2_027: 'n',
  // 3 Aralık: home2, 74. ünite. Elle yazıldı, kuraldan türetilmedi. İstisna yok: -a dişil, ünsüz eril.
  home2_001: 'f', home2_002: 'f', home2_003: 'm', home2_004: 'f', home2_005: 'f',
  home2_006: 'm', home2_007: 'f', home2_008: 'f', home2_009: 'm', home2_010: 'm',
  home2_011: 'm', home2_012: 'm', home2_013: 'm', home2_014: 'f', home2_015: 'f',
  home2_016: 'm', home2_017: 'm', home2_018: 'm', home2_019: 'f', home2_020: 'm',
  home2_021: 'f', home2_022: 'f', home2_023: 'm', home2_024: 'm', home2_025: 'm',
  // 3 Aralık: food3, 75. ünite. Elle yazıldı, kuraldan türetilmedi. İstisna yok.
  food3_001: 'f', food3_002: 'm', food3_003: 'm', food3_004: 'm', food3_005: 'f',
  food3_006: 'f', food3_007: 'm', food3_008: 'f', food3_009: 'f', food3_010: 'm',
  food3_011: 'f', food3_012: 'f', food3_013: 'f', food3_014: 'f', food3_015: 'f',
  food3_016: 'm', food3_017: 'm', food3_018: 'f', food3_019: 'm', food3_020: 'f',
};

/** Sayılar ve zarflar isim DEĞİLDİR — onlara cinsiyet sormak yanlış olurdu. */
const NOT_NOUNS = [
  'numbers_002', 'numbers_003', 'numbers_004', 'numbers_005', 'numbers_006',
  'numbers_007', 'numbers_008', 'numbers_009', 'numbers_010', 'numbers_011',
  'numbers_012', 'numbers_013',
  'numbers_021', 'numbers_022', 'numbers_023', 'numbers_024', 'numbers_025', 'numbers_026',
  'verbs_001', 'verbs_012', 'greetings_001', 'greetings_014',
];

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

function genderOf(wordId: string) {
  const word = byId.get(wordId);
  if (!word) throw new Error(`Kelime veride yok: ${wordId}`);
  return getNounGender(word.id, word.serbian, word.category);
}

describe('isim cinsiyeti (rod)', () => {
  describe('sondan okunan saf kural', () => {
    it.each([
      ['Hleb', 'm'],
      ['Voda', 'f'],
      ['Mleko', 'n'],
      ['Jagnje', 'n'],
    ])('%s → %s', (serbian, expected) => {
      expect(predictGenderFromEnding(serbian)).toBe(expected);
    });
  });

  describe('doğruluk tablosu', () => {
    it('1630 ismin tamamı kapsanır', () => {
      expect(Object.keys(TRUTH)).toHaveLength(1630);
    });

    it('isim sayılan her kelime tabloda (yeni isim tablosuz eklenemez)', () => {
      const nouns = INITIAL_VOCABULARY.filter((word) => genderOf(word.id) !== undefined).map((word) => word.id);
      expect(nouns.sort()).toEqual(Object.keys(TRUTH).sort());
    });

    it.each(Object.entries(TRUTH))('%s doğru cinsiyeti verir', (wordId, expected) => {
      expect(genderOf(wordId)?.gender).toBe(expected);
    });

    it('çoğunluk kuraldan, avuç dolusu istisnadan gelir', () => {
      const sources = Object.keys(TRUTH).map((id) => genderOf(id)?.source);
      expect(sources.filter((s) => s === 'rule')).toHaveLength(1560);
      expect(sources.filter((s) => s === 'exception')).toHaveLength(70);
    });
  });

  describe('istisnalar', () => {
    it('tam olarak 70 tanedir', () => {
      expect(GENDER_EXCEPTION_IDS).toHaveLength(70);
    });

    it('hepsinde kuralı neden yanılttığını anlatan bir not vardır', () => {
      for (const id of GENDER_EXCEPTION_IDS) {
        expect(genderOf(id)?.noteTr ?? '').not.toBe('');
      }
    });

    it('hepsi gerçekten kuraldan farklı sonuç verir', () => {
      // İstisna listesine kuralla aynı sonucu veren bir kelime sızarsa
      // (gereksiz istisna) burada yakalanır.
      for (const id of GENDER_EXCEPTION_IDS) {
        const word = byId.get(id)!;
        expect(genderOf(id)?.gender).not.toBe(predictGenderFromEnding(word.serbian));
      }
    });

    it('çoğul-only isimler işaretlidir', () => {
      expect(genderOf('objects_008')?.pluralOnly).toBe(true); // Vrata
      expect(genderOf('objects_030')?.pluralOnly).toBe(true); // Naočare
      expect(genderOf('body_006')?.pluralOnly).toBe(true); // Usta
      expect(genderOf('body_012')?.pluralOnly).toBe(true); // Pantalone
    });

    it('tekili olan çoğullar çoğul-only sayılmaz', () => {
      expect(genderOf('body_014')?.pluralOnly).toBeFalsy(); // Cipele (cipela)
      expect(genderOf('family_004')?.pluralOnly).toBeFalsy(); // Roditelji (roditelj)
    });
  });

  describe('isim olmayanlar', () => {
    it.each(NOT_NOUNS)('%s için cinsiyet dönmez', (wordId) => {
      expect(genderOf(wordId)).toBeUndefined();
    });
  });

  describe('"Sto" ikiliği', () => {
    // Veride "Sto" iki kez geçer. İstisnalar kelime metniyle anahtarlansaydı
    // sayı olan "sto" (yüz) masanın cinsiyetini miras alırdı.
    it('masa olan Sto eril bir isimdir', () => {
      expect(genderOf('objects_006')?.gender).toBe('m');
    });

    it('yüz olan Sto isim bile değildir', () => {
      expect(genderOf('numbers_013')).toBeUndefined();
    });
  });
});
