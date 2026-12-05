import {
  PARTICIPLE_EXCEPTION_IDS,
  buildPastTenseTable,
  getParticiple,
  isParticipleIrregular,
  pastTensePhrase,
} from '@utils/pastTense';
import { CONJUGATIONS } from '@data/conjugationData';

/**
 * Bağımsız doğruluk tablosu: 140 fiilin GERÇEK eril/dişil tekil ortacı.
 * Kuraldan türetilmedi, dil bilgisinden yazıldı — testin değeri burada.
 */
const TRUTH: Record<string, { mSg: string; fSg: string }> = {
  verbs_001: { mSg: 'bio', fSg: 'bila' },
  verbs_002: { mSg: 'imao', fSg: 'imala' },
  verbs_003: { mSg: 'išao', fSg: 'išla' },
  verbs_004: { mSg: 'jeo', fSg: 'jela' },
  verbs_005: { mSg: 'pio', fSg: 'pila' },
  verbs_006: { mSg: 'spavao', fSg: 'spavala' },
  verbs_007: { mSg: 'radio', fSg: 'radila' },
  verbs_008: { mSg: 'živeo', fSg: 'živela' },
  verbs_009: { mSg: 'voleo', fSg: 'volela' },
  verbs_010: { mSg: 'znao', fSg: 'znala' },
  verbs_011: { mSg: 'razumeo', fSg: 'razumela' },
  verbs_012: { mSg: 'govorio', fSg: 'govorila' },
  verbs_013: { mSg: 'učio', fSg: 'učila' },
  verbs_014: { mSg: 'čitao', fSg: 'čitala' },
  verbs_015: { mSg: 'pisao', fSg: 'pisala' },
  verbs_016: { mSg: 'video', fSg: 'videla' },
  verbs_017: { mSg: 'slušao', fSg: 'slušala' },
  verbs_018: { mSg: 'gledao', fSg: 'gledala' },
  verbs_019: { mSg: 'kupovao', fSg: 'kupovala' },
  verbs_020: { mSg: 'igrao se', fSg: 'igrala se' },
  verbs_021: { mSg: 'došao', fSg: 'došla' },
  verbs_022: { mSg: 'video se', fSg: 'videla se' },
  verbs_023: { mSg: 'želeo', fSg: 'želela' },
  verbs_024: { mSg: 'mogao', fSg: 'mogla' },
  verbs_025: { mSg: 'pravio', fSg: 'pravila' },
  verbs_026: { mSg: 'hteo', fSg: 'htela' },
  verbs_027: { mSg: 'morao', fSg: 'morala' },
  verbs_028: { mSg: 'rekao', fSg: 'rekla' },
  verbs_029: { mSg: 'dao', fSg: 'dala' },
  verbs_030: { mSg: 'uzeo', fSg: 'uzela' },
  verbs_031: { mSg: 'pitao', fSg: 'pitala' },
  verbs_032: { mSg: 'čekao', fSg: 'čekala' },
  verbs_033: { mSg: 'mislio', fSg: 'mislila' },
  verbs_034: { mSg: 'putovao', fSg: 'putovala' },
  verbs_035: { mSg: 'otvorio', fSg: 'otvorila' },
  verbs_036: { mSg: 'zatvorio', fSg: 'zatvorila' },
  verbs_037: { mSg: 'sedeo', fSg: 'sedela' },
  verbs_038: { mSg: 'stajao', fSg: 'stajala' },
  verbs_039: { mSg: 'kuvao', fSg: 'kuvala' },
  verbs_040: { mSg: 'plivao', fSg: 'plivala' },
  verbs_041: { mSg: 'ležao', fSg: 'ležala' },
  actions_001: { mSg: 'trčao', fSg: 'trčala' },
  actions_002: { mSg: 'hodao', fSg: 'hodala' },
  actions_003: { mSg: 'šetao', fSg: 'šetala' },
  actions_004: { mSg: 'vozio', fSg: 'vozila' },
  actions_005: { mSg: 'leteo', fSg: 'letela' },
  actions_006: { mSg: 'ustajao', fSg: 'ustajala' },
  actions_007: { mSg: 'oblačio se', fSg: 'oblačila se' },
  actions_008: { mSg: 'tuširao se', fSg: 'tuširala se' },
  actions_009: { mSg: 'prao', fSg: 'prala' },
  actions_010: { mSg: 'čistio', fSg: 'čistila' },
  actions_011: { mSg: 'pomagao', fSg: 'pomagala' },
  actions_012: { mSg: 'plaćao', fSg: 'plaćala' },
  actions_013: { mSg: 'prodavao', fSg: 'prodavala' },
  actions_014: { mSg: 'nosio', fSg: 'nosila' },
  actions_015: { mSg: 'tražio', fSg: 'tražila' },
  actions_016: { mSg: 'našao', fSg: 'našla' },
  actions_017: { mSg: 'izgubio', fSg: 'izgubila' },
  actions_018: { mSg: 'zvao', fSg: 'zvala' },
  actions_019: { mSg: 'odgovorio', fSg: 'odgovorila' },
  actions_020: { mSg: 'objasnio', fSg: 'objasnila' },
  actions_021: { mSg: 'počeo', fSg: 'počela' },
  actions_022: { mSg: 'završio', fSg: 'završila' },
  actions_023: { mSg: 'pevao', fSg: 'pevala' },
  actions_024: { mSg: 'plesao', fSg: 'plesala' },
  actions_025: { mSg: 'crtao', fSg: 'crtala' },
  actions_026: { mSg: 'svirao', fSg: 'svirala' },
  actions_027: { mSg: 'odmarao se', fSg: 'odmarala se' },
  actions_028: { mSg: 'budio se', fSg: 'budila se' },
  actions_029: { mSg: 'ostao', fSg: 'ostala' },
  actions_030: { mSg: 'vratio se', fSg: 'vratila se' },
  actions_031: { mSg: 'ušao', fSg: 'ušla' },
  actions_032: { mSg: 'izašao', fSg: 'izašla' },
  actions_033: { mSg: 'otišao', fSg: 'otišla' },
  actions_034: { mSg: 'poslao', fSg: 'poslala' },
  actions_035: { mSg: 'dobio', fSg: 'dobila' },
  actions_036: { mSg: 'koristio', fSg: 'koristila' },
  actions_037: { mSg: 'pokazao', fSg: 'pokazala' },
  actions_038: { mSg: 'zaboravio', fSg: 'zaboravila' },
  actions_039: { mSg: 'sećao se', fSg: 'sećala se' },
  actions_040: { mSg: 'upoznao', fSg: 'upoznala' },
  actions_041: { mSg: 'smejao se', fSg: 'smejala se' },
  actions_042: { mSg: 'plakao', fSg: 'plakala' },
  actions_043: { mSg: 'nadao se', fSg: 'nadala se' },
  actions_044: { mSg: 'verovao', fSg: 'verovala' },
  actions_045: { mSg: 'osećao se', fSg: 'osećala se' },
  actions_046: { mSg: 'vežbao', fSg: 'vežbala' },
  actions_047: { mSg: 'studirao', fSg: 'studirala' },
  actions_048: { mSg: 'doručkovao', fSg: 'doručkovala' },
  actions_049: { mSg: 'ručao', fSg: 'ručala' },
  actions_050: { mSg: 'večerao', fSg: 'večerala' },
  actions_051: { mSg: 'birao', fSg: 'birala' },
  actions_052: { mSg: 'doneo', fSg: 'donela' },
  actions_053: { mSg: 'brinuo se', fSg: 'brinula se' },
  actions_054: { mSg: 'ponavljao', fSg: 'ponavljala' },
  actions_055: { mSg: 'prevodio', fSg: 'prevodila' },
  actions_056: { mSg: 'užinao', fSg: 'užinala' },
  moreverbs_001: { mSg: 'zavisio', fSg: 'zavisila' },
  moreverbs_002: { mSg: 'poželeo', fSg: 'poželela' },
  moreverbs_003: { mSg: 'posetio', fSg: 'posetila' },
  moreverbs_004: { mSg: 'odlučio', fSg: 'odlučila' },
  moreverbs_005: { mSg: 'uspeo', fSg: 'uspela' },
  moreverbs_006: { mSg: 'nastavio', fSg: 'nastavila' },
  moreverbs_007: { mSg: 'slavio', fSg: 'slavila' },
  moreverbs_008: { mSg: 'čestitao', fSg: 'čestitala' },
  moreverbs_009: { mSg: 'venčao se', fSg: 'venčala se' },
  moreverbs_010: { mSg: 'selio se', fSg: 'selila se' },
  moreverbs_011: { mSg: 'iznajmio', fSg: 'iznajmila' },
  moreverbs_012: { mSg: 'spremao', fSg: 'spremala' },
  moreverbs_013: { mSg: 'usisavao', fSg: 'usisavala' },
  moreverbs_014: { mSg: 'peglao', fSg: 'peglala' },
  moreverbs_015: { mSg: 'brisao', fSg: 'brisala' },
  moreverbs_016: { mSg: 'ložio', fSg: 'ložila' },
  moreverbs_017: { mSg: 'upalio', fSg: 'upalila' },
  moreverbs_018: { mSg: 'ugasio', fSg: 'ugasila' },
  moreverbs_019: { mSg: 'uključio', fSg: 'uključila' },
  moreverbs_020: { mSg: 'isključio', fSg: 'isključila' },
  moreverbs_021: { mSg: 'popravio', fSg: 'popravila' },
  moreverbs_022: { mSg: 'okačio', fSg: 'okačila' },
  moreverbs_023: { mSg: 'stavio', fSg: 'stavila' },
  moreverbs_024: { mSg: 'zalivao', fSg: 'zalivala' },
  moreverbs_025: { mSg: 'sušio', fSg: 'sušila' },
  moreverbs_026: { mSg: 'grejao', fSg: 'grejala' },
  moreverbs_027: { mSg: 'kupao se', fSg: 'kupala se' },
  moreverbs_028: { mSg: 'sanjao', fSg: 'sanjala' },
  moreverbs_029: { mSg: 'planirao', fSg: 'planirala' },
  moreverbs_030: { mSg: 'rešio', fSg: 'rešila' },
  moreverbs_031: { mSg: 'pogrešio', fSg: 'pogrešila' },
  moreverbs_032: { mSg: 'promenio', fSg: 'promenila' },
  moreverbs_033: { mSg: 'menjao', fSg: 'menjala' },
  moreverbs_034: { mSg: 'izabrao', fSg: 'izabrala' },
  moreverbs_035: { mSg: 'primetio', fSg: 'primetila' },
  moreverbs_036: { mSg: 'ponovio', fSg: 'ponovila' },
  moreverbs_037: { mSg: 'probao', fSg: 'probala' },
  moreverbs_038: { mSg: 'pokušao', fSg: 'pokušala' },
  moreverbs_039: { mSg: 'desio se', fSg: 'desila se' },
  moreverbs_040: { mSg: 'trebao', fSg: 'trebala' },
  moreverbs_041: { mSg: 'sviđao se', fSg: 'sviđala se' },
  moreverbs_042: { mSg: 'dopadao se', fSg: 'dopadala se' },
  moreverbs_043: { mSg: 'nedostajao', fSg: 'nedostajala' },
  moreverbs_044: { mSg: 'kasnio', fSg: 'kasnila' },
  moreverbs_045: { mSg: 'žurio', fSg: 'žurila' },
  moreverbs_046: { mSg: 'bojao se', fSg: 'bojala se' },
  moreverbs_047: { mSg: 'brinuo', fSg: 'brinula' },
  moreverbs_048: { mSg: 'ljutio se', fSg: 'ljutila se' },
  moreverbs_049: { mSg: 'zvonio', fSg: 'zvonila' },
  moreverbs_050: { mSg: 'kucao', fSg: 'kucala' },
  moreverbs_051: { mSg: 'odustao', fSg: 'odustala' },
  moreverbs_052: { mSg: 'pozvao', fSg: 'pozvala' },
  moreverbs_053: { mSg: 'dočekao', fSg: 'dočekala' },
  // 25 Kasım: errands fiilleri.
  errands_034: { mSg: 'platio', fSg: 'platila' },
  errands_035: { mSg: 'potpisao', fSg: 'potpisala' },
  errands_036: { mSg: 'popunio', fSg: 'popunila' },
  errands_037: { mSg: 'predao', fSg: 'predala' },
  errands_038: { mSg: 'vratio', fSg: 'vratila' },
  errands_039: { mSg: 'zakazao', fSg: 'zakazala' },
  errands_040: { mSg: 'overio', fSg: 'overila' },
  errands_041: { mSg: 'primio', fSg: 'primila' },
  errands_042: { mSg: 'uplatio', fSg: 'uplatila' },
  errands_043: { mSg: 'štampao', fSg: 'štampala' },
  errands_044: { mSg: 'kopirao', fSg: 'kopirala' },
  errands_045: { mSg: 'proverio', fSg: 'proverila' },
  errands_061: { mSg: 'produžio', fSg: 'produžila' },
  errands_062: { mSg: 'skenirao', fSg: 'skenirala' },
  // 26 Kasım: feelings fiilleri.
  feelings_036: { mSg: 'radovao se', fSg: 'radovala se' },
  feelings_037: { mSg: 'mrzeo', fSg: 'mrzela' },
  feelings_038: { mSg: 'grlio', fSg: 'grlila' },
  feelings_039: { mSg: 'ljubio', fSg: 'ljubila' },
  feelings_040: { mSg: 'smirio se', fSg: 'smirila se' },
  feelings_041: { mSg: 'iznenadio', fSg: 'iznenadila' },
  feelings_042: { mSg: 'oprostio', fSg: 'oprostila' },
  feelings_043: { mSg: 'izvinio se', fSg: 'izvinila se' },
  feelings_044: { mSg: 'obradovao', fSg: 'obradovala' },
  feelings_045: { mSg: 'plašio se', fSg: 'plašila se' },
  feelings_046: { mSg: 'stideo se', fSg: 'stidela se' },
  feelings_047: { mSg: 'tešio', fSg: 'tešila' },
  feelings_061: { mSg: 'mazio', fSg: 'mazila' },
  feelings_064: { mSg: 'zahvalio se', fSg: 'zahvalila se' },
  // 26 Kasım: directions fiilleri (elle; -ći fiilleri -šao / -šla, stići → stigao).
  directions_022: { mSg: 'skrenuo', fSg: 'skrenula' },
  directions_023: { mSg: 'preseo', fSg: 'presela' },
  directions_024: { mSg: 'prešao', fSg: 'prešla' },
  directions_025: { mSg: 'prošao', fSg: 'prošla' },
  directions_026: { mSg: 'izgubio se', fSg: 'izgubila se' },
  directions_027: { mSg: 'stao', fSg: 'stala' },
  directions_028: { mSg: 'sišao', fSg: 'sišla' },
  directions_029: { mSg: 'stigao', fSg: 'stigla' },
  directions_030: { mSg: 'okrenuo se', fSg: 'okrenula se' },
  directions_031: { mSg: 'odveo', fSg: 'odvela' },
  directions_032: { mSg: 'pratio', fSg: 'pratila' },
  directions_033: { mSg: 'nalazio se', fSg: 'nalazila se' },
  directions_034: { mSg: 'pešačio', fSg: 'pešačila' },
  directions_035: { mSg: 'propustio', fSg: 'propustila' },
  directions_036: { mSg: 'uhvatio', fSg: 'uhvatila' },
  // 26 Kasım: routine fiilleri (elle; leći → legao, gövde -g-).
  routine_015: { mSg: 'probudio', fSg: 'probudila' },
  routine_016: { mSg: 'odspavao', fSg: 'odspavala' },
  routine_017: { mSg: 'umivao se', fSg: 'umivala se' },
  routine_018: { mSg: 'spremao se', fSg: 'spremala se' },
  routine_019: { mSg: 'svlačio se', fSg: 'svlačila se' },
  routine_020: { mSg: 'češljao se', fSg: 'češljala se' },
  routine_021: { mSg: 'brijao se', fSg: 'brijala se' },
  routine_022: { mSg: 'šminkao se', fSg: 'šminkala se' },
  routine_023: { mSg: 'legao', fSg: 'legla' },
  routine_024: { mSg: 'zaspao', fSg: 'zaspala' },
  routine_025: { mSg: 'nameštao', fSg: 'nameštala' },
  routine_026: { mSg: 'hranio', fSg: 'hranila' },
  routine_027: { mSg: 'izlazio', fSg: 'izlazila' },
  routine_028: { mSg: 'podesio', fSg: 'podesila' },
  routine_029: { mSg: 'trajao', fSg: 'trajala' },
  routine_030: { mSg: 'provodio', fSg: 'provodila' },
  routine_031: { mSg: 'zaključao', fSg: 'zaključala' },
  routine_032: { mSg: 'obuo se', fSg: 'obula se' },
  // 27 Kasım: work fiilleri (elle).
  work_023: { mSg: 'zaposlio se', fSg: 'zaposlila se' },
  work_024: { mSg: 'otpustio', fSg: 'otpustila' },
  work_025: { mSg: 'zarađivao', fSg: 'zarađivala' },
  work_026: { mSg: 'sarađivao', fSg: 'sarađivala' },
  work_027: { mSg: 'organizovao', fSg: 'organizovala' },
  work_028: { mSg: 'upravljao', fSg: 'upravljala' },
  work_029: { mSg: 'predstavio', fSg: 'predstavila' },
  work_030: { mSg: 'dogovorio se', fSg: 'dogovorila se' },
  work_031: { mSg: 'odobrio', fSg: 'odobrila' },
  work_032: { mSg: 'obavestio', fSg: 'obavestila' },
  work_033: { mSg: 'prijavio se', fSg: 'prijavila se' },
  work_034: { mSg: 'napredovao', fSg: 'napredovala' },
  work_035: { mSg: 'pregovarao', fSg: 'pregovarala' },
  // 28 Kasım: education fiilleri (elle). pasti → pao, *paso değil.
  education_029: { mSg: 'polagao', fSg: 'polagala' },
  education_030: { mSg: 'položio', fSg: 'položila' },
  education_031: { mSg: 'pao', fSg: 'pala' },
  education_032: { mSg: 'upisao', fSg: 'upisala' },
  education_033: { mSg: 'diplomirao', fSg: 'diplomirala' },
  education_034: { mSg: 'prepisivao', fSg: 'prepisivala' },
  education_035: { mSg: 'predavao', fSg: 'predavala' },
  education_036: { mSg: 'pohađao', fSg: 'pohađala' },
  education_037: { mSg: 'zapamtio', fSg: 'zapamtila' },
  education_038: { mSg: 'ocenio', fSg: 'ocenila' },
  // 28 Kasım: media fiilleri (elle). čuti → čuo (gövdedeki -j- ortaçta yok).
  media_031: { mSg: 'objavio', fSg: 'objavila' },
  media_032: { mSg: 'podelio', fSg: 'podelila' },
  media_033: { mSg: 'emitovao', fSg: 'emitovala' },
  media_034: { mSg: 'pretplatio se', fSg: 'pretplatila se' },
  media_035: { mSg: 'snimio', fSg: 'snimila' },
  media_036: { mSg: 'komentarisao', fSg: 'komentarisala' },
  media_037: { mSg: 'čuo', fSg: 'čula' },
  media_038: { mSg: 'izmislio', fSg: 'izmislila' },
  media_039: { mSg: 'lagao', fSg: 'lagala' },
  media_040: { mSg: 'javio se', fSg: 'javila se' },
  // 28 Kasım: relationships fiilleri (elle). razveo se ve sreo: gövdenin d / t'si ortaçta düşer.
  relationships_029: { mSg: 'pomirio se', fSg: 'pomirila se' },
  relationships_030: { mSg: 'zaljubio se', fSg: 'zaljubila se' },
  relationships_031: { mSg: 'svađao se', fSg: 'svađala se' },
  relationships_032: { mSg: 'slagao se', fSg: 'slagala se' },
  relationships_033: { mSg: 'razveo se', fSg: 'razvela se' },
  relationships_034: { mSg: 'zabavljao se', fSg: 'zabavljala se' },
  relationships_035: { mSg: 'raskinuo', fSg: 'raskinula' },
  relationships_036: { mSg: 'sreo', fSg: 'srela' },
  relationships_037: { mSg: 'družio se', fSg: 'družila se' },
  relationships_038: { mSg: 'ćutao', fSg: 'ćutala' },
  relationships_039: { mSg: 'pozdravio', fSg: 'pozdravila' },
  relationships_040: { mSg: 'verio se', fSg: 'verila se' },
  // 28 Kasım: sport fiilleri (elle). Hepsi kuralın düzenli -o / -la ortacı; istisna yok.
  sport_029: { mSg: 'trenirao', fSg: 'trenirala' },
  sport_030: { mSg: 'pobedio', fSg: 'pobedila' },
  sport_031: { mSg: 'šutirao', fSg: 'šutirala' },
  sport_032: { mSg: 'skijao se', fSg: 'skijala se' },
  sport_033: { mSg: 'navijao', fSg: 'navijala' },
  sport_034: { mSg: 'takmičio se', fSg: 'takmičila se' },
  sport_035: { mSg: 'borio se', fSg: 'borila se' },
  sport_036: { mSg: 'oporavio se', fSg: 'oporavila se' },
  sport_037: { mSg: 'smršao', fSg: 'smršala' },
  sport_038: { mSg: 'ugojio se', fSg: 'ugojila se' },
  sport_039: { mSg: 'povredio se', fSg: 'povredila se' },
  sport_040: { mSg: 'zagrejao se', fSg: 'zagrejala se' },
  // 28 Kasım: environment fiilleri (elle). štedeti ekavski -eo (štedeo, videti → video gibi); istisna yok.
  environment_029: { mSg: 'zagađivao', fSg: 'zagađivala' },
  environment_030: { mSg: 'disao', fSg: 'disala' },
  environment_031: { mSg: 'reciklirao', fSg: 'reciklirala' },
  environment_032: { mSg: 'razvrstavao', fSg: 'razvrstavala' },
  environment_033: { mSg: 'bacao', fSg: 'bacala' },
  environment_034: { mSg: 'sakupljao', fSg: 'sakupljala' },
  environment_035: { mSg: 'štedeo', fSg: 'štedela' },
  environment_036: { mSg: 'trošio', fSg: 'trošila' },
  environment_037: { mSg: 'topio se', fSg: 'topila se' },
  environment_038: { mSg: 'uništio', fSg: 'uništila' },
  environment_039: { mSg: 'sadio', fSg: 'sadila' },
  environment_040: { mSg: 'zaštitio', fSg: 'zaštitila' },
  // 29 Kasım: celebrations fiilleri (elle). Hepsi düzenli; istisna yok.
  celebrations_029: { mSg: 'ukrasio', fSg: 'ukrasila' },
  celebrations_030: { mSg: 'poklonio', fSg: 'poklonila' },
  celebrations_031: { mSg: 'nazdravio', fSg: 'nazdravila' },
  celebrations_032: { mSg: 'ugostio', fSg: 'ugostila' },
  celebrations_033: { mSg: 'okupio se', fSg: 'okupila se' },
  celebrations_034: { mSg: 'ispratio', fSg: 'ispratila' },
  celebrations_035: { mSg: 'obeležio', fSg: 'obeležila' },
  celebrations_036: { mSg: 'duvao', fSg: 'duvala' },
  celebrations_037: { mSg: 'farbao', fSg: 'farbala' },
  celebrations_038: { mSg: 'mesio', fSg: 'mesila' },
  celebrations_039: { mSg: 'postio', fSg: 'postila' },
  celebrations_040: { mSg: 'molio se', fSg: 'molila se' },
  // 29 Kasım: aspect fiilleri (elle). İstisna: preveo, pojeo, pomogao, seo, obukao se.
  aspect_001: { mSg: 'napisao', fSg: 'napisala' },
  aspect_002: { mSg: 'pročitao', fSg: 'pročitala' },
  aspect_003: { mSg: 'naučio', fSg: 'naučila' },
  aspect_004: { mSg: 'nacrtao', fSg: 'nacrtala' },
  aspect_005: { mSg: 'preveo', fSg: 'prevela' },
  aspect_006: { mSg: 'objašnjavao', fSg: 'objašnjavala' },
  aspect_007: { mSg: 'odgovarao', fSg: 'odgovarala' },
  aspect_008: { mSg: 'rešavao', fSg: 'rešavala' },
  aspect_009: { mSg: 'ispričao', fSg: 'ispričala' },
  aspect_010: { mSg: 'pričao', fSg: 'pričala' },
  aspect_011: { mSg: 'pojeo', fSg: 'pojela' },
  aspect_012: { mSg: 'popio', fSg: 'popila' },
  aspect_013: { mSg: 'skuvao', fSg: 'skuvala' },
  aspect_014: { mSg: 'oprao', fSg: 'oprala' },
  aspect_015: { mSg: 'spremio', fSg: 'spremila' },
  aspect_016: { mSg: 'kupio', fSg: 'kupila' },
  aspect_017: { mSg: 'prodao', fSg: 'prodala' },
  aspect_018: { mSg: 'napravio', fSg: 'napravila' },
  aspect_019: { mSg: 'uradio', fSg: 'uradila' },
  aspect_020: { mSg: 'popravljao', fSg: 'popravljala' },
  aspect_021: { mSg: 'davao', fSg: 'davala' },
  aspect_022: { mSg: 'uzimao', fSg: 'uzimala' },
  aspect_023: { mSg: 'stavljao', fSg: 'stavljala' },
  aspect_024: { mSg: 'slao', fSg: 'slala' },
  aspect_025: { mSg: 'vraćao', fSg: 'vraćala' },
  aspect_026: { mSg: 'dobijao', fSg: 'dobijala' },
  aspect_027: { mSg: 'ostavio', fSg: 'ostavila' },
  aspect_028: { mSg: 'ostavljao', fSg: 'ostavljala' },
  aspect_029: { mSg: 'nalazio', fSg: 'nalazila' },
  aspect_030: { mSg: 'gubio', fSg: 'gubila' },
  aspect_031: { mSg: 'počinjao', fSg: 'počinjala' },
  aspect_032: { mSg: 'završavao', fSg: 'završavala' },
  aspect_033: { mSg: 'odlučivao', fSg: 'odlučivala' },
  aspect_034: { mSg: 'zaboravljao', fSg: 'zaboravljala' },
  aspect_035: { mSg: 'setio se', fSg: 'setila se' },
  aspect_036: { mSg: 'otvarao', fSg: 'otvarala' },
  aspect_037: { mSg: 'zatvarao', fSg: 'zatvarala' },
  aspect_038: { mSg: 'pogledao', fSg: 'pogledala' },
  aspect_039: { mSg: 'sačekao', fSg: 'sačekala' },
  aspect_040: { mSg: 'zakasnio', fSg: 'zakasnila' },
  aspect_041: { mSg: 'pomogao', fSg: 'pomogla' },
  aspect_042: { mSg: 'dolazio', fSg: 'dolazila' },
  aspect_043: { mSg: 'pozivao', fSg: 'pozivala' },
  aspect_044: { mSg: 'posećivao', fSg: 'posećivala' },
  aspect_045: { mSg: 'pokazivao', fSg: 'pokazivala' },
  aspect_046: { mSg: 'seo', fSg: 'sela' },
  aspect_047: { mSg: 'ustao', fSg: 'ustala' },
  aspect_048: { mSg: 'obukao se', fSg: 'obukla se' },
  aspect_049: { mSg: 'istuširao se', fSg: 'istuširala se' },
  aspect_050: { mSg: 'otpevao', fSg: 'otpevala' },
  // 29 Kasım: motion fiilleri (elle). İstisna: prišao, obišao, pošao, zaobišao, naišao, doveo.
  motion_001: { mSg: 'ulazio', fSg: 'ulazila' },
  motion_002: { mSg: 'odlazio', fSg: 'odlazila' },
  motion_003: { mSg: 'prelazio', fSg: 'prelazila' },
  motion_004: { mSg: 'prolazio', fSg: 'prolazila' },
  motion_005: { mSg: 'silazio', fSg: 'silazila' },
  motion_006: { mSg: 'stizao', fSg: 'stizala' },
  motion_007: { mSg: 'vraćao se', fSg: 'vraćala se' },
  motion_008: { mSg: 'prilazio', fSg: 'prilazila' },
  motion_009: { mSg: 'prišao', fSg: 'prišla' },
  motion_010: { mSg: 'obilazio', fSg: 'obilazila' },
  motion_011: { mSg: 'obišao', fSg: 'obišla' },
  motion_012: { mSg: 'polazio', fSg: 'polazila' },
  motion_013: { mSg: 'pošao', fSg: 'pošla' },
  motion_014: { mSg: 'zaobišao', fSg: 'zaobišla' },
  motion_015: { mSg: 'naišao', fSg: 'naišla' },
  motion_016: { mSg: 'popeo se', fSg: 'popela se' },
  motion_017: { mSg: 'penjao se', fSg: 'penjala se' },
  motion_018: { mSg: 'spustio se', fSg: 'spustila se' },
  motion_019: { mSg: 'prošetao', fSg: 'prošetala' },
  motion_020: { mSg: 'odšetao', fSg: 'odšetala' },
  motion_021: { mSg: 'donosio', fSg: 'donosila' },
  motion_022: { mSg: 'odneo', fSg: 'odnela' },
  motion_023: { mSg: 'odnosio', fSg: 'odnosila' },
  motion_024: { mSg: 'preneo', fSg: 'prenela' },
  motion_025: { mSg: 'prenosio', fSg: 'prenosila' },
  motion_026: { mSg: 'uneo', fSg: 'unela' },
  motion_027: { mSg: 'izneo', fSg: 'iznela' },
  motion_028: { mSg: 'doveo', fSg: 'dovela' },
  motion_029: { mSg: 'dovodio', fSg: 'dovodila' },
  motion_030: { mSg: 'odvozio', fSg: 'odvozila' },
  motion_031: { mSg: 'prevozio', fSg: 'prevozila' },
  motion_032: { mSg: 'odleteo', fSg: 'odletela' },
  motion_033: { mSg: 'doleteo', fSg: 'doletela' },
  motion_034: { mSg: 'poleteo', fSg: 'poletela' },
  motion_035: { mSg: 'sleteo', fSg: 'sletela' },
  motion_036: { mSg: 'preleteo', fSg: 'preletela' },
  motion_037: { mSg: 'otrčao', fSg: 'otrčala' },
  motion_038: { mSg: 'dotrčao', fSg: 'dotrčala' },
  motion_039: { mSg: 'pretrčao', fSg: 'pretrčala' },
  motion_040: { mSg: 'preplivao', fSg: 'preplivala' },
  // 29 Kasım: abstract fiilleri (elle). Gövde değişimi geçmişe geçmez: dokazao, uticao. İstisna yok.
  abstract_031: { mSg: 'sumnjao', fSg: 'sumnjala' },
  abstract_032: { mSg: 'shvatio', fSg: 'shvatila' },
  abstract_033: { mSg: 'zaključio', fSg: 'zaključila' },
  abstract_034: { mSg: 'uporedio', fSg: 'uporedila' },
  abstract_035: { mSg: 'dokazao', fSg: 'dokazala' },
  abstract_036: { mSg: 'zamislio', fSg: 'zamislila' },
  abstract_037: { mSg: 'pretpostavio', fSg: 'pretpostavila' },
  abstract_038: { mSg: 'tvrdio', fSg: 'tvrdila' },
  abstract_039: { mSg: 'uticao', fSg: 'uticala' },
  abstract_040: { mSg: 'raspravljao', fSg: 'raspravljala' },
  // 29 Kasım: cooking fiilleri (elle). peći → pekao (gövde -k-, istisna); zagoreti → zagoreo (-eti, videti gibi).
  cooking_023: { mSg: 'pekao', fSg: 'pekla' },
  cooking_024: { mSg: 'pržio', fSg: 'pržila' },
  cooking_025: { mSg: 'seckao', fSg: 'seckala' },
  cooking_026: { mSg: 'mešao', fSg: 'mešala' },
  cooking_027: { mSg: 'sipao', fSg: 'sipala' },
  cooking_028: { mSg: 'dodao', fSg: 'dodala' },
  cooking_029: { mSg: 'oljuštio', fSg: 'oljuštila' },
  cooking_030: { mSg: 'rendao', fSg: 'rendala' },
  cooking_031: { mSg: 'umutio', fSg: 'umutila' },
  cooking_032: { mSg: 'prokuvao', fSg: 'prokuvala' },
  cooking_033: { mSg: 'posolio', fSg: 'posolila' },
  cooking_034: { mSg: 'ohladio', fSg: 'ohladila' },
  cooking_035: { mSg: 'ocedio', fSg: 'ocedila' },
  cooking_036: { mSg: 'poslužio', fSg: 'poslužila' },
  cooking_037: { mSg: 'zagoreo', fSg: 'zagorela' },
  cooking_038: { mSg: 'dinstao', fSg: 'dinstala' },
  // 29 Kasım: shopping2 fiilleri (elle). Hepsi mastardan: upakovati → upakovao (-uj- yalnız şimdiki zamanda), pristajati → pristajao.
  shopping2_026: { mSg: 'snizio', fSg: 'snizila' },
  shopping2_027: { mSg: 'naručio', fSg: 'naručila' },
  shopping2_028: { mSg: 'upakovao', fSg: 'upakovala' },
  shopping2_029: { mSg: 'cenkao se', fSg: 'cenkala se' },
  shopping2_030: { mSg: 'razgledao', fSg: 'razgledala' },
  shopping2_031: { mSg: 'pristajao', fSg: 'pristajala' },
  shopping2_032: { mSg: 'koštao', fSg: 'koštala' },
  shopping2_033: { mSg: 'izmerio', fSg: 'izmerila' },
  shopping2_034: { mSg: 'dostavio', fSg: 'dostavila' },
  // 29 Kasım: internet fiilleri (elle). preuzeti → preuzeo (-m- yalnız şimdiki zamanda), povezati se → povezao se (ž yalnız şimdiki zamanda), kliknuti → kliknuo.
  internet_025: { mSg: 'preuzeo', fSg: 'preuzela' },
  internet_026: { mSg: 'sačuvao', fSg: 'sačuvala' },
  internet_027: { mSg: 'odjavio se', fSg: 'odjavila se' },
  internet_028: { mSg: 'instalirao', fSg: 'instalirala' },
  internet_029: { mSg: 'ažurirao', fSg: 'ažurirala' },
  internet_030: { mSg: 'napunio', fSg: 'napunila' },
  internet_031: { mSg: 'kliknuo', fSg: 'kliknula' },
  internet_032: { mSg: 'prosledio', fSg: 'prosledila' },
  internet_033: { mSg: 'ukucao', fSg: 'ukucala' },
  internet_034: { mSg: 'povezao se', fSg: 'povezala se' },
  internet_035: { mSg: 'blokirao', fSg: 'blokirala' },
  internet_036: { mSg: 'slikao', fSg: 'slikala' },
  // 30 Kasım: culture fiilleri (elle). komponovati → komponovao (-uj- yalnız şimdiki zamanda).
  culture_038: { mSg: 'glumio', fSg: 'glumila' },
  culture_039: { mSg: 'režirao', fSg: 'režirala' },
  culture_040: { mSg: 'izložio', fSg: 'izložila' },
  culture_041: { mSg: 'aplaudirao', fSg: 'aplaudirala' },
  culture_042: { mSg: 'nastupio', fSg: 'nastupila' },
  culture_043: { mSg: 'komponovao', fSg: 'komponovala' },
  // 30 Kasım: health2 fiilleri (elle). kašljati → kašljao (-lje- yalnız şimdiki zamanda); prehladiti se dönüşlü.
  health2_037: { mSg: 'kašljao', fSg: 'kašljala' },
  health2_038: { mSg: 'povraćao', fSg: 'povraćala' },
  health2_039: { mSg: 'krvario', fSg: 'krvarila' },
  health2_040: { mSg: 'prehladio se', fSg: 'prehladila se' },
  health2_041: { mSg: 'slomio', fSg: 'slomila' },
  health2_042: { mSg: 'lečio', fSg: 'lečila' },
  health2_043: { mSg: 'gutao', fSg: 'gutala' },
  // 30 Kasım: travel2 fiilleri (elle). Gövde değişimi yalnız şimdiki zamanda: rezervisao, otkazao, spakovao, istraživao; poneti → poneo, ponela (odneti → odneo gibi).
  travel2_029: { mSg: 'rezervisao', fSg: 'rezervisala' },
  travel2_030: { mSg: 'otkazao', fSg: 'otkazala' },
  travel2_031: { mSg: 'spakovao', fSg: 'spakovala' },
  travel2_032: { mSg: 'raspakovao', fSg: 'raspakovala' },
  travel2_033: { mSg: 'ukrcao se', fSg: 'ukrcala se' },
  travel2_034: { mSg: 'kampovao', fSg: 'kampovala' },
  travel2_035: { mSg: 'prenoćio', fSg: 'prenoćila' },
  travel2_036: { mSg: 'uživao', fSg: 'uživala' },
  travel2_037: { mSg: 'poneo', fSg: 'ponela' },
  travel2_038: { mSg: 'istraživao', fSg: 'istraživala' },
  travel2_039: { mSg: 'sunčao se', fSg: 'sunčala se' },
  // 2 Aralık: body2 fiilleri (elle). Gövde değişimi yalnız şimdiki zamanda: mahao, treptao, češao se.
  body2_029: { mSg: 'zevao', fSg: 'zevala' },
  body2_030: { mSg: 'mahao', fSg: 'mahala' },
  body2_031: { mSg: 'klimao', fSg: 'klimala' },
  body2_032: { mSg: 'treptao', fSg: 'treptala' },
  body2_033: { mSg: 'češao se', fSg: 'češala se' },
  // 3 Aralık: feelings2 fiilleri (elle). -ja-, -uj- yalnız şimdiki zamanda: kajao se, poštovao, dosađivao se; zavideti -eo.
  feelings2_038: { mSg: 'nervirao', fSg: 'nervirala' },
  feelings2_039: { mSg: 'kajao se', fSg: 'kajala se' },
  feelings2_040: { mSg: 'razočarao', fSg: 'razočarala' },
  feelings2_041: { mSg: 'uvredio', fSg: 'uvredila' },
  feelings2_042: { mSg: 'zavideo', fSg: 'zavidela' },
  feelings2_043: { mSg: 'poštovao', fSg: 'poštovala' },
  feelings2_044: { mSg: 'cenio', fSg: 'cenila' },
  feelings2_045: { mSg: 'dosađivao se', fSg: 'dosađivala se' },
  feelings2_046: { mSg: 'zbunio', fSg: 'zbunila' },
  // 3 Aralık: chores fiilleri (elle). mesti → meo (t düşer); isprati → isprao (mastardan, isperem değil).
  chores_019: { mSg: 'meo', fSg: 'mela' },
  chores_020: { mSg: 'provetrio', fSg: 'provetrila' },
  chores_021: { mSg: 'ribao', fSg: 'ribala' },
  chores_022: { mSg: 'složio', fSg: 'složila' },
  chores_023: { mSg: 'pokupio', fSg: 'pokupila' },
  chores_024: { mSg: 'sklonio', fSg: 'sklonila' },
  chores_025: { mSg: 'dezinfikovao', fSg: 'dezinfikovala' },
  chores_026: { mSg: 'isprao', fSg: 'isprala' },
  chores_027: { mSg: 'glancao', fSg: 'glancala' },
  // 3 Aralık: jobsearch fiilleri (elle). Gövde değişimi yalnız şimdiki zamanda: odbio, penzionisao se, štrajkovao.
  jobsearch_019: { mSg: 'zaposlio', fSg: 'zaposlila' },
  jobsearch_020: { mSg: 'prihvatio', fSg: 'prihvatila' },
  jobsearch_021: { mSg: 'odbio', fSg: 'odbila' },
  jobsearch_022: { mSg: 'ponudio', fSg: 'ponudila' },
  jobsearch_023: { mSg: 'penzionisao se', fSg: 'penzionisala se' },
  jobsearch_024: { mSg: 'štrajkovao', fSg: 'štrajkovala' },
  jobsearch_025: { mSg: 'zahtevao', fSg: 'zahtevala' },
  jobsearch_026: { mSg: 'unapredio', fSg: 'unapredila' },
  jobsearch_027: { mSg: 'prekvalifikovao se', fSg: 'prekvalifikovala se' },
  // 3 Aralık: officialdom fiilleri (elle). podneti → podneo (doneti gibi), isteći → istekao (peći → pekao gibi).
  officialdom_018: { mSg: 'podneo', fSg: 'podnela' },
  officialdom_019: { mSg: 'izdao', fSg: 'izdala' },
  officialdom_020: { mSg: 'važio', fSg: 'važila' },
  officialdom_021: { mSg: 'istekao', fSg: 'istekla' },
  officialdom_022: { mSg: 'obnovio', fSg: 'obnovila' },
  officialdom_023: { mSg: 'žalio se', fSg: 'žalila se' },
  officialdom_024: { mSg: 'ovlastio', fSg: 'ovlastila' },
  officialdom_025: { mSg: 'glasao', fSg: 'glasala' },
  // 3 Aralık: city2 fiilleri (elle). Hepsi düzenli: -ao / -io.
  city2_023: { mSg: 'parkirao', fSg: 'parkirala' },
  city2_024: { mSg: 'srušio', fSg: 'srušila' },
  city2_025: { mSg: 'asfaltirao', fSg: 'asfaltirala' },
  city2_026: { mSg: 'preusmerio', fSg: 'preusmerila' },
  city2_027: { mSg: 'gradio', fSg: 'gradila' },
  city2_028: { mSg: 'kočio', fSg: 'kočila' },
  city2_029: { mSg: 'trubio', fSg: 'trubila' },
  // 3 Aralık: nature2 fiilleri (elle). teći → tekao (peći → pekao gibi).
  nature2_025: { mSg: 'tekao', fSg: 'tekla' },
  nature2_026: { mSg: 'ulivao se', fSg: 'ulivala se' },
  nature2_027: { mSg: 'izlio se', fSg: 'izlila se' },
  nature2_028: { mSg: 'isušio se', fSg: 'isušila se' },
  // 3 Aralık: hobbies fiilleri (elle). plesti → pleo (mesti → meo gibi); jahati şimdiki zamanda jašem ama geçmişte jahao.
  hobbies_028: { mSg: 'kartao se', fSg: 'kartala se' },
  hobbies_029: { mSg: 'pleo', fSg: 'plela' },
  hobbies_030: { mSg: 'heklao', fSg: 'heklala' },
  hobbies_031: { mSg: 'šio', fSg: 'šila' },
  hobbies_032: { mSg: 'pecao', fSg: 'pecala' },
  hobbies_033: { mSg: 'jahao', fSg: 'jahala' },
  hobbies_034: { mSg: 'ronio', fSg: 'ronila' },
  hobbies_035: { mSg: 'gajio', fSg: 'gajila' },
  hobbies_036: { mSg: 'učlanio se', fSg: 'učlanila se' },
  hobbies_037: { mSg: 'opustio se', fSg: 'opustila se' },
  // 3 Aralık: family2 fiilleri (elle). odrasti → odrastao / odrasla (rasti gibi), umreti → umro / umrla (e düşer).
  family2_028: { mSg: 'ličio', fSg: 'ličila' },
  family2_029: { mSg: 'udao se', fSg: 'udala se' },
  family2_030: { mSg: 'oženio se', fSg: 'oženila se' },
  family2_031: { mSg: 'krstio', fSg: 'krstila' },
  family2_032: { mSg: 'usvojio', fSg: 'usvojila' },
  family2_033: { mSg: 'rodio se', fSg: 'rodila se' },
  family2_034: { mSg: 'odrastao', fSg: 'odrasla' },
  family2_035: { mSg: 'ostario', fSg: 'ostarila' },
  family2_036: { mSg: 'umro', fSg: 'umrla' },
  family2_037: { mSg: 'sahranio', fSg: 'sahranila' },
  // 3 Aralık: home2 fiilleri (elle). Hepsi kuraldan; odvrnuti → odvrnuo (-nuti mastardan).
  home2_026: { mSg: 'bušio', fSg: 'bušila' },
  home2_027: { mSg: 'curio', fSg: 'curila' },
  home2_028: { mSg: 'zalepio', fSg: 'zalepila' },
  home2_029: { mSg: 'zašrafio', fSg: 'zašrafila' },
  home2_030: { mSg: 'odvrnuo', fSg: 'odvrnula' },
  home2_031: { mSg: 'rastavio', fSg: 'rastavila' },
  home2_032: { mSg: 'montirao', fSg: 'montirala' },
  home2_033: { mSg: 'sastavio', fSg: 'sastavila' },
  home2_034: { mSg: 'zakucao', fSg: 'zakucala' },
  home2_035: { mSg: 'renovirao', fSg: 'renovirala' },
  // 3 Aralık: food3 fiilleri (elle).
  food3_021: { mSg: 'punio', fSg: 'punila' },
  food3_022: { mSg: 'zasladio', fSg: 'zasladila' },
};

