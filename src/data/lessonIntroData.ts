/**
 * Kelime derslerinin girişi, örnek cümleleri ve kapanış mini diyaloğu (backlog D1,
 * 26 Kasım: "ders konusunu eksiksiz öğretsin"). Ders kimliğiyle bağlanır; ders ve
 * kelime kimlikleri değişmez.
 *
 * Kurallar (testli, bkz. `data/__tests__/lessonIntro.test.ts`):
 * - giriş 2-3 cümle, Türkçe ve İngilizce;
 * - tam 3 örnek cümle, 4-6 replikli mini diyalog; hepsi Latin, gelecek zaman yok;
 * - Sırpça metindeki her sözcük o derse kadar öğretilmiş bir kelimeden (ya da onun
 *   çekim / hâl biçiminden), testteki küçük işlev sözcüğü listesinden ya da kişi
 *   adından gelir: öğrenci diyalogda görmediği kelimeyle karşılaşmaz.
 *
 * İçerik ünite ünite müfredat sırasıyla yazılıyor; tamamlanan son ünite testteki
 * `D1_DONE_THROUGH_UNIT` sabitinde.
 */

export interface LessonExample {
  serbian: string;
  turkish: string;
  english: string;
}

export interface MiniDialogueLine {
  speakerTr: string;
  speakerEn: string;
  serbian: string;
  turkish: string;
  english: string;
}

export interface LessonIntro {
  introTr: string;
  introEn: string;
  examples: LessonExample[];
  dialogue: MiniDialogueLine[];
}

const ANA = { speakerTr: 'Ana', speakerEn: 'Ana' };
const MARKO = { speakerTr: 'Marko', speakerEn: 'Marko' };

const LESSON_INTROS: Record<string, LessonIntro> = {
  // u1: Merhaba ve Hoşça Kal (greetings 1-8)
  u1_l2: {
    introTr:
      'Sırpçada selam, günün saatine ve karşındaki kişiye göre değişir. Arkadaşına "Zdravo" ya da "Ćao", tanımadığın birine "Dobar dan" dersin. Ayrılırken "Doviđenja" resmî, "Vidimo se" samimidir.',
    introEn:
      'In Serbian the greeting depends on the time of day and on who you are talking to. To a friend you say "Zdravo" or "Ćao", to a stranger "Dobar dan". When you leave, "Doviđenja" is formal and "Vidimo se" is casual.',
    examples: [
      { serbian: 'Dobro jutro, Ana!', turkish: 'Günaydın, Ana!', english: 'Good morning, Ana!' },
      { serbian: 'Ćao, vidimo se!', turkish: 'Hoşça kal, görüşürüz!', english: 'Bye, see you!' },
      { serbian: 'Laku noć, Marko!', turkish: 'İyi geceler, Marko!', english: 'Good night, Marko!' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Zdravo, Marko!', turkish: 'Merhaba, Marko!', english: 'Hi, Marko!' },
      { ...MARKO, serbian: 'Ćao, Ana!', turkish: 'Selam, Ana!', english: 'Hi, Ana!' },
      { ...ANA, serbian: 'Laku noć!', turkish: 'İyi geceler!', english: 'Good night!' },
      { ...MARKO, serbian: 'Laku noć! Vidimo se!', turkish: 'İyi geceler! Görüşürüz!', english: 'Good night! See you!' },
    ],
  },
  // u1: Nezaket Sözleri (greetings 9-14, 21-23)
  u1_l3: {
    introTr:
      'Kibarlık sözleri günlük konuşmanın yarısıdır. "Hvala" teşekkür eder, "Molim" hem "lütfen" hem "rica ederim" demektir. "Siz" dediğin birine "Izvinite" ve "Izvolite", "sen" dediğine "Izvini" dersin: sondaki -te saygı katar.',
    introEn:
      'Polite words are half of everyday talk. "Hvala" thanks someone, and "Molim" means both "please" and "you\'re welcome". To someone you address formally you say "Izvinite" and "Izvolite", to a friend "Izvini": the final -te adds respect.',
    examples: [
      { serbian: 'Hvala, Marko! — Molim.', turkish: 'Teşekkürler, Marko! — Rica ederim.', english: 'Thanks, Marko! — You\'re welcome.' },
      { serbian: 'Kako si? — Dobro, hvala.', turkish: 'Nasılsın? — İyiyim, teşekkürler.', english: 'How are you? — Fine, thanks.' },
      { serbian: 'Izvolite! — Hvala.', turkish: 'Buyurun! — Teşekkürler.', english: 'Here you are! — Thank you.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvini!', turkish: 'Pardon!', english: 'Sorry!' },
      { ...MARKO, serbian: 'Ana! Zdravo! Kako si?', turkish: 'Ana! Merhaba! Nasılsın?', english: 'Ana! Hi! How are you?' },
      { ...ANA, serbian: 'Dobro, hvala. A ti?', turkish: 'İyiyim, teşekkürler. Ya sen?', english: 'Fine, thanks. And you?' },
      { ...MARKO, serbian: 'Dobro, hvala.', turkish: 'İyiyim, teşekkürler.', english: 'Fine, thanks.' },
      { ...ANA, serbian: 'Ćao, vidimo se!', turkish: 'Hoşça kal, görüşürüz!', english: 'Bye, see you!' },
      { ...MARKO, serbian: 'Ćao!', turkish: 'Hoşça kal!', english: 'Bye!' },
    ],
  },
};

export function getLessonIntro(lessonId: string): LessonIntro | undefined {
  return LESSON_INTROS[lessonId];
}

export const LESSON_INTRO_IDS: readonly string[] = Object.keys(LESSON_INTROS);
