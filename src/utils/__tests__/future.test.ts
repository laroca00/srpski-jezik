import { explainFuture, futureAuxiliary, futurePhrase, fusedFuture, isSeparateFuture } from '@utils/future';
import { CONJUGATIONS, PERSONS } from '@data/conjugationData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { FUTURE_QUIZ_MIN_PER_KIND, canAskFuture, canAskFutureFrame, generateGrammarQuiz } from '@services/quizService';
import { getMessages } from '@/i18n';

/**
 * Bağımsız doğruluk tablosu: 256 fiilin kaynaşık gelecek zaman 1. tekili (fiil
 * cümle başında: "Radiću sutra"). Kuraldan türetilmedi, dil bilgisinden
 * yazıldı. -ći fiilleri ayrı yazılır (ići ću), jesti → ješću.
 */
const FUSED_JA: Record<string, string> = {
  Biti: 'biću', Imati: 'imaću', Ići: 'ići ću', Jesti: 'ješću', Piti: 'piću', Spavati: 'spavaću', Raditi: 'radiću',
  Živeti: 'živeću', Voleti: 'voleću', Znati: 'znaću', Razumeti: 'razumeću', Govoriti: 'govoriću', Učiti: 'učiću',
  Čitati: 'čitaću', Pisati: 'pisaću', Videti: 'videću', Slušati: 'slušaću', Gledati: 'gledaću', Kupovati: 'kupovaću',
  'Igrati se': 'igraću se', Doći: 'doći ću', 'Videti se': 'videću se', Želeti: 'želeću', Moći: 'moći ću',
  Praviti: 'praviću', Hteti: 'hteću', Morati: 'moraću', Reći: 'reći ću', Dati: 'daću', Uzeti: 'uzeću',
  Pitati: 'pitaću', Čekati: 'čekaću', Misliti: 'misliću', Putovati: 'putovaću', Otvoriti: 'otvoriću',
  Zatvoriti: 'zatvoriću', Sedeti: 'sedeću', Stajati: 'stajaću', Kuvati: 'kuvaću', Plivati: 'plivaću', Ležati: 'ležaću',
  Trčati: 'trčaću', Hodati: 'hodaću', Šetati: 'šetaću', Voziti: 'voziću', Leteti: 'leteću', Ustajati: 'ustajaću',
  'Oblačiti se': 'oblačiću se', 'Tuširati se': 'tuširaću se', Prati: 'praću', Čistiti: 'čistiću',
  Pomagati: 'pomagaću', Plaćati: 'plaćaću', Prodavati: 'prodavaću', Nositi: 'nosiću', Tražiti: 'tražiću',
  Naći: 'naći ću', Izgubiti: 'izgubiću', Zvati: 'zvaću', Odgovoriti: 'odgovoriću', Objasniti: 'objasniću',
  Početi: 'počeću', Završiti: 'završiću', Pevati: 'pevaću', Plesati: 'plesaću', Crtati: 'crtaću',
  Svirati: 'sviraću', 'Odmarati se': 'odmaraću se', 'Buditi se': 'budiću se', Ostati: 'ostaću',
  'Vratiti se': 'vratiću se', Ući: 'ući ću', Izaći: 'izaći ću', Otići: 'otići ću', Poslati: 'poslaću',
  Dobiti: 'dobiću', Koristiti: 'koristiću', Pokazati: 'pokazaću', Zaboraviti: 'zaboraviću',
  'Sećati se': 'sećaću se', Upoznati: 'upoznaću', 'Smejati se': 'smejaću se', Plakati: 'plakaću',
  'Nadati se': 'nadaću se', Verovati: 'verovaću', 'Osećati se': 'osećaću se', Vežbati: 'vežbaću',
  Studirati: 'studiraću', Doručkovati: 'doručkovaću', Ručati: 'ručaću', Večerati: 'večeraću',
  Odustati: 'odustaću', Pozvati: 'pozvaću', Dočekati: 'dočekaću', Produžiti: 'produžiću', Skenirati: 'skeniraću', Maziti: 'maziću', 'Zahvaliti se': 'zahvaliću se',
  Birati: 'biraću', Doneti: 'doneću', 'Brinuti se': 'brinuću se', Ponavljati: 'ponavljaću', Prevoditi: 'prevodiću', Užinati: 'užinaću',
  Zavisiti: 'zavisiću', Poželeti: 'poželeću', Posetiti: 'posetiću', Odlučiti: 'odlučiću', Uspeti: 'uspeću',
  Nastaviti: 'nastaviću', Slaviti: 'slaviću', Čestitati: 'čestitaću', 'Venčati se': 'venčaću se', 'Seliti se': 'seliću se',
  Iznajmiti: 'iznajmiću', Spremati: 'spremaću', Usisavati: 'usisavaću', Peglati: 'peglaću', Brisati: 'brisaću',
  Ložiti: 'ložiću', Upaliti: 'upaliću', Ugasiti: 'ugasiću', Uključiti: 'uključiću', Isključiti: 'isključiću',
  Popraviti: 'popraviću', Okačiti: 'okačiću', Staviti: 'staviću', Zalivati: 'zalivaću', Sušiti: 'sušiću',
  Grejati: 'grejaću', 'Kupati se': 'kupaću se', Sanjati: 'sanjaću', Planirati: 'planiraću', Rešiti: 'rešiću',
  Pogrešiti: 'pogrešiću', Promeniti: 'promeniću', Menjati: 'menjaću', Izabrati: 'izabraću', Primetiti: 'primetiću',
  Ponoviti: 'ponoviću', Probati: 'probaću', Pokušati: 'pokušaću', 'Desiti se': 'desiću se', Trebati: 'trebaću',
  'Sviđati se': 'sviđaću se', 'Dopadati se': 'dopadaću se', Nedostajati: 'nedostajaću', Kasniti: 'kasniću', Žuriti: 'žuriću',
  'Bojati se': 'bojaću se', Brinuti: 'brinuću', 'Ljutiti se': 'ljutiću se', Zvoniti: 'zvoniću', Kucati: 'kucaću',
  Platiti: 'platiću', Potpisati: 'potpisaću', Popuniti: 'popuniću', Predati: 'predaću', Vratiti: 'vratiću', Zakazati: 'zakazaću',
  Overiti: 'overiću', Primiti: 'primiću', Uplatiti: 'uplatiću', Štampati: 'štampaću', Kopirati: 'kopiraću', Proveriti: 'proveriću',
  'Radovati se': 'radovaću se', Mrzeti: 'mrzeću', Grliti: 'grliću', Ljubiti: 'ljubiću', 'Smiriti se': 'smiriću se',
  Iznenaditi: 'iznenadiću', Oprostiti: 'oprostiću', 'Izviniti se': 'izviniću se', Obradovati: 'obradovaću',
  'Plašiti se': 'plašiću se', 'Stideti se': 'stideću se', Tešiti: 'tešiću',
  // 26 Kasım: directions (presesti / odvesti → -šću, jesti gibi; -ći fiilleri ayrı).
  Skrenuti: 'skrenuću', Presesti: 'presešću', Preći: 'preći ću', Proći: 'proći ću', 'Izgubiti se': 'izgubiću se',
  Stati: 'staću', Sići: 'sići ću', Stići: 'stići ću', 'Okrenuti se': 'okrenuću se', Odvesti: 'odvešću',
  Pratiti: 'pratiću', 'Nalaziti se': 'nalaziću se', Pešačiti: 'pešačiću', Propustiti: 'propustiću', Uhvatiti: 'uhvatiću',
  // 26 Kasım: routine (leći → leći ću, -ći fiili ayrı yazılır).
  Probuditi: 'probudiću', Odspavati: 'odspavaću', 'Umivati se': 'umivaću se', 'Spremati se': 'spremaću se', 'Svlačiti se': 'svlačiću se',
  'Češljati se': 'češljaću se', 'Brijati se': 'brijaću se', 'Šminkati se': 'šminkaću se', Leći: 'leći ću', Zaspati: 'zaspaću',
  Nameštati: 'nameštaću', Hraniti: 'hraniću', Izlaziti: 'izlaziću', Podesiti: 'podesiću', Trajati: 'trajaću', Provoditi: 'provodiću',
  Zaključati: 'zaključaću', 'Obuti se': 'obuću se',
  // 27 Kasım: work (hepsi kaynaşık; dönüşlüde se sonda).
  'Zaposliti se': 'zaposliću se', Otpustiti: 'otpustiću', Zarađivati: 'zarađivaću', Sarađivati: 'sarađivaću', Organizovati: 'organizovaću', Upravljati: 'upravljaću', Predstaviti: 'predstaviću',
  'Dogovoriti se': 'dogovoriću se', Odobriti: 'odobriću', Obavestiti: 'obavestiću', 'Prijaviti se': 'prijaviću se', Napredovati: 'napredovaću', Pregovarati: 'pregovaraću',
  // 28 Kasım: education (pasti → pašću, jesti gibi s + ć → šć).
  Polagati: 'polagaću', Položiti: 'položiću', Pasti: 'pašću', Upisati: 'upisaću', Diplomirati: 'diplomiraću', Prepisivati: 'prepisivaću',
  Predavati: 'predavaću', Pohađati: 'pohađaću', Zapamtiti: 'zapamtiću', Oceniti: 'oceniću',
  // 28 Kasım: media (hepsi kaynaşık; dönüşlüde se sonda).
  Objaviti: 'objaviću', Podeliti: 'podeliću', Emitovati: 'emitovaću', 'Pretplatiti se': 'pretplatiću se', Snimiti: 'snimiću',
  Komentarisati: 'komentarisaću', Čuti: 'čuću', Izmisliti: 'izmisliću', Lagati: 'lagaću', 'Javiti se': 'javiću se',
  // 28 Kasım: relationships. razvešću se ve srešću: s + ć → šć (jesti → ješću gibi).
  'Pomiriti se': 'pomiriću se', 'Zaljubiti se': 'zaljubiću se', 'Svađati se': 'svađaću se', 'Slagati se': 'slagaću se', 'Razvesti se': 'razvešću se', 'Zabavljati se': 'zabavljaću se',
  Raskinuti: 'raskinuću', Sresti: 'srešću', 'Družiti se': 'družiću se', Ćutati: 'ćutaću', Pozdraviti: 'pozdraviću', 'Veriti se': 'veriću se',
  // 28 Kasım: sport. Hepsi kaynaşık (-ti düşer + ću); dönüşlüde se sonda.
  Trenirati: 'treniraću', Pobediti: 'pobediću', Šutirati: 'šutiraću', 'Skijati se': 'skijaću se', Navijati: 'navijaću', 'Takmičiti se': 'takmičiću se',
  'Boriti se': 'boriću se', 'Oporaviti se': 'oporaviću se', Smršati: 'smršaću', 'Ugojiti se': 'ugojiću se', 'Povrediti se': 'povrediću se', 'Zagrejati se': 'zagrejaću se',
  // 28 Kasım: environment. Hepsi kaynaşık (-ti düşer + ću); dönüşlüde se sonda.
  Zagađivati: 'zagađivaću', Disati: 'disaću', Reciklirati: 'recikliraću', Razvrstavati: 'razvrstavaću', Bacati: 'bacaću', Sakupljati: 'sakupljaću',
  Štedeti: 'štedeću', Trošiti: 'trošiću', 'Topiti se': 'topiću se', Uništiti: 'uništiću', Saditi: 'sadiću', Zaštititi: 'zaštitiću',
  // 29 Kasım: celebrations. Hepsi kaynaşık (-ti düşer + ću); dönüşlüde se sonda.
  Ukrasiti: 'ukrasiću', Pokloniti: 'pokloniću', Nazdraviti: 'nazdraviću', Ugostiti: 'ugostiću', 'Okupiti se': 'okupiću se', Ispratiti: 'ispratiću',
  Obeležiti: 'obeležiću', Duvati: 'duvaću', Farbati: 'farbaću', Mesiti: 'mesiću', Postiti: 'postiću', 'Moliti se': 'moliću se',
  // 29 Kasım: aspect. prevešću / poješću / sešću s + ć → šć; pomoći ću ve obući ću se ayrı (-ći).
  Napisati: 'napisaću', Pročitati: 'pročitaću', Naučiti: 'naučiću', Nacrtati: 'nacrtaću', Prevesti: 'prevešću', Objašnjavati: 'objašnjavaću',
  Odgovarati: 'odgovaraću', Rešavati: 'rešavaću', Ispričati: 'ispričaću', Pričati: 'pričaću', Pojesti: 'poješću', Popiti: 'popiću',
  Skuvati: 'skuvaću', Oprati: 'opraću', Spremiti: 'spremiću', Kupiti: 'kupiću', Prodati: 'prodaću', Napraviti: 'napraviću',
  Uraditi: 'uradiću', Popravljati: 'popravljaću', Davati: 'davaću', Uzimati: 'uzimaću', Stavljati: 'stavljaću', Slati: 'slaću',
  Vraćati: 'vraćaću', Dobijati: 'dobijaću', Ostaviti: 'ostaviću', Ostavljati: 'ostavljaću', Nalaziti: 'nalaziću', Gubiti: 'gubiću',
  Počinjati: 'počinjaću', Završavati: 'završavaću', Odlučivati: 'odlučivaću', Zaboravljati: 'zaboravljaću', 'Setiti se': 'setiću se', Otvarati: 'otvaraću',
  Zatvarati: 'zatvaraću', Pogledati: 'pogledaću', Sačekati: 'sačekaću', Zakasniti: 'zakasniću', Pomoći: 'pomoći ću', Dolaziti: 'dolaziću',
  Pozivati: 'pozivaću', Posećivati: 'posećivaću', Pokazivati: 'pokazivaću', Sesti: 'sešću', Ustati: 'ustaću', 'Obući se': 'obući ću se',
  'Istuširati se': 'istuširaću se', Otpevati: 'otpevaću',
  // 29 Kasım: motion. -ći fiilleri ayrı (prići ću, poći ću); dovešću s + ć → šć; -neti → -neću.
  Ulaziti: 'ulaziću', Odlaziti: 'odlaziću', Prelaziti: 'prelaziću', Prolaziti: 'prolaziću', Silaziti: 'silaziću', Stizati: 'stizaću',
  'Vraćati se': 'vraćaću se', Prilaziti: 'prilaziću', Prići: 'prići ću', Obilaziti: 'obilaziću', Obići: 'obići ću', Polaziti: 'polaziću',
  Poći: 'poći ću', Zaobići: 'zaobići ću', Naići: 'naići ću', 'Popeti se': 'popeću se', 'Penjati se': 'penjaću se', 'Spustiti se': 'spustiću se',
  Prošetati: 'prošetaću', Odšetati: 'odšetaću', Donositi: 'donosiću', Odneti: 'odneću', Odnositi: 'odnosiću', Preneti: 'preneću',
  Prenositi: 'prenosiću', Uneti: 'uneću', Izneti: 'izneću', Dovesti: 'dovešću', Dovoditi: 'dovodiću', Odvoziti: 'odvoziću',
  Prevoziti: 'prevoziću', Odleteti: 'odleteću', Doleteti: 'doleteću', Poleteti: 'poleteću', Sleteti: 'sleteću', Preleteti: 'preleteću',
  Otrčati: 'otrčaću', Dotrčati: 'dotrčaću', Pretrčati: 'pretrčaću', Preplivati: 'preplivaću',
  // 29 Kasım: abstract. Hepsi kaynaşık (-ti düşer + ću); gövde değişimi gelecekte yok: dokazaću, uticaću.
  Sumnjati: 'sumnjaću', Shvatiti: 'shvatiću', Zaključiti: 'zaključiću', Uporediti: 'uporediću', Dokazati: 'dokazaću',
  Zamisliti: 'zamisliću', Pretpostaviti: 'pretpostaviću', Tvrditi: 'tvrdiću', Uticati: 'uticaću', Raspravljati: 'raspravljaću',
  // 29 Kasım: cooking. peći ayrı yazılır (-ći): peći ću; geri kalanı kaynaşık.
  Peći: 'peći ću', Pržiti: 'pržiću', Seckati: 'seckaću', Mešati: 'mešaću', Sipati: 'sipaću', Dodati: 'dodaću', Oljuštiti: 'oljuštiću',
  Rendati: 'rendaću', Umutiti: 'umutiću', Prokuvati: 'prokuvaću', Posoliti: 'posoliću', Ohladiti: 'ohladiću', Ocediti: 'ocediću',
  Poslužiti: 'poslužiću', Zagoreti: 'zagoreću', Dinstati: 'dinstaću',
  // 29 Kasım: shopping2. Hepsi kaynaşık; -uj- / -aje- gelecekte yok: upakovaću, pristajaću; dönüşlüde se sonra: cenkaću se.
  Sniziti: 'sniziću', Naručiti: 'naručiću', Upakovati: 'upakovaću', 'Cenkati se': 'cenkaću se', Razgledati: 'razgledaću',
  Pristajati: 'pristajaću', Koštati: 'koštaću', Izmeriti: 'izmeriću', Dostaviti: 'dostaviću',
  // 29 Kasım: internet. Hepsi kaynaşık; -m- (preuzmem) ve ž (povežem) gelecekte yok: preuzeću, povezaću se.
  Preuzeti: 'preuzeću', Sačuvati: 'sačuvaću', 'Odjaviti se': 'odjaviću se', Instalirati: 'instaliraću', Ažurirati: 'ažuriraću', Napuniti: 'napuniću',
  Kliknuti: 'kliknuću', Proslediti: 'proslediću', Ukucati: 'ukucaću', 'Povezati se': 'povezaću se', Blokirati: 'blokiraću', Slikati: 'slikaću',
  // 30 Kasım: culture. Hepsi kaynaşık; -uj- (komponujem) gelecekte yok: komponovaću.
  Glumiti: 'glumiću', Režirati: 'režiraću', Izložiti: 'izložiću', Aplaudirati: 'aplaudiraću', Nastupiti: 'nastupiću', Komponovati: 'komponovaću',
  // 30 Kasım: health2. Hepsi kaynaşık; -lje- (kašljem) gelecekte yok: kašljaću.
  Kašljati: 'kašljaću', Povraćati: 'povraćaću', Krvariti: 'krvariću', 'Prehladiti se': 'prehladiću se', Slomiti: 'slomiću', Lečiti: 'lečiću', Gutati: 'gutaću',
  // 30 Kasım: travel2. Hepsi kaynaşık; -uj- ve s → š gelecekte yok: spakovaću, rezervisaću; poneti → poneću.
  Rezervisati: 'rezervisaću', Otkazati: 'otkazaću', Spakovati: 'spakovaću', Raspakovati: 'raspakovaću', 'Ukrcati se': 'ukrcaću se', Kampovati: 'kampovaću',
  Prenoćiti: 'prenoćiću', Uživati: 'uživaću', Poneti: 'poneću', Istraživati: 'istraživaću', 'Sunčati se': 'sunčaću se',
  // 2 Aralık: body2. Hepsi kaynaşık; h → š, t → ć, s → š gelecekte yok: mahaću, treptaću, češaću se.
  Zevati: 'zevaću', Mahati: 'mahaću', Klimati: 'klimaću', Treptati: 'treptaću', 'Češati se': 'češaću se',
  // 3 Aralık: feelings2. Hepsi kaynaşık; -uj- gelecekte yok: poštovaću, dosađivaću se; -iti / -eti son i / e düşer: uvrediću, zavideću.
  Nervirati: 'nerviraću', 'Kajati se': 'kajaću se', Razočarati: 'razočaraću', Uvrediti: 'uvrediću', Zavideti: 'zavideću', Poštovati: 'poštovaću', Ceniti: 'ceniću', 'Dosađivati se': 'dosađivaću se', Zbuniti: 'zbuniću',
  // 3 Aralık: chores. mesti → mešću (s + ć → šć, jesti gibi); isprati → ispraću (mastardan).
  Mesti: 'mešću', Provetriti: 'provetriću', Ribati: 'ribaću', Složiti: 'složiću', Pokupiti: 'pokupiću', Skloniti: 'skloniću', Dezinfikovati: 'dezinfikovaću', Isprati: 'ispraću', Glancati: 'glancaću',
  // 3 Aralık: jobsearch. Hepsi kaynaşık; -uj- ve s → š gelecekte yok: štrajkovaću, penzionisaću se; odbiti → odbiću.
  Zaposliti: 'zaposliću', Prihvatiti: 'prihvatiću', Odbiti: 'odbiću', Ponuditi: 'ponudiću', 'Penzionisati se': 'penzionisaću se', Štrajkovati: 'štrajkovaću', Zahtevati: 'zahtevaću', Unaprediti: 'unaprediću', 'Prekvalifikovati se': 'prekvalifikovaću se',
  // 3 Aralık: officialdom. podneti → podneću (poneti gibi); isteći -ći fiili, ayrı yazılır: isteći ću.
  Podneti: 'podneću', Izdati: 'izdaću', Važiti: 'važiću', Isteći: 'isteći ću', Obnoviti: 'obnoviću', 'Žaliti se': 'žaliću se', Ovlastiti: 'ovlastiću', Glasati: 'glasaću',
  // 3 Aralık: city2. Hepsi kaynaşık.
  Parkirati: 'parkiraću', Srušiti: 'srušiću', Asfaltirati: 'asfaltiraću', Preusmeriti: 'preusmeriću', Graditi: 'gradiću', Kočiti: 'kočiću', Trubiti: 'trubiću',
  // 3 Aralık: nature2. teći -ći fiili, ayrı yazılır: teći ću.
  Teći: 'teći ću', 'Ulivati se': 'ulivaću se', 'Izliti se': 'izliću se', 'Isušiti se': 'isušiću se',
  // 3 Aralık: hobbies. plesti → plešću (mesti → mešću gibi, *plesću).
  'Kartati se': 'kartaću se', Plesti: 'plešću', Heklati: 'heklaću', Šiti: 'šiću', Pecati: 'pecaću', Jahati: 'jahaću', Roniti: 'roniću', Gajiti: 'gajiću', 'Učlaniti se': 'učlaniću se', 'Opustiti se': 'opustiću se',
  // 3 Aralık: family2. odrasti → odrašću (rasti → rašću gibi, *odrasću); umreti kuraldan: umreću.
  Ličiti: 'ličiću', 'Udati se': 'udaću se', 'Oženiti se': 'oženiću se', Krstiti: 'krstiću', Usvojiti: 'usvojiću', 'Roditi se': 'rodiću se', Odrasti: 'odrašću', Ostariti: 'ostariću', Umreti: 'umreću', Sahraniti: 'sahraniću',
  // 3 Aralık: home2. Hepsi kuraldan (-ti düşer, -ću): odvrnuću, renoviraću.
  Bušiti: 'bušiću', Curiti: 'curiću', Zalepiti: 'zalepiću', Zašrafiti: 'zašrafiću', Odvrnuti: 'odvrnuću', Rastaviti: 'rastaviću', Montirati: 'montiraću', Sastaviti: 'sastaviću', Zakucati: 'zakucaću', Renovirati: 'renoviraću',
  // 3 Aralık: food3.
  Puniti: 'puniću', Zasladiti: 'zasladiću',
};