const byId = new Map(CONJUGATIONS.map((entry) => [entry.wordId, entry]));

function participleOf(wordId: string) {
  const entry = byId.get(wordId);
  if (!entry) throw new Error(`Fiil yok: ${wordId}`);
  return getParticiple(entry.wordId, entry.infinitive);
}

describe('geçmiş zaman ortacı (radni pridev)', () => {
  it('140 fiilin tamamı kapsanır', () => {
    expect(Object.keys(TRUTH)).toHaveLength(CONJUGATIONS.length);
  });

  it.each(Object.entries(TRUTH))('%s doğru eril/dişil tekil biçimi verir', (wordId, expected) => {
    const participle = participleOf(wordId);
    expect(participle?.mSg).toBe(expected.mSg);
    expect(participle?.fSg).toBe(expected.fSg);
  });

  it('çoğunluk kuraldan, 38 fiil istisnadan gelir', () => {
    const irregular = Object.keys(TRUTH).filter((id) => isParticipleIrregular(id));
    expect(irregular).toHaveLength(38);
    expect(irregular.sort()).toEqual([
      'actions_016', // Naći
      'actions_031', // Ući
      'actions_032', // Izaći
      'actions_033', // Otići
      'aspect_005', // Prevesti → preveo
      'aspect_011', // Pojesti → pojeo
      'aspect_041', // Pomoći → pomogao
      'aspect_046', // Sesti → seo
      'aspect_048', // Obući se → obukao se
      'chores_019', // Mesti → meo (3 Aralık)
      'cooking_023', // Peći → pekao
      'directions_023', // Presesti → preseo
      'directions_024', // Preći → prešao
      'directions_025', // Proći → prošao
      'directions_028', // Sići → sišao
      'directions_029', // Stići → stigao
      'directions_031', // Odvesti → odveo
      'education_031', // Pasti → pao
      'family2_034', // Odrasti → odrastao (3 Aralık)
      'family2_036', // Umreti → umro (3 Aralık)
      'hobbies_029', // Plesti → pleo (3 Aralık)
      'motion_009', // Prići → prišao
      'motion_011', // Obići → obišao
      'motion_013', // Poći → pošao
      'motion_014', // Zaobići → zaobišao
      'motion_015', // Naići → naišao
      'motion_028', // Dovesti → doveo
      'nature2_025', // Teći → tekao (3 Aralık)
      'officialdom_018', // Podneti → podneo (3 Aralık)
      'officialdom_021', // Isteći → istekao
      'relationships_033', // Razvesti se → razveo se
      'relationships_036', // Sresti → sreo
      'routine_023', // Leći → legao
      'verbs_003',
      'verbs_004',
      'verbs_021',
      'verbs_024',
      'verbs_028',
    ]);
  });

  describe('sinsi istisna: Jesti', () => {
    // Kural "-ti" atıp "o" eklediği için "jeso" üretir — makul görünür ama
    // yanlıştır. İstisna listesi kuraldan ÖNCE kontrol edilmezse sessizce
    // yanlış öğretilir; bu test tam olarak onu bekler.
    it('jeo döner, jeso değil', () => {
      expect(participleOf('verbs_004')?.mSg).toBe('jeo');
      expect(participleOf('verbs_004')?.mSg).not.toBe('jeso');
    });
  });

  describe('-ći ile biten fiiller', () => {
    it('kural uygulanamaz, istisnadan gelir', () => {
      for (const id of ['verbs_003', 'verbs_021', 'verbs_024', 'verbs_028', 'actions_016', 'actions_031', 'actions_032', 'actions_033']) {
        expect(isParticipleIrregular(id)).toBe(true);
        expect(participleOf(id)).not.toBeNull();
      }
    });
  });

  describe('dönüşlü fiiller', () => {
    it('"se" altı biçimde de korunur', () => {
      const participle = participleOf('verbs_020'); // Igrati se
      for (const form of Object.values(participle ?? {})) {
        expect(form).toMatch(/ se$/);
      }
    });
  });

  describe('cinsiyet/sayı uyumu', () => {
    it('altı biçim birbirinden ayrışır', () => {
      const p = participleOf('verbs_007'); // Raditi
      expect(p).toEqual({
        mSg: 'radio',
        fSg: 'radila',
        nSg: 'radilo',
        mPl: 'radili',
        fPl: 'radile',
        nPl: 'radila',
      });
    });

    it('nötr çoğul ile dişil tekil aynı biçimdir (Sırpçada öyle)', () => {
      const p = participleOf('verbs_007');
      expect(p?.nPl).toBe(p?.fSg);
    });
  });

  describe('tablo kurulumu', () => {
    const table = buildPastTenseTable(participleOf('verbs_007')!);

    it('altı kişi satırı üretir', () => {
      expect(table).toHaveLength(6);
    });

    it('yardımcı fiiller biti çekimiyle aynıdır', () => {
      const biti = byId.get('verbs_001')!;
      expect(table.map((row) => row.auxiliary)).toEqual([
        biti.forms.ja,
        biti.forms.ti,
        biti.forms.on,
        biti.forms.mi,
        biti.forms.vi,
        biti.forms.oni,
      ]);
    });

    it('3. kişi satırlarında üç cinsiyet de sunulur', () => {
      expect(table[2].participles).toHaveLength(3);
      expect(table[5].participles).toHaveLength(3);
    });

    it('1. ve 2. tekilde eril/dişil seçeneği vardır', () => {
      expect(table[0].participles.map((p) => p.form)).toEqual(['radio', 'radila']);
      expect(table[1].participles.map((p) => p.form)).toEqual(['radio', 'radila']);
    });

    it('çoğul satırlar çoğul biçim kullanır', () => {
      expect(table[3].participles.map((p) => p.form)).toEqual(['radili', 'radile']);
    });
  });

  it('istisna listesi dışarı doğru açıktır', () => {
    expect(PARTICIPLE_EXCEPTION_IDS).toHaveLength(38);
  });
});

