import { adjectivePhrase, adjectiveStem, agreeAdjective } from '@utils/adjective';
import { ADJECTIVE_EXCEPTION_IDS, ADJECTIVE_IDS, adjectiveNounIds, getAdjectiveForms, isAdjective } from '@data/adjectiveData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { buildQuizOptions, generateGrammarQuiz, generateQuizGroups } from '@services/quizService';
import type { QuizQuestion } from '@/types/quiz';

/**
 * BAĞIMSIZ doğruluk tablosu: 123 sıfatın eril / dişil / nötr tekili. Kuraldan
 * türetilmedi, dil bilgisinden yazıldı — kural + istisna listesi bunu
 * üretebiliyor mu? Kayan a (dobra), -e nötr (loše), ž → š (teška) ve -ao/-eo
 * (topla, bela) tam olarak kuralın zorlandığı yerler.
 */
const TRUTH: Record<string, [m: string, f: string, n: string]> = {
  adjectives_001: ['veliki', 'velika', 'veliko'],
  adjectives_002: ['mali', 'mala', 'malo'],
  adjectives_003: ['dobar', 'dobra', 'dobro'],
  adjectives_004: ['loš', 'loša', 'loše'],
  adjectives_005: ['nov', 'nova', 'novo'],
  adjectives_006: ['star', 'stara', 'staro'],
  adjectives_007: ['lep', 'lepa', 'lepo'],
  adjectives_008: ['mlad', 'mlada', 'mlado'],
  adjectives_009: ['topao', 'topla', 'toplo'],
  adjectives_010: ['hladan', 'hladna', 'hladno'],
  adjectives_011: ['lak', 'laka', 'lako'],
  adjectives_012: ['težak', 'teška', 'teško'],
  adjectives_013: ['brz', 'brza', 'brzo'],
  adjectives_014: ['spor', 'spora', 'sporo'],
  adjectives_015: ['srećan', 'srećna', 'srećno'],
  adjectives_016: ['umoran', 'umorna', 'umorno'],
  adjectives_017: ['gladan', 'gladna', 'gladno'],
  adjectives_018: ['žedan', 'žedna', 'žedno'],
  adjectives_020: ['crven', 'crvena', 'crveno'],
  adjectives_021: ['plav', 'plava', 'plavo'],
  adjectives_022: ['zelen', 'zelena', 'zeleno'],
  adjectives_023: ['beo', 'bela', 'belo'],
  adjectives_024: ['crn', 'crna', 'crno'],
  adjectives_025: ['narandžast', 'narandžasta', 'narandžasto'],
  adjectives_026: ['ljubičast', 'ljubičasta', 'ljubičasto'],
  qualities_001: ['visok', 'visoka', 'visoko'],
  qualities_002: ['nizak', 'niska', 'nisko'],
  qualities_003: ['dug', 'duga', 'dugo'],
  qualities_004: ['kratak', 'kratka', 'kratko'],
  qualities_005: ['širok', 'široka', 'široko'],
  qualities_006: ['uzak', 'uska', 'usko'],
  qualities_007: ['debeo', 'debela', 'debelo'],
  qualities_008: ['tanak', 'tanka', 'tanko'],
  qualities_009: ['mršav', 'mršava', 'mršavo'],
  qualities_010: ['jak', 'jaka', 'jako'],
  qualities_011: ['slab', 'slaba', 'slabo'],
  qualities_012: ['bogat', 'bogata', 'bogato'],
  qualities_013: ['siromašan', 'siromašna', 'siromašno'],
  qualities_014: ['čist', 'čista', 'čisto'],
  qualities_015: ['prljav', 'prljava', 'prljavo'],
  qualities_016: ['pun', 'puna', 'puno'],
  qualities_017: ['prazan', 'prazna', 'prazno'],
  qualities_018: ['otvoren', 'otvorena', 'otvoreno'],
  qualities_019: ['zatvoren', 'zatvorena', 'zatvoreno'],
  qualities_020: ['važan', 'važna', 'važno'],
  qualities_021: ['zanimljiv', 'zanimljiva', 'zanimljivo'],
  qualities_022: ['dosadan', 'dosadna', 'dosadno'],
  qualities_023: ['tužan', 'tužna', 'tužno'],
  qualities_024: ['ljut', 'ljuta', 'ljuto'],
  qualities_025: ['miran', 'mirna', 'mirno'],
  qualities_026: ['zauzet', 'zauzeta', 'zauzeto'],
  qualities_027: ['slobodan', 'slobodna', 'slobodno'],
  qualities_028: ['zdrav', 'zdrava', 'zdravo'],
  qualities_029: ['ljubazan', 'ljubazna', 'ljubazno'],
  qualities_030: ['pametan', 'pametna', 'pametno'],
  qualities_031: ['vredan', 'vredna', 'vredno'],
  qualities_032: ['hrabar', 'hrabra', 'hrabro'],
  qualities_033: ['glasan', 'glasna', 'glasno'],
  qualities_034: ['tih', 'tiha', 'tiho'],
  qualities_035: ['mek', 'meka', 'meko'],
  qualities_036: ['tvrd', 'tvrda', 'tvrdo'],
  qualities_037: ['sladak', 'slatka', 'slatko'],
  qualities_038: ['kiseo', 'kisela', 'kiselo'],
  qualities_039: ['gorak', 'gorka', 'gorko'],
  qualities_040: ['slan', 'slana', 'slano'],
  qualities_041: ['svež', 'sveža', 'sveže'],
  qualities_042: ['isti', 'ista', 'isto'],
  qualities_043: ['drugačiji', 'drugačija', 'drugačije'],
  qualities_044: ['moderan', 'moderna', 'moderno'],
  qualities_045: ['poznat', 'poznata', 'poznato'],
  qualities_046: ['žut', 'žuta', 'žuto'],
  qualities_047: ['siv', 'siva', 'sivo'],
  qualities_048: ['taman', 'tamna', 'tamno'],
  qualities_049: ['svetao', 'svetla', 'svetlo'],
  qualities_050: ['mokar', 'mokra', 'mokro'],
  qualities_051: ['zgodan', 'zgodna', 'zgodno'],
  qualities_052: ['pošten', 'poštena', 'pošteno'],
  qualities_053: ['sposoban', 'sposobna', 'sposobno'],
  descriptions_001: ['uspešan', 'uspešna', 'uspešno'],
  descriptions_002: ['zavisan', 'zavisna', 'zavisno'],
  descriptions_003: ['udoban', 'udobna', 'udobno'],
  descriptions_004: ['prostran', 'prostrana', 'prostrano'],
  descriptions_005: ['mračan', 'mračna', 'mračno'],
  descriptions_006: ['uredan', 'uredna', 'uredno'],
  descriptions_007: ['neuredan', 'neuredna', 'neuredno'],
  descriptions_008: ['drven', 'drvena', 'drveno'],
  descriptions_009: ['staklen', 'staklena', 'stakleno'],
  descriptions_010: ['siguran', 'sigurna', 'sigurno'],
  descriptions_011: ['spreman', 'spremna', 'spremno'],
  descriptions_012: ['zadovoljan', 'zadovoljna', 'zadovoljno'],
  descriptions_013: ['nervozan', 'nervozna', 'nervozno'],
  descriptions_014: ['ponosan', 'ponosna', 'ponosno'],
  descriptions_015: ['zaljubljen', 'zaljubljena', 'zaljubljeno'],
  descriptions_016: ['usamljen', 'usamljena', 'usamljeno'],
  descriptions_017: ['zaposlen', 'zaposlena', 'zaposleno'],
  descriptions_018: ['poseban', 'posebna', 'posebno'],
  descriptions_019: ['običan', 'obična', 'obično'],
  descriptions_020: ['jednostavan', 'jednostavna', 'jednostavno'],
  descriptions_021: ['šaren', 'šarena', 'šareno'],
  descriptions_022: ['tačan', 'tačna', 'tačno'],
  descriptions_023: ['pogrešan', 'pogrešna', 'pogrešno'],
  descriptions_024: ['prijatan', 'prijatna', 'prijatno'],
  descriptions_025: ['opasan', 'opasna', 'opasno'],
  descriptions_026: ['bezbedan', 'bezbedna', 'bezbedno'],
  descriptions_027: ['jeftin', 'jeftina', 'jeftino'],
  descriptions_028: ['skup', 'skupa', 'skupo'],
  descriptions_029: ['svilen', 'svilena', 'svileno'],
  descriptions_030: ['vunen', 'vunena', 'vuneno'],
  descriptions_031: ['poslednji', 'poslednja', 'poslednje'],
  // 30 Kasım: sıra sayıları (elle).
  counting_021: ['prvi', 'prva', 'prvo'],
  counting_022: ['drugi', 'druga', 'drugo'],
  counting_023: ['treći', 'treća', 'treće'],
  counting_024: ['četvrti', 'četvrta', 'četvrto'],
  counting_025: ['peti', 'peta', 'peto'],
  counting_026: ['šesti', 'šesta', 'šesto'],
  counting_027: ['sedmi', 'sedma', 'sedmo'],
  counting_028: ['osmi', 'osma', 'osmo'],
  counting_029: ['deveti', 'deveta', 'deveto'],
  counting_030: ['deseti', 'deseta', 'deseto'],
  descriptions_032: ['sledeći', 'sledeća', 'sledeće'],
  descriptions_033: ['prošli', 'prošla', 'prošlo'],
  descriptions_034: ['praznični', 'praznična', 'praznično'],
  descriptions_035: ['dečji', 'dečja', 'dečje'],
  descriptions_036: ['kućni', 'kućna', 'kućno'],
  descriptions_037: ['odrastao', 'odrasla', 'odraslo'],
  descriptions_038: ['veseo', 'vesela', 'veselo'],
  descriptions_039: ['divan', 'divna', 'divno'],
  descriptions_040: ['strašan', 'strašna', 'strašno'],
  descriptions_041: ['čudan', 'čudna', 'čudno'],
  descriptions_042: ['slavan', 'slavna', 'slavno'],
  descriptions_043: ['radostan', 'radosna', 'radosno'],
  descriptions_044: ['suv', 'suva', 'suvo'],
  descriptions_045: ['oštar', 'oštra', 'oštro'],
  descriptions_046: ['okrugao', 'okrugla', 'okruglo'],
  descriptions_047: ['ceo', 'cela', 'celo'],
  descriptions_048: ['ukusan', 'ukusna', 'ukusno'],
  descriptions_049: ['koristan', 'korisna', 'korisno'],
  descriptions_050: ['lenj', 'lenja', 'lenje'],
  descriptions_051: ['lažan', 'lažna', 'lažno'],
  // 25 Kasım: errands sıfatları.
  errands_046: ['hitan', 'hitna', 'hitno'], errands_047: ['lični', 'lična', 'lično'],
  errands_048: ['važeći', 'važeća', 'važeće'], errands_049: ['besplatan', 'besplatna', 'besplatno'],
  // 26 Kasım: feelings sıfatları.
  feelings_021: ['zabrinut', 'zabrinuta', 'zabrinuto'],
  feelings_022: ['iznenađen', 'iznenađena', 'iznenađeno'],
  feelings_023: ['uplašen', 'uplašena', 'uplašeno'],
  feelings_024: ['razočaran', 'razočarana', 'razočarano'],
  feelings_025: ['zbunjen', 'zbunjena', 'zbunjeno'],
  feelings_026: ['opušten', 'opuštena', 'opušteno'],
  feelings_027: ['uzbuđen', 'uzbuđena', 'uzbuđeno'],
  feelings_028: ['ljubomoran', 'ljubomorna', 'ljubomorno'],
  feelings_029: ['stidljiv', 'stidljiva', 'stidljivo'],
  feelings_030: ['nestrpljiv', 'nestrpljiva', 'nestrpljivo'],
  feelings_031: ['smiren', 'smirena', 'smireno'],
  feelings_032: ['pospan', 'pospana', 'pospano'],
  feelings_033: ['srdačan', 'srdačna', 'srdačno'],
  feelings_034: ['iskren', 'iskrena', 'iskreno'],
  feelings_035: ['ozbiljan', 'ozbiljna', 'ozbiljno'],
  feelings_051: ['uznemiren', 'uznemirena', 'uznemireno'],
  feelings_052: ['povređen', 'povređena', 'povređeno'],
  feelings_053: ['odmoran', 'odmorna', 'odmorno'],
  feelings_054: ['strpljiv', 'strpljiva', 'strpljivo'],
  feelings_055: ['druželjubiv', 'druželjubiva', 'druželjubivo'],
  feelings_056: ['tvrdoglav', 'tvrdoglava', 'tvrdoglavo'],
  feelings_057: ['velikodušan', 'velikodušna', 'velikodušno'],
  // 26 Kasım: directions sıfatları.
  directions_037: ['glavni', 'glavna', 'glavno'],
  directions_038: ['gradski', 'gradska', 'gradsko'],
  directions_039: ['direktan', 'direktna', 'direktno'],
  directions_040: ['prometan', 'prometna', 'prometno'],
  // 26 Kasım: routine sıfatları (jutarnji / večernji yumuşak gövde: orta cins -e).
  routine_033: ['jutarnji', 'jutarnja', 'jutarnje'],
  routine_034: ['večernji', 'večernja', 'večernje'],
  routine_035: ['noćni', 'noćna', 'noćno'],
  routine_036: ['svakodnevni', 'svakodnevna', 'svakodnevno'],
  routine_037: ['radni', 'radna', 'radno'],
  // 27 Kasım: work sıfatları (kayan a: stalna, odgovorna, stručna, profesionalna, zahtevna).
  work_036: ['stalan', 'stalna', 'stalno'],
  work_037: ['privremen', 'privremena', 'privremeno'],
  work_038: ['odgovoran', 'odgovorna', 'odgovorno'],
  work_039: ['stručan', 'stručna', 'stručno'],
  work_040: ['profesionalan', 'profesionalna', 'profesionalno'],
  work_041: ['nezaposlen', 'nezaposlena', 'nezaposleno'],
  work_042: ['poslovni', 'poslovna', 'poslovno'],
  work_043: ['prekovremeni', 'prekovremena', 'prekovremeno'],
  work_044: ['zahtevan', 'zahtevna', 'zahtevno'],
  // 28 Kasım: education (elle).
  education_039: ['odličan', 'odlična', 'odlično'],
  education_040: ['obavezan', 'obavezna', 'obavezno'],
  education_041: ['izborni', 'izborna', 'izborno'],
  education_042: ['pismeni', 'pismena', 'pismeno'],
  education_043: ['usmeni', 'usmena', 'usmeno'],
  education_044: ['školski', 'školska', 'školsko'],
  education_045: ['studentski', 'studentska', 'studentsko'],
  // 28 Kasım: media (elle).
  media_041: ['popularan', 'popularna', 'popularno'],
  media_042: ['aktuelan', 'aktuelna', 'aktuelno'],
  media_043: ['lokalni', 'lokalna', 'lokalno'],
  media_044: ['svetski', 'svetska', 'svetsko'],
  media_045: ['javni', 'javna', 'javno'],
  media_046: ['zvaničan', 'zvanična', 'zvanično'],
  // 28 Kasım: relationships (elle).
  relationships_041: ['veran', 'verna', 'verno'],
  relationships_042: ['grub', 'gruba', 'grubo'],
  relationships_043: ['sebičan', 'sebična', 'sebično'],
  relationships_044: ['nežan', 'nežna', 'nežno'],
  relationships_045: ['razveden', 'razvedena', 'razvedeno'],
  relationships_046: ['zajednički', 'zajednička', 'zajedničko'],
  relationships_047: ['ljubavni', 'ljubavna', 'ljubavno'],
  // 28 Kasım: sport (elle).
  sport_041: ['sportski', 'sportska', 'sportsko'],
  sport_042: ['fizički', 'fizička', 'fizičko'],
  sport_043: ['aktivan', 'aktivna', 'aktivno'],
  sport_044: ['izdržljiv', 'izdržljiva', 'izdržljivo'],
  sport_045: ['olimpijski', 'olimpijska', 'olimpijsko'],
  sport_046: ['timski', 'timska', 'timsko'],
  sport_047: ['nerešen', 'nerešena', 'nerešeno'],
  // 28 Kasım: environment (elle).
  environment_041: ['ekološki', 'ekološka', 'ekološko'],
  environment_042: ['zagađen', 'zagađena', 'zagađeno'],
  environment_043: ['organski', 'organska', 'organsko'],
  environment_044: ['obnovljiv', 'obnovljiva', 'obnovljivo'],
  environment_045: ['prirodan', 'prirodna', 'prirodno'],
  environment_046: ['divlji', 'divlja', 'divlje'],
  environment_047: ['zaštićen', 'zaštićena', 'zaštićeno'],
  // 29 Kasım: celebrations (elle). -šnji yumuşak gövde: nötr -e.
  celebrations_041: ['svečan', 'svečana', 'svečano'],
  celebrations_042: ['božićni', 'božićna', 'božićno'],
  celebrations_043: ['uskršnji', 'uskršnja', 'uskršnje'],
  celebrations_044: ['novogodišnji', 'novogodišnja', 'novogodišnje'],
  celebrations_045: ['rođendanski', 'rođendanska', 'rođendansko'],
  celebrations_046: ['tradicionalan', 'tradicionalna', 'tradicionalno'],
  // 29 Kasım: abstract (elle). ć yumuşak: nötr -e (moguće); -an kayan a: jasna, konkretna, apstraktna, slična.
  abstract_041: ['moguć', 'moguća', 'moguće'],
  abstract_042: ['nemoguć', 'nemoguća', 'nemoguće'],
  abstract_043: ['jasan', 'jasna', 'jasno'],
  abstract_044: ['konkretan', 'konkretna', 'konkretno'],
  abstract_045: ['apstraktan', 'apstraktna', 'apstraktno'],
  abstract_046: ['sličan', 'slična', 'slično'],
  // 29 Kasım: cooking (elle). kuvan a'sını korur (kuvana, istisna); -en ortaçlar a'sız; domaći nötr -e.
  cooking_039: ['kuvan', 'kuvana', 'kuvano'],
  cooking_040: ['pečen', 'pečena', 'pečeno'],
  cooking_041: ['pržen', 'pržena', 'prženo'],
  cooking_042: ['sirov', 'sirova', 'sirovo'],
  cooking_043: ['mlak', 'mlaka', 'mlako'],
  cooking_044: ['hrskav', 'hrskava', 'hrskavo'],
  cooking_045: ['domaći', 'domaća', 'domaće'],
  // 29 Kasım: shopping2 (elle). -an'da a düşer (povoljna, polovna, tesna); -en ortaçlarda a yok (snižena, ograničena).
  shopping2_035: ['snižen', 'snižena', 'sniženo'],
  shopping2_036: ['povoljan', 'povoljna', 'povoljno'],
  shopping2_037: ['polovan', 'polovna', 'polovno'],
  shopping2_038: ['tesan', 'tesna', 'tesno'],
  shopping2_039: ['kvalitetan', 'kvalitetna', 'kvalitetno'],
  shopping2_040: ['elegantan', 'elegantna', 'elegantno'],
  shopping2_041: ['ograničen', 'ograničena', 'ograničeno'],
  // 29 Kasım: internet (elle). -an'da a düşer (bežična, dostupna) ama zaključan ortaçtır, a kalır (zaključana); digitalni, mobilni -i'li.
  internet_037: ['bežičan', 'bežična', 'bežično'],
  internet_038: ['dostupan', 'dostupna', 'dostupno'],
  internet_039: ['zaključan', 'zaključana', 'zaključano'],
  internet_040: ['digitalni', 'digitalna', 'digitalno'],
  internet_041: ['mobilni', 'mobilna', 'mobilno'],
  // 30 Kasım: culture (elle). klasičan → klasična (kayan a); savremen -en; muzički, umetnički, kulturni, narodni -i'li (k değişmez: muzička).
  culture_044: ['muzički', 'muzička', 'muzičko'],
  culture_045: ['klasičan', 'klasična', 'klasično'],
  culture_046: ['savremen', 'savremena', 'savremeno'],
  culture_047: ['umetnički', 'umetnička', 'umetničko'],
  culture_048: ['kulturni', 'kulturna', 'kulturno'],
  culture_049: ['narodni', 'narodna', 'narodno'],
  // 30 Kasım: health2 (elle). hroničan → hronična, zarazan → zarazna, bolan → bolna (kayan a); zdravstveni -i'li.
  health2_044: ['hroničan', 'hronična', 'hronično'],
  health2_045: ['zarazan', 'zarazna', 'zarazno'],
  health2_046: ['bolan', 'bolna', 'bolno'],
  health2_047: ['zdravstveni', 'zdravstvena', 'zdravstveno'],
  // 30 Kasım: travel2 (elle). Dördü de -i'li: međunarodna, putna, planinska, primorska.
  travel2_040: ['međunarodni', 'međunarodna', 'međunarodno'],
  travel2_041: ['putni', 'putna', 'putno'],
  travel2_042: ['planinski', 'planinska', 'planinsko'],
  travel2_043: ['primorski', 'primorska', 'primorsko'],
  // 2 Aralık: body2 (elle). Beşi de kayan a'sız, düz ek: ćelava, kovrdžava, pegava, bradata, mišićava.
  body2_034: ['ćelav', 'ćelava', 'ćelavo'],
  body2_035: ['kovrdžav', 'kovrdžava', 'kovrdžavo'],
  body2_036: ['pegav', 'pegava', 'pegavo'],
  body2_037: ['bradat', 'bradata', 'bradato'],
  body2_038: ['mišićav', 'mišićava', 'mišićavo'],
  // 3 Aralık: feelings2 (elle). Kayan a: skromna, uporna, ambiciozna, pristojna, zahvalna, smešna, očajna; -en'liler düz; radoznao → radoznala (-o → -l-).
  feelings2_022: ['radoznao', 'radoznala', 'radoznalo'],
  feelings2_023: ['skroman', 'skromna', 'skromno'],
  feelings2_024: ['uporan', 'uporna', 'uporno'],
  feelings2_025: ['ambiciozan', 'ambiciozna', 'ambiciozno'],
  feelings2_026: ['pristojan', 'pristojna', 'pristojno'],
  feelings2_027: ['hvalisav', 'hvalisava', 'hvalisavo'],
  feelings2_028: ['škrt', 'škrta', 'škrto'],
  feelings2_029: ['zahvalan', 'zahvalna', 'zahvalno'],
  feelings2_030: ['osetljiv', 'osetljiva', 'osetljivo'],
  feelings2_031: ['smešan', 'smešna', 'smešno'],
  feelings2_032: ['strastven', 'strastvena', 'strastveno'],
  feelings2_033: ['razmažen', 'razmažena', 'razmaženo'],
  feelings2_034: ['samouveren', 'samouverena', 'samouvereno'],
  feelings2_035: ['sumnjičav', 'sumnjičava', 'sumnjičavo'],
  feelings2_036: ['očajan', 'očajna', 'očajno'],
  feelings2_037: ['glup', 'glupa', 'glupo'],
  // 3 Aralık: chores (elle). Kayan a: vlažna, mirisna; izgužvana, ispeglana (sıfat-fiil, a kalır).
  chores_028: ['lepljiv', 'lepljiva', 'lepljivo'],
  chores_029: ['blistav', 'blistava', 'blistavo'],
  chores_030: ['vlažan', 'vlažna', 'vlažno'],
  chores_031: ['prašnjav', 'prašnjava', 'prašnjavo'],
  chores_032: ['izgužvan', 'izgužvana', 'izgužvano'],
  chores_033: ['ispeglan', 'ispeglana', 'ispeglano'],
  chores_034: ['smrdljiv', 'smrdljiva', 'smrdljivo'],
  chores_035: ['mirisan', 'mirisna', 'mirisno'],
  // 3 Aralık: jobsearch (elle). Kayan a: iskusna, fleksibilna, kreativna, komunikativna; sıfat-fiiller a'yı korur: pouzdana, kvalifikovana, motivisana, organizovana.
  jobsearch_028: ['iskusan', 'iskusna', 'iskusno'],
  jobsearch_029: ['pouzdan', 'pouzdana', 'pouzdano'],
  jobsearch_030: ['kvalifikovan', 'kvalifikovana', 'kvalifikovano'],
  jobsearch_031: ['fleksibilan', 'fleksibilna', 'fleksibilno'],
  jobsearch_032: ['motivisan', 'motivisana', 'motivisano'],
  jobsearch_033: ['organizovan', 'organizovana', 'organizovano'],
  jobsearch_034: ['kreativan', 'kreativna', 'kreativno'],
  jobsearch_035: ['komunikativan', 'komunikativna', 'komunikativno'],
  // 3 Aralık: officialdom (elle). Kayan a: punoletna, nadležna; -i'liler belirli biçimden (nevažeća, nevažeće; strana); istekao → istekla.
  officialdom_026: ['nevažeći', 'nevažeća', 'nevažeće'],
  officialdom_027: ['overen', 'overena', 'overeno'],
  officialdom_028: ['istekao', 'istekla', 'isteklo'],
  officialdom_029: ['nepotpun', 'nepotpuna', 'nepotpuno'],
  officialdom_030: ['birokratski', 'birokratska', 'birokratsko'],
  officialdom_031: ['punoletan', 'punoletna', 'punoletno'],
  officialdom_032: ['nadležan', 'nadležna', 'nadležno'],
  officialdom_033: ['strani', 'strana', 'strano'],
  // 3 Aralık: city2 (elle). neravna (kayan a); zakrčena, osvetljena (-en düz); komunalna, stambena (-i).
  city2_030: ['komunalni', 'komunalna', 'komunalno'],
  city2_031: ['zakrčen', 'zakrčena', 'zakrčeno'],
  city2_032: ['osvetljen', 'osvetljena', 'osvetljeno'],
  city2_033: ['neravan', 'neravna', 'neravno'],
  city2_034: ['stambeni', 'stambena', 'stambeno'],
  // 3 Aralık: nature2 (elle). Kayan a: ravna, plitka, plodna; dubok düz (duboka); strm sesli harfsiz (strma).
  nature2_029: ['stenovit', 'stenovita', 'stenovito'],
  nature2_030: ['peskovit', 'peskovita', 'peskovito'],
  nature2_031: ['strm', 'strma', 'strmo'],
  nature2_032: ['ravan', 'ravna', 'ravno'],
  nature2_033: ['dubok', 'duboka', 'duboko'],
  nature2_034: ['plitak', 'plitka', 'plitko'],
  nature2_035: ['tropski', 'tropska', 'tropsko'],
  nature2_036: ['plodan', 'plodna', 'plodno'],
  nature2_037: ['šumovit', 'šumovita', 'šumovito'],
  // 3 Aralık: hobbies (elle). Kayan a: zabavna, spretna; šahovski, amaterski, omiljeni belirli -i.
  hobbies_038: ['šahovski', 'šahovska', 'šahovsko'],
  hobbies_039: ['amaterski', 'amaterska', 'amatersko'],
  hobbies_040: ['omiljeni', 'omiljena', 'omiljeno'],
  hobbies_041: ['zabavan', 'zabavna', 'zabavno'],
  hobbies_042: ['spretan', 'spretna', 'spretno'],
  // 3 Aralık: family2 (elle). Belirli -i: porodični, stariji, mlađi, pokojni; j / đ yumuşak → nötr -e (starije, mlađe).
  family2_038: ['porodični', 'porodična', 'porodično'],
  family2_039: ['usvojen', 'usvojena', 'usvojeno'],
  family2_040: ['stariji', 'starija', 'starije'],
  family2_041: ['mlađi', 'mlađa', 'mlađe'],
  family2_042: ['pokojni', 'pokojna', 'pokojno'],
  // 3 Aralık: home2 (elle). pokvaren -en (kayan a yok: *pokvarna), vodootporan kayan a; električni, metalni belirli -i.
  home2_036: ['pokvaren', 'pokvarena', 'pokvareno'],
  home2_037: ['labav', 'labava', 'labavo'],
  home2_038: ['vodootporan', 'vodootporna', 'vodootporno'],
  home2_039: ['električni', 'električna', 'električno'],
  home2_040: ['metalni', 'metalna', 'metalno'],
  // 3 Aralık: food3 (elle). mastan → masna, masno (t düşer).
  food3_023: ['dimljen', 'dimljena', 'dimljeno'],
  food3_024: ['mastan', 'masna', 'masno'],
  food3_025: ['začinjen', 'začinjena', 'začinjeno'],
  // 8 Aralık: comparison (elle).
  comparison_051: ['dalek', 'daleka', 'daleko'],
  comparison_052: ['blizak', 'bliska', 'blisko'],
  comparison_053: ['redak', 'retka', 'retko'],
  comparison_054: ['čest', 'česta', 'često'],
  comparison_055: ['gust', 'gusta', 'gusto'],
  comparison_056: ['drag', 'draga', 'drago'],
  comparison_057: ['strog', 'stroga', 'strogo'],
  comparison_058: ['krupan', 'krupna', 'krupno'],
  comparison_059: ['sitan', 'sitna', 'sitno'],
  comparison_060: ['gladak', 'glatka', 'glatko'],
};

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

