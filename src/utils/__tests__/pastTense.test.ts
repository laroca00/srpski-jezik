import {
  PARTICIPLE_EXCEPTION_IDS,
  buildPastTenseTable,
  getParticiple,
  isParticipleIrregular,
  pastTensePhrase,
} from '@utils/pastTense';
import { CONJUGATIONS } from '@data/conjugationData';

/**
 * Bağımsız doğruluk tablosu: 40 fiilin GERÇEK eril/dişil tekil ortacı.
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
};

const byId = new Map(CONJUGATIONS.map((entry) => [entry.wordId, entry]));

function participleOf(wordId: string) {
  const entry = byId.get(wordId);
  if (!entry) throw new Error(`Fiil yok: ${wordId}`);
  return getParticiple(entry.wordId, entry.infinitive);
}

describe('geçmiş zaman ortacı (radni pridev)', () => {
  it('40 fiilin tamamı kapsanır', () => {
    expect(Object.keys(TRUTH)).toHaveLength(CONJUGATIONS.length);
  });

  it.each(Object.entries(TRUTH))('%s doğru eril/dişil tekil biçimi verir', (wordId, expected) => {
    const participle = participleOf(wordId);
    expect(participle?.mSg).toBe(expected.mSg);
    expect(participle?.fSg).toBe(expected.fSg);
  });

  it('çoğunluk kuraldan, 5 fiil istisnadan gelir', () => {
    const irregular = Object.keys(TRUTH).filter((id) => isParticipleIrregular(id));
    expect(irregular).toHaveLength(5);
    expect(irregular.sort()).toEqual(['verbs_003', 'verbs_004', 'verbs_021', 'verbs_024', 'verbs_028']);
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
      for (const id of ['verbs_003', 'verbs_021', 'verbs_024', 'verbs_028']) {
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
    expect(PARTICIPLE_EXCEPTION_IDS).toHaveLength(5);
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