describe('klitik sırası (dönüşlü fiiller)', () => {
  // Bağımsız tablo: Igrati se'nin geçmiş zamanı, dil bilgisinden yazıldı.
  // Eski tablo "sam igrao se" / "je igrao se" gösteriyordu.
  const table = buildPastTenseTable(getParticiple('verbs_020', 'Igrati se')!);
  const phrases = table.map((row) => row.participles.map((item) => pastTensePhrase(row.auxiliary, item.form)));

  it('"se" yardımcı fiilin arkasına, ortacın önüne geçer', () => {
    expect(phrases[0]).toEqual(['sam se igrao', 'sam se igrala']);
    expect(phrases[1]).toEqual(['si se igrao', 'si se igrala']);
    expect(phrases[3]).toEqual(['smo se igrali', 'smo se igrale']);
    expect(phrases[4]).toEqual(['ste se igrali', 'ste se igrale']);
    expect(phrases[5]).toEqual(['su se igrali', 'su se igrale', 'su se igrala']);
  });

  it('3. tekilde "je" düşer', () => {
    expect(phrases[2]).toEqual(['se igrao', 'se igrala', 'se igralo']);
  });

  it('dönüşlü olmayan fiilde sıra değişmez', () => {
    expect(pastTensePhrase('je', 'radio')).toBe('je radio');
    expect(pastTensePhrase('sam', 'radila')).toBe('sam radila');
  });
});