describe('sıfat uyumu', () => {
  describe('doğruluk tablosu', () => {
    it('sıfat sayılan her kelime tabloda, tablodaki her kelime sıfat', () => {
      expect([...ADJECTIVE_IDS].sort()).toEqual(Object.keys(TRUTH).sort());
    });

    it.each(Object.entries(TRUTH))('%s üç biçimi doğru verir', (id, [m, f, n]) => {
      const word = byId.get(id)!;
      expect(getAdjectiveForms(id, word.serbian)).toEqual({ m, f, n });
    });

    it('sıfatların çoğu kuraldan, istisnalar elle listede; sonradan gelen svečan, kuvan, zaključan, radoznao, izgužvan, ispeglan, dört iş sıfatı, istekao ve mastan da istisna', () => {
      expect(ADJECTIVE_EXCEPTION_IDS.sort()).toEqual([
        'adjectives_009', // topao
        'adjectives_012', // težak
        'adjectives_023', // beo
        'celebrations_041', // svečan → svečana
        'chores_032', // izgužvan → izgužvana (3 Aralık)
        'chores_033', // ispeglan → ispeglana
        'comparison_052', // blizak → bliska (8 Aralık)
        'comparison_053', // redak → retka
        'comparison_060', // gladak → glatka
        'cooking_039', // kuvan → kuvana
        'descriptions_004', // prostran → prostrana
        'descriptions_037', // odrastao → odrasla
        'descriptions_038', // veseo → vesela
        'descriptions_043', // radostan → radosna
        'descriptions_046', // okrugao → okrugla
        'descriptions_047', // ceo → cela
        'descriptions_049', // koristan → korisna
        'feelings2_022', // radoznao → radoznala (3 Aralık)
        'feelings_024', // razočaran → razočarana
        'feelings_032', // pospan → pospana
        'food3_024', // mastan → masna (3 Aralık, radostan → radosna gibi)
        'internet_039', // zaključan → zaključana
        'jobsearch_029', // pouzdan → pouzdana (3 Aralık)
        'jobsearch_030', // kvalifikovan → kvalifikovana
        'jobsearch_032', // motivisan → motivisana
        'jobsearch_033', // organizovan → organizovana
        'officialdom_028', // istekao → istekla (3 Aralık)
        'qualities_002', // nizak → niska
        'qualities_006', // uzak → uska
        'qualities_007', // debeo
        'qualities_037', // sladak → slatka
        'qualities_038', // kiseo
        'qualities_049', // svetao
      ]);
      // İstisnasız kural bu üçünde gerçekten yanılıyor (gereksiz istisna yok).
      for (const id of ADJECTIVE_EXCEPTION_IDS) {
        const word = byId.get(id)!;
        expect(agreeAdjective(word.serbian).f).not.toBe(TRUTH[id][1]);
      }
    });

    it('Boja (renk) isimdir, sıfat değil', () => {
      expect(isAdjective('adjectives_019')).toBe(false);
      expect(getNounGender('adjectives_019', 'Boja', 'adjectives')?.gender).toBe('f');
    });
  });

  describe('kural', () => {
    it('kayan a yalnızca iki heceli -an/-ar/-ak sıfatta düşer', () => {
      expect(adjectiveStem('Dobar')).toBe('dobr');
      expect(adjectiveStem('Srećan')).toBe('srećn');
      expect(adjectiveStem('Star')).toBe('star'); // tek hece: str olmaz
      expect(adjectiveStem('Lak')).toBe('lak');
    });

    it('palatal gövdeden sonra nötr -e', () => {
      expect(agreeAdjective('Loš').n).toBe('loše');
      expect(agreeAdjective('Nov').n).toBe('novo');
    });

    it('öbek ismin cinsiyetini kullanır', () => {
      const forms = agreeAdjective('Crven');
      expect(adjectivePhrase(forms, 'f', 'Jakna')).toBe('crvena jakna');
      expect(adjectivePhrase(forms, 'n', 'Vino')).toBe('crveno vino');
    });
  });

  describe('soru üretimi', () => {
    const adjectives = INITIAL_VOCABULARY.filter((word) => isAdjective(word.id));
    const collect = (runs: number) => {
      const questions: QuizQuestion[] = [];
      for (let i = 0; i < runs; i++) {
        for (const group of generateQuizGroups(adjectives, buildQuizOptions(adjectives, 'latin', { language: 'tr' }))) {
          questions.push(...group.questions.filter((q) => q.type === 'adjective'));
        }
      }
      return questions;
    };
    const questions = collect(150);

    it('sıfat kategorisi quizinde sıfat sorusu çıkar', () => {
      expect(questions.length).toBeGreaterThan(0);
    });

    it('doğru cevap ismin GERÇEK cinsiyetine uyan biçimdir (deda eril, auto eril)', () => {
      for (const q of questions) {
        const nounText = (q.contextSentence ?? '').replace('___ ', '');
        const nounWord = INITIAL_VOCABULARY.find((word) => word.serbian.toLowerCase() === nounText && getNounGender(word.id, word.serbian, word.category));
        expect(nounWord).toBeDefined();
        const gender = getNounGender(nounWord!.id, nounWord!.serbian, nounWord!.category)!.gender;
        const [m, f, n] = TRUTH[q.word.id];
        expect(q.correctAnswer).toBe({ m, f, n }[gender]);
        expect([...q.options].sort()).toEqual([m, f, n].sort());
      }
    });

    it('duygu sıfatı kişiyle, hız sıfatı taşıt/aletle eşleşir', () => {
      const nounOf = (q: QuizQuestion) => (q.contextSentence ?? '').replace('___ ', '');
      const family = new Set(INITIAL_VOCABULARY.filter((word) => word.category === 'family').map((word) => word.serbian.toLowerCase()));
      for (const q of questions.filter((item) => ['adjectives_015', 'adjectives_016', 'adjectives_017', 'adjectives_018'].includes(item.word.id))) {
        expect(family.has(nounOf(q))).toBe(true);
      }
      for (const q of questions.filter((item) => item.word.id === 'adjectives_013')) {
        expect(['autobus', 'voz', 'auto', 'telefon', 'kompjuter', 'televizor', 'frižider', 'tramvaj', 'taksi', 'bicikl', 'avion', 'brod', 'laptop', 'štampač', 'kamion', 'motor', 'vozilo', 'trolejbus']).toContain(nounOf(q));
      }
    });

    it('tat sıfatı yiyecekle, ses sıfatı taşıt/aletle, boyut sıfatı eşya/kıyafetle eşleşir', () => {
      const nounOf = (q: QuizQuestion) => (q.contextSentence ?? '').replace('___ ', '');
      // Eşsesliler var ("sto": masa / yüz), o yüzden aynı yazılışlı kelimelerden biri uymalı.
      const candidates = (q: QuizQuestion) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === nounOf(q));
      const inCategory = (q: QuizQuestion, categories: string[]) => candidates(q).some((word) => categories.includes(word.category));
      const tasted = questions.filter((q) => ['qualities_037', 'qualities_038', 'qualities_039', 'qualities_040', 'qualities_041'].includes(q.word.id));
      const sounded = questions.filter((q) => ['qualities_033', 'qualities_034'].includes(q.word.id));
      const sized = questions.filter((q) => ['qualities_001', 'qualities_006', 'qualities_007'].includes(q.word.id));
      expect(tasted.length + sounded.length + sized.length).toBeGreaterThan(0);
      for (const q of tasted) expect(inCategory(q, ['food', 'produce'])).toBe(true);
      for (const q of sounded) {
        expect(candidates(q).some((word) => word.tags.includes('transport') || word.tags.includes('technology'))).toBe(true);
      }
      for (const q of sized) expect(inCategory(q, ['objects', 'body'])).toBe(true);
    });

    it('çoğul isimle soru kurulmaz (cipele, vrata, roditelji)', () => {
      const nouns = new Set(questions.map((q) => (q.contextSentence ?? '').replace('___ ', '')));
      for (const plural of ['cipele', 'vrata', 'naočare', 'roditelji', 'pantalone', 'usta']) {
        expect(nouns.has(plural)).toBe(false);
      }
    });

    it('konu testinde düzensiz sıfatlardan en az ikisi sorulur', () => {
      for (let run = 0; run < 20; run++) {
        const asked = generateGrammarQuiz('Adjective', { language: 'tr' }).map((group) => group.questions[0].word.id);
        expect(asked.filter((id) => ADJECTIVE_EXCEPTION_IDS.includes(id)).length).toBeGreaterThanOrEqual(2);
      }
    });
  });
});

