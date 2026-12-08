import { COMPARABLE_IDS, COMPARISON_ITEMS } from '@data/comparisonData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { agreeComparative, comparableAdjective, comparisonBaseId, solveComparison } from '@utils/comparison';
import { findInflectedMatch } from '@utils/dictionary';

/** BAĞIMSIZ doğruluk tablosu: dil bilgisinden yazıldı, kuraldan türetilmedi. */
const COMPARATIVES = `
dobar bolji, veliki veći, mali manji, lep lepši, lak lakši, mek mekši, brz brži, mlad mlađi, težak teži, visok viši, nizak niži,
dug duži, kratak kraći, širok širi, uzak uži, debeo deblji, tanak tanji, jak jači, tih tiši, tvrd tvrđi, sladak slađi, gorak gorči,
skup skuplji, glup gluplji, grub grublji, dubok dublji, plitak plići, dalek dalji, blizak bliži, redak ređi, čest češći, gust gušći,
drag draži, gladak glađi, nov noviji, star stariji, topao topliji, hladan hladniji, spor sporiji, srećan srećniji, umoran umorniji,
slab slabiji, bogat bogatiji, siromašan siromašniji, čist čistiji, prljav prljaviji, važan važniji, zanimljiv zanimljiviji,
dosadan dosadniji, tužan tužniji, miran mirniji, zdrav zdraviji, ljubazan ljubazniji, pametan pametniji, vredan vredniji,
hrabar hrabriji, glasan glasniji, kiseo kiseliji, slan slaniji, svež svežiji, moderan moderniji, poznat poznatiji, taman tamniji,
svetao svetliji, uspešan uspešniji, udoban udobniji, prostran prostraniji, mračan mračniji, uredan uredniji, jednostavan jednostavniji,
prijatan prijatniji, opasan opasniji, bezbedan bezbedniji, jeftin jeftiniji, veseo veseliji, oštar oštriji, ukusan ukusniji,
koristan korisniji, iskren iskreniji, ozbiljan ozbiljniji, strpljiv strpljiviji, popularan popularniji, nežan nežniji, jasan jasniji,
povoljan povoljniji, kvalitetan kvalitetniji, elegantan elegantniji, radoznao radoznaliji, skroman skromniji, uporan uporniji,
smešan smešniji, iskusan iskusniji, pouzdan pouzdaniji, zabavan zabavniji, krupan krupniji, sitan sitniji`;

const TABLE = Object.fromEntries(COMPARATIVES.trim().split(/,\s*/).map((pair) => pair.split(' ')));

describe('karşılaştırma biçimleri', () => {
  it('bütün sıfatlar bağımsız tabloyla aynı', () => {
    const actual = Object.fromEntries(
      COMPARABLE_IDS.map((id) => {
        const adjective = comparableAdjective(id);
        if (!adjective) throw new Error(id);
        return [adjective.forms.m, adjective.comparative];
      }),
    );
    expect(actual).toEqual(TABLE);
  });

  it('nötr hep -e (širi → šire), dişil -a', () => {
    expect(agreeComparative('širi', 'n')).toBe('šire');
    expect(agreeComparative('bolji', 'f')).toBe('bolja');
  });

  it('derste öğretilen her karşılaştırma kelimesi bir sıfata bağlanır (gori hariç: loš soruda yok)', () => {
    const orphan = INITIAL_VOCABULARY.filter((word) => word.tags.includes('comparative') && !comparisonBaseId(word)).map((word) => word.serbian);
    expect(orphan).toEqual(['Gori', 'Najgori']);
  });

  it('sözlükte bolja → Bolji', () => {
    const word = INITIAL_VOCABULARY.find((item) => item.serbian === 'Bolji')!;
    expect(findInflectedMatch(word, 'bolja')?.form).toBe('bolja');
  });
});

describe('karşılaştırma soruları', () => {
  it('her cümlede tek boşluk, en az üç çeldirici; doğru cevap çeldiricide yok', () => {
    for (const item of COMPARISON_ITEMS) {
      const solved = solveComparison(item)!;
      expect(item.sentence.split('___')).toHaveLength(2);
      expect(solved.distractors.length).toBeGreaterThanOrEqual(3);
      expect(solved.distractors).not.toContain(solved.answer);
      if (item.degree === 'comparative') expect(item.sentence).toMatch(/___ (od|nego) /);
    }
  });

  it('elle örnekler', () => {
    const answers = COMPARISON_ITEMS.map((item) => item.sentence.replace('___', solveComparison(item)!.answer));
    for (const sentence of ['Ova kafa je bolja od one.', 'Mačke su pametnije od pasa.', 'Vaši telefoni su noviji od naših.', 'Bajkal je najdublje jezero na svetu.', 'Gepard je najbrža životinja na svetu.']) {
      expect(answers).toContain(sentence);
    }
  });
});
