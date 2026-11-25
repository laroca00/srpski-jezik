import { ACCUSATIVE_FRAMES_BY_KIND } from '@data/caseRolesData';
import { LOCATIVE_PLACE_FRAMES, LOCATIVE_TOPIC_FRAMES } from '@data/locativeData';
import { GENITIVE_FRAMES_BY_KIND } from '@data/genitiveData';
import { INSTRUMENTAL_FRAMES_BY_KIND } from '@data/instrumentalData';
import { PERSON_FRAMES, TOWARD_FRAMES } from '@data/dativeData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { accusativeFrames, genitiveFrames, locativeFrames } from '@services/quizService';

/**
 * Hâl kalıp bankası (25 Kasım). Beklenen değerler kuraldan değil Sırpçadan:
 * hareket fiili + u/na akuzatif ister, durma fiili + u/na lokativ; "kod / od /
 * do / iz / sa / pre / posle" genitiv; "sa" + kişi instrumental; "prema" datif.
 */
const BANKS: Record<string, readonly string[]> = {
  'akuzatif eşya': ACCUSATIVE_FRAMES_BY_KIND.thing,
  'akuzatif kişi': ACCUSATIVE_FRAMES_BY_KIND.person,
  'akuzatif yer': ACCUSATIVE_FRAMES_BY_KIND.place,
  'lokativ yer': LOCATIVE_PLACE_FRAMES,
  'lokativ konu': LOCATIVE_TOPIC_FRAMES,
  'genitiv eşya': GENITIVE_FRAMES_BY_KIND.thing,
  'genitiv yer': GENITIVE_FRAMES_BY_KIND.place,
  'genitiv kişi': GENITIVE_FRAMES_BY_KIND.person,
  'genitiv gün': GENITIVE_FRAMES_BY_KIND.day,
  'instrumental kişi': INSTRUMENTAL_FRAMES_BY_KIND.person,
  'instrumental ulaşım': INSTRUMENTAL_FRAMES_BY_KIND.transport,
  'datif kişi': PERSON_FRAMES,
  'datif yön': TOWARD_FRAMES,
};

const words = (frame: string) => frame.toLowerCase().replace(/[.?,]/g, '').split(' ');
/** Boşluktan hemen önceki kelime (edat varsa edat). */
const beforeBlank = (frame: string) => {
  const before = frame.split('___')[0].trim().split(' ');
  return before[before.length - 1].toLowerCase();
};

const MOTION = ['idem', 'idemo', 'ide', 'idu', 'žurim', 'dolazim', 'vodim'];
const STAYING = ['sam', 'smo', 'je', 'su', 'čekam', 'vidimo'];
const FUTURE = ['ću', 'ćeš', 'će', 'ćemo', 'ćete'];

describe('hâl kalıp bankası', () => {
  it.each(Object.entries(BANKS))('%s: en az 10 kalıp, hepsi farklı', (_, frames) => {
    expect(frames.length).toBeGreaterThanOrEqual(10);
    expect(new Set(frames).size).toBe(frames.length);
  });

  it.each(Object.entries(BANKS))('%s: tek boşluk, büyük harfle başlar, nokta ya da soru işaretiyle biter', (_, frames) => {
    for (const frame of frames) {
      expect([frame, frame.split('___').length]).toEqual([frame, 2]);
      expect([frame, /^[A-ZČĆŠŽĐ]/.test(frame), /[.?]$/.test(frame)]).toEqual([frame, true, true]);
      expect([frame, /\s{2,}/.test(frame)]).toEqual([frame, false]);
    }
  });

  it.each(Object.entries(BANKS))('%s: Latin, gelecek zaman yok', (_, frames) => {
    for (const frame of frames) {
      expect([frame, /[Ѐ-ӿ]/.test(frame)]).toEqual([frame, false]);
      expect([frame, words(frame).filter((word) => FUTURE.includes(word))]).toEqual([frame, []]);
    }
  });

  it('akuzatif yer kalıbı yön anlatır (hareket fiili + u/na), lokativ yer kalıbı durmayı', () => {
    for (const frame of ACCUSATIVE_FRAMES_BY_KIND.place) {
      if (frame === 'Tražim ___.') continue;
      expect([frame, beforeBlank(frame)]).toEqual([frame, '{p}']);
      expect([frame, words(frame).some((word) => MOTION.includes(word))]).toEqual([frame, true]);
    }
    for (const frame of LOCATIVE_PLACE_FRAMES) {
      expect([frame, beforeBlank(frame)]).toEqual([frame, '{p}']);
      expect([frame, words(frame).some((word) => MOTION.includes(word))]).toEqual([frame, false]);
      expect([frame, words(frame).some((word) => STAYING.includes(word))]).toEqual([frame, true]);
    }
  });

  it('edat hâle uyar', () => {
    for (const frame of LOCATIVE_TOPIC_FRAMES) expect([frame, beforeBlank(frame)]).toEqual([frame, 'o']);
    for (const frame of GENITIVE_FRAMES_BY_KIND.place) expect([frame, beforeBlank(frame)]).toEqual([frame, '{p}']);
    for (const frame of GENITIVE_FRAMES_BY_KIND.person) expect([frame, ['kod', 'od'].includes(beforeBlank(frame))]).toEqual([frame, true]);
    for (const frame of GENITIVE_FRAMES_BY_KIND.day) expect([frame, ['do', 'pre', 'posle'].includes(beforeBlank(frame))]).toEqual([frame, true]);
    for (const frame of INSTRUMENTAL_FRAMES_BY_KIND.person) expect([frame, beforeBlank(frame)]).toEqual([frame, 'sa']);
    for (const frame of TOWARD_FRAMES) expect([frame, beforeBlank(frame)]).toEqual([frame, 'prema']);
    // Ulaşım ve datif kişi edatsızdır: "Idem autobusom", "Pomažem bratu".
    const prepositions = ['u', 'na', 'o', 'sa', 'kod', 'od', 'do', 'iz', 'prema', 'za'];
    for (const frame of [...INSTRUMENTAL_FRAMES_BY_KIND.transport, ...PERSON_FRAMES]) {
      expect([frame, prepositions.includes(beforeBlank(frame))]).toEqual([frame, false]);
    }
  });

  it('edat yer tutucusu kelimenin kendi edatıyla dolar', () => {
    const word = (id: string) => INITIAL_VOCABULARY.find((item) => item.id === id)!;
    // Škola: u školu / u školi / iz škole; Posao: na posao / na poslu / sa posla.
    expect(accusativeFrames(word('places_003'), 'place')).toContain('Idem u ___.');
    expect(accusativeFrames(word('places_004'), 'place')).toContain('Idem na ___.');
    expect(locativeFrames(word('places_003'), 'place')).toContain('Ja sam u ___.');
    expect(locativeFrames(word('places_004'), 'place')).toContain('Ja sam na ___.');
    expect(genitiveFrames(word('places_003'), 'place')).toContain('Izlazim iz ___.');
    expect(genitiveFrames(word('places_004'), 'place')).toContain('Izlazim sa ___.');
    const all = [
      ...accusativeFrames(word('places_004'), 'place'),
      ...locativeFrames(word('places_004'), 'place'),
      ...genitiveFrames(word('places_004'), 'place'),
    ];
    expect(all.filter((frame) => frame.includes('{p}'))).toEqual([]);
  });
});