describe('education sıfatlarının elle seçilmiş isimleri (28 Kasım)', () => {
  // Bağımsız tablo: her sıfatın yalnızca okula yakışan öbekleri, elle yazıldı.
  const PHRASES: Record<string, string[]> = {
    education_039: ['odlična ocena', 'odličan rezultat', 'odličan prosek', 'odličan esej'],
    education_040: ['obavezan predmet', 'obavezna lektira', 'obavezno predavanje'],
    education_041: ['izborni predmet', 'izborno predavanje'],
    education_042: ['pismeni ispit', 'pismeni zadatak', 'pismeni kolokvijum'],
    education_043: ['usmeni ispit', 'usmeni kolokvijum'],
    education_044: ['školska godina', 'školska torba', 'školski raspust', 'školsko dvorište'],
    education_045: ['studentska menza', 'studentska stipendija', 'studentski život', 'studentski indeks'],
  };
  const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

  it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
    const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
    const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
      const noun = vocabulary.get(nounId)!;
      const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
      return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
    });
    expect(built).toEqual(phrases);
  });
});

describe('media sıfatlarının elle seçilmiş isimleri (28 Kasım)', () => {
  // Bağımsız tablo: her sıfatın yalnızca medyaya ve kamuya yakışan öbekleri, elle yazıldı.
  const PHRASES: Record<string, string[]> = {
    media_041: ['popularna pesma', 'popularan film', 'popularna serija', 'popularan kviz'],
    media_042: ['aktuelna vest', 'aktuelan problem', 'aktuelan članak'],
    media_043: ['lokalni radio', 'lokalna vest', 'lokalna pijaca', 'lokalni kanal'],
    media_044: ['svetski jezik', 'svetski grad', 'svetski skandal', 'svetska štampa'],
    media_045: ['javni park', 'javni toalet', 'javna biblioteka', 'javni prevoz'],
    media_046: ['zvaničan jezik', 'zvaničan sajt', 'zvaničan izvor', 'zvanična objava'],
  };
  const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

  it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
    const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
    const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
      const noun = vocabulary.get(nounId)!;
      const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
      return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
    });
    expect(built).toEqual(phrases);
  });
});