/** Altı kişinin tamamı, birkaç temsilci fiilde (ayrı yazım, istisna, dönüşlü dâhil). */
const FULL: Record<string, string[]> = {
  Raditi: ['radiću', 'radićeš', 'radiće', 'radićemo', 'radićete', 'radiće'],
  Biti: ['biću', 'bićeš', 'biće', 'bićemo', 'bićete', 'biće'],
  Ići: ['ići ću', 'ići ćeš', 'ići će', 'ići ćemo', 'ići ćete', 'ići će'],
  Jesti: ['ješću', 'ješćeš', 'ješće', 'ješćemo', 'ješćete', 'ješće'],
  'Igrati se': ['igraću se', 'igraćeš se', 'igraće se', 'igraćemo se', 'igraćete se', 'igraće se'],
  Putovati: ['putovaću', 'putovaćeš', 'putovaće', 'putovaćemo', 'putovaćete', 'putovaće'],
};

const t = getMessages('tr');
const entryOf = (infinitive: string) => CONJUGATIONS.find((entry) => entry.infinitive === infinitive)!;

describe('gelecek zaman (futur I)', () => {
  it('kısa yardımcı biçimler hteti çekiminden okunur: ću ćeš će ćemo ćete će', () => {
    expect(PERSONS.map((item) => futureAuxiliary(item.person))).toEqual(['ću', 'ćeš', 'će', 'ćemo', 'ćete', 'će']);
  });

  it('tablo 256 fiilin tamamını kapsar', () => {
    expect(Object.keys(FUSED_JA).sort()).toEqual(CONJUGATIONS.map((entry) => entry.infinitive).sort());
  });

  it('kural + veri bağımsız 1. tekil tablosunu birebir üretir', () => {
    const mismatches = CONJUGATIONS.filter((entry) => fusedFuture(entry.wordId, entry.infinitive, 'ja') !== FUSED_JA[entry.infinitive]).map(
      (entry) => `${entry.infinitive}: beklenen ${FUSED_JA[entry.infinitive]}, kural ${fusedFuture(entry.wordId, entry.infinitive, 'ja')}`,
    );
    expect(mismatches).toEqual([]);
  });

  it('altı kişi temsilci fiillerde doğru (ayrı yazım, ješću, dönüşlü)', () => {
    for (const [infinitive, forms] of Object.entries(FULL)) {
      const entry = entryOf(infinitive);
      expect(PERSONS.map((item) => fusedFuture(entry.wordId, entry.infinitive, item.person))).toEqual(forms);
    }
  });

  it('yardımcı önde: "ja ću raditi", dönüşlüde "ja ću se igrati"', () => {
    expect(futurePhrase('ja', 'Raditi')).toBe('ja ću raditi');
    expect(futurePhrase('mi', 'Putovati')).toBe('mi ćemo putovati');
    expect(futurePhrase('ja', 'Igrati se')).toBe('ja ću se igrati');
  });

  it('"jesću" tuzağı: istisna kuraldan önce gelir', () => {
    const jesti = entryOf('Jesti');
    expect(fusedFuture(jesti.wordId, jesti.infinitive, 'ja')).toBe('ješću');
    expect(isSeparateFuture('Ići')).toBe(true);
    expect(isSeparateFuture('Piti')).toBe(false);
  });

  it('açıklama doğru dalı söyler', () => {
    const raditi = entryOf('Raditi');
    const ici = entryOf('Ići');
    const jesti = entryOf('Jesti');
    expect(explainFuture(t, raditi.wordId, raditi.infinitive, 'mi', 'auxiliary')).toBe(t.grammar.future.auxiliary('ćemo', 'raditi'));
    expect(explainFuture(t, raditi.wordId, raditi.infinitive, 'ja', 'fused')).toBe(t.grammar.future.fused('raditi', 'radiću'));
    expect(explainFuture(t, ici.wordId, ici.infinitive, 'ja', 'fused')).toBe(t.grammar.future.separate('ići', 'ići ću'));
    expect(explainFuture(t, jesti.wordId, jesti.infinitive, 'ja', 'fused')).toBe(t.grammar.future.irregular('jesti', 'ješću'));
  });

  describe('soru üretimi', () => {
    it('hteti ve moći sorulmaz, dönüşlü fiil yalnızca kaynaşık türde sorulur', () => {
      const word = (serbian: string) => INITIAL_VOCABULARY.find((item) => item.serbian === serbian)!;
      expect(canAskFuture(word('Hteti'), 'fused')).toBe(false);
      expect(canAskFuture(word('Moći'), 'auxiliary')).toBe(false);
      expect(canAskFuture(word('Igrati se'), 'auxiliary')).toBe(false);
      expect(canAskFuture(word('Igrati se'), 'fused')).toBe(true);
      expect(canAskFuture(word('Kuća'), 'fused')).toBe(false);
    });

    it('kısa kalıp yalnızca tümleçsiz doğal duran fiillerde (Oni će morati sutra. sorulmaz)', () => {
      const word = (serbian: string) => INITIAL_VOCABULARY.find((item) => item.serbian === serbian)!;
      // Elle yazıldı: tümleç isteyen fiiller (modal, geçişli, datifli).
      for (const serbian of ['Morati', 'Tešiti', 'Čekati', 'Imati', 'Dati', 'Pomagati', 'Trebati', 'Zavisiti']) {
        expect([serbian, canAskFutureFrame(word(serbian), 'fused')]).toEqual([serbian, false]);
        expect([serbian, canAskFutureFrame(word(serbian), 'auxiliary')]).toEqual([serbian, false]);
      }
      for (const serbian of ['Raditi', 'Putovati', 'Spavati', 'Ići', 'Doći', 'Večerati']) {
        expect([serbian, canAskFutureFrame(word(serbian), 'auxiliary')]).toEqual([serbian, true]);
      }
      expect(canAskFutureFrame(word('Igrati se'), 'fused')).toBe(true);
      expect(canAskFutureFrame(word('Igrati se'), 'auxiliary')).toBe(false);
      // Örnek cümleli dönüşüm sorusu için biçim kuralı yeterli; liste onu kısmaz.
      expect(canAskFuture(word('Morati'), 'auxiliary')).toBe(true);
    });

    it('konu testi tümleç isteyen fiili kısa kalıpta hiç sormaz', () => {
      const banned = new Set(['Morati', 'Tešiti', 'Čekati', 'Imati', 'Dati', 'Pomagati', 'Trebati', 'Zavisiti', 'Uzeti', 'Tražiti']);
      for (let run = 0; run < 30; run++) {
        const questions = generateGrammarQuiz('Future', { language: 'tr' }).flatMap((group) => group.questions);
        for (const question of questions) expect(banned.has(question.word.serbian)).toBe(false);
      }
    });

    it('konu testi: 12 soru, iki türden en az 5\'er, cevap tablodaki biçim, şıklar tekil', () => {
      const auxiliaries = new Set(['ću', 'ćeš', 'će', 'ćemo', 'ćete']);
      for (let run = 0; run < 10; run++) {
        const questions = generateGrammarQuiz('Future', { language: 'tr' }).flatMap((group) => group.questions);
        expect(questions).toHaveLength(12);
        const future = questions.filter((question) => question.type === 'future');
        for (const question of future) {
          expect(new Set(question.options).size).toBe(question.options.length);
          expect(question.options).toContain(question.correctAnswer);
        }
        // Doğru/yanlış önermeye dönen sorular türünü kaybeder; kalanlarda iki tür de bulunur.
        const sentences = questions.map((question) => question.contextSentence ?? '');
        const fusedCount = sentences.filter((sentence) => sentence.includes('sutra. (')).length;
        const auxCount = questions.length - fusedCount;
        expect(fusedCount).toBeGreaterThanOrEqual(FUTURE_QUIZ_MIN_PER_KIND);
        expect(auxCount).toBeGreaterThanOrEqual(FUTURE_QUIZ_MIN_PER_KIND);
        for (const question of future.filter((item) => !(item.contextSentence ?? '').includes('sutra. ('))) {
          expect(auxiliaries.has(question.correctAnswer)).toBe(true);
        }
      }
    });
  });
});