describe('relationships sıfatlarının elle seçilmiş isimleri (28 Kasım)', () => {
  // Bağımsız tablo: her sıfatın yalnızca doğal öbekleri, elle yazıldı.
  const PHRASES: Record<string, string[]> = {
    relationships_041: ['veran muž', 'verna žena', 'veran prijatelj', 'verna prijateljica'],
    relationships_042: ['gruba majka', 'grub otac', 'grub brat', 'gruba sestra', 'grub sin', 'gruba ćerka', 'grub muž', 'gruba žena', 'grub prijatelj', 'gruba prijateljica'],
    relationships_043: ['sebična majka', 'sebičan otac', 'sebičan brat', 'sebična sestra', 'sebičan sin', 'sebična ćerka', 'sebičan muž', 'sebična žena', 'sebična baka', 'sebičan deda', 'sebičan prijatelj', 'sebična prijateljica', 'sebično dete'],
    relationships_044: ['nežna majka', 'nežan otac', 'nežan muž', 'nežna žena', 'nežna baka', 'nežan deda'],
    relationships_045: ['razvedena majka', 'razveden otac', 'razveden brat', 'razvedena sestra', 'razveden prijatelj', 'razvedena prijateljica'],
    relationships_046: ['zajednička kuhinja', 'zajednički stan', 'zajedničko kupatilo', 'zajednički cilj', 'zajednički život'],
    relationships_047: ['ljubavno pismo', 'ljubavni film', 'ljubavna pesma', 'ljubavna poruka', 'ljubavni život'],
  };
  const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

  it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
    const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
    const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
      const noun = vocabulary.get(nounId)!;
      const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
      return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
    });
    expect(built).toEqual(phrases);
  });
});

describe('sport sıfatlarının elle seçilmiş isimleri (28 Kasım)', () => {
  // Bağımsız tablo: her sıfatın yalnızca doğal öbekleri, elle yazıldı.
  const PHRASES: Record<string, string[]> = {
    sport_041: ['sportska torba', 'sportska odeća', 'sportska patika', 'sportski kanal', 'sportski teren'],
    sport_042: ['fizička vežba', 'fizička snaga', 'fizički posao', 'fizičko zdravlje', 'fizička kondicija'],
    sport_043: ['aktivna majka', 'aktivan otac', 'aktivan brat', 'aktivna sestra', 'aktivan sin', 'aktivna ćerka', 'aktivan muž', 'aktivna žena', 'aktivna baka', 'aktivan deda', 'aktivan prijatelj', 'aktivna prijateljica', 'aktivno dete'],
    sport_044: ['izdržljiv igrač', 'izdržljiv sportista', 'izdržljiv šampion', 'izdržljiv brat', 'izdržljiva sestra'],
    sport_045: ['olimpijski bazen', 'olimpijska medalja', 'olimpijski šampion', 'olimpijski rekord'],
    sport_046: ['timski sport', 'timska igra', 'timski trening'],
    sport_047: ['nerešen rezultat', 'nerešena utakmica', 'nerešen problem'],
  };
  const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

  it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
    const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
    const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
      const noun = vocabulary.get(nounId)!;
      const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
      return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
    });
    expect(built).toEqual(phrases);
  });
});

describe('environment sıfatlarının elle seçilmiş isimleri (28 Kasım)', () => {
  // Bağımsız tablo: her sıfatın yalnızca doğal öbekleri, elle yazıldı.
  const PHRASES: Record<string, string[]> = {
    environment_041: ['ekološki problem', 'ekološka kesa', 'ekološka hrana'],
    environment_042: ['zagađen vazduh', 'zagađena voda', 'zagađena reka', 'zagađen grad', 'zagađeno more', 'zagađeno jezero'],
    environment_043: ['organski otpad', 'organska hrana', 'organsko voće', 'organsko povrće', 'organsko mleko'],
    environment_044: ['obnovljiva energija', 'obnovljiv izvor'],
    environment_045: ['prirodan sok', 'prirodna hrana', 'prirodno sredstvo'],
    environment_046: ['divlja životinja', 'divlji konj', 'divlja mačka', 'divlje cveće'],
    environment_047: ['zaštićena vrsta', 'zaštićena životinja', 'zaštićena šuma', 'zaštićena biljka'],
  };
  const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

  it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
    const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
    const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
      const noun = vocabulary.get(nounId)!;
      const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
      return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
    });
    expect(built).toEqual(phrases);
  });
});

describe('celebrations sıfatlarının elle seçilmiş isimleri (29 Kasım)', () => {
  // Bağımsız tablo: her sıfatın yalnızca doğal öbekleri, elle yazıldı.
  const PHRASES: Record<string, string[]> = {
    celebrations_041: ['svečana večera', 'svečan ručak', 'svečana haljina', 'svečano odelo', 'svečan doček', 'svečana atmosfera'],
    celebrations_042: ['božićni poklon', 'božićna pesma', 'božićni ukras', 'božićna večera', 'božićni post'],
    celebrations_043: ['uskršnje jaje', 'uskršnji ručak', 'uskršnji post'],
    celebrations_044: ['novogodišnja žurka', 'novogodišnji poklon', 'novogodišnja čestitka', 'novogodišnji vatromet', 'novogodišnji doček'],
    celebrations_045: ['rođendanska torta', 'rođendanski poklon', 'rođendanska žurka', 'rođendanska čestitka', 'rođendanska sveća'],
    celebrations_046: ['tradicionalna nošnja', 'tradicionalno jelo', 'tradicionalna muzika', 'tradicionalan običaj', 'tradicionalan ples', 'tradicionalna kuhinja'],
  };
  const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

  it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
    const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
    const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
      const noun = vocabulary.get(nounId)!;
      const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
      return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
    });
    expect(built).toEqual(phrases);
  });
});

describe('abstract sıfatlarının elle seçilmiş isimleri (29 Kasım)', () => {
  // Bağımsız tablo: her sıfatın yalnızca doğal öbekleri, elle yazıldı.
  const PHRASES: Record<string, string[]> = {
    abstract_041: ['moguće rešenje', 'moguća opasnost', 'moguć rizik'],
    abstract_042: ['nemoguć zadatak', 'nemoguća situacija', 'nemoguć cilj'],
    abstract_043: ['jasan odgovor', 'jasno pitanje', 'jasna ideja', 'jasan plan', 'jasna razlika'],
    abstract_044: ['konkretan primer', 'konkretan plan', 'konkretno pitanje', 'konkretan dokaz', 'konkretno rešenje'],
    abstract_045: ['apstraktan pojam', 'apstraktna ideja', 'apstraktna teorija'],
    abstract_046: ['sličan problem', 'slična situacija', 'slično mišljenje', 'slična ideja'],
  };
  const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

  it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
    const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
    const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
      const noun = vocabulary.get(nounId)!;
      const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
      return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
    });
    expect(built).toEqual(phrases);
  });
});

describe('sıra sayıları (30 Kasım)', () => {
  const nouns = (id: string) =>
    (adjectiveNounIds(id) ?? []).map((nounId) => INITIAL_VOCABULARY.find((word) => word.id === nounId)?.serbian).sort();
  // Elle: gün, hafta, ay, yıl, soru, kat, ders, görev her sırayla; razred yalnızca 1-8 (ilkokul), čas 1-7 (okul günü).
  const COMMON = ['Dan', 'Godina', 'Lekcija', 'Mesec', 'Nedelja', 'Pitanje', 'Sprat', 'Zadatak'];

  it('isim listeleri elle beklenenle aynı', () => {
    expect(nouns('counting_021')).toEqual([...COMMON, 'Razred', 'Čas'].sort());
    expect(nouns('counting_027')).toEqual([...COMMON, 'Razred', 'Čas'].sort());
    expect(nouns('counting_028')).toEqual([...COMMON, 'Razred'].sort());
    expect(nouns('counting_029')).toEqual([...COMMON].sort());
    expect(nouns('counting_030')).toEqual([...COMMON].sort());
  });

  it('on sıra sayısı da sıfat; sıfat dersinden (u9) sonra gelen 18. ünitenin derslerinde', () => {
    for (let n = 21; n <= 30; n++) expect(isAdjective(`counting_0${n}`)).toBe(true);
  });
});
