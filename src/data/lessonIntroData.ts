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
  // u2: Tanışma Kalıpları (greetings 15-20, 24-26)
  u2_l1: {
    introTr:
      'Tanışırken önce adını söylersin: "Zovem se Ana" ya da "Ja sam Ana". Karşındakine "Kako se zoveš?" (sen) ya da "Kako se zovete?" (siz) diye sorarsın. Tanışma "Drago mi je" ile kapanır.',
    introEn:
      'When you meet someone, you first give your name: "Zovem se Ana" or "Ja sam Ana". You ask "Kako se zoveš?" (informal) or "Kako se zovete?" (formal). An introduction ends with "Drago mi je".',
    examples: [
      { serbian: 'Zovem se Marko. Drago mi je!', turkish: 'Benim adım Marko. Memnun oldum!', english: 'My name is Marko. Nice to meet you!' },
      { serbian: 'Odakle si? — Ja sam iz Turske.', turkish: 'Nerelisin? — Ben Türkiye\'denim.', english: 'Where are you from? — I\'m from Turkey.' },
      { serbian: 'Kako se zovete? — Ja sam Ana.', turkish: 'Adınız ne? — Ben Ana.', english: 'What is your name? — I\'m Ana.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Zdravo! Ja sam Marko. Kako se zoveš?', turkish: 'Merhaba! Ben Marko. Adın ne?', english: 'Hi! I\'m Marko. What\'s your name?' },
      { ...ANA, serbian: 'Zovem se Ana. Drago mi je!', turkish: 'Benim adım Ana. Memnun oldum!', english: 'My name is Ana. Nice to meet you!' },
      { ...MARKO, serbian: 'Drago mi je. Odakle si?', turkish: 'Memnun oldum. Nerelisin?', english: 'Nice to meet you. Where are you from?' },
      { ...ANA, serbian: 'Ja sam iz Turske.', turkish: 'Ben Türkiye\'denim.', english: 'I\'m from Turkey.' },
      { ...MARKO, serbian: 'Prijatno, Ana! Vidimo se!', turkish: 'İyi günler, Ana! Görüşürüz!', english: 'Have a nice day, Ana! See you!' },
      { ...ANA, serbian: 'Prijatno!', turkish: 'İyi günler!', english: 'Have a nice day!' },
    ],
  },
  // u2: En Temel Fiiller (verbs 1-8), çekim dersinden (u2_l2) sonra
  u2_l3: {
    introTr:
      'Bu sekiz fiil Sırpçanın iskeleti: olmak, sahip olmak, gitmek, yemek, içmek, uyumak, çalışmak, yaşamak. Fiil kişiye göre ek alır: ja radim, ti radiš, mi radimo. Ek kimin yaptığını zaten söylediği için özne zamiri çoğu zaman düşer.',
    introEn:
      'These eight verbs are the backbone of Serbian: to be, to have, to go, to eat, to drink, to sleep, to work, to live. The verb takes an ending for each person: ja radim, ti radiš, mi radimo. Because the ending already says who does it, the subject pronoun is often dropped.',
    examples: [
      { serbian: 'Ja radim, a ti spavaš.', turkish: 'Ben çalışıyorum, sen ise uyuyorsun.', english: 'I\'m working, and you\'re sleeping.' },
      { serbian: 'Mi jedemo i pijemo.', turkish: 'Yiyip içiyoruz.', english: 'We are eating and drinking.' },
      { serbian: 'Mi smo iz Turske.', turkish: 'Biz Türkiye\'deniz.', english: 'We are from Turkey.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Zdravo, Ana! Kako si?', turkish: 'Merhaba, Ana! Nasılsın?', english: 'Hi, Ana! How are you?' },
      { ...ANA, serbian: 'Dobro sam, hvala. Jedem i pijem. A ti?', turkish: 'İyiyim, teşekkürler. Yiyip içiyorum. Ya sen?', english: 'I\'m fine, thanks. I\'m eating and drinking. And you?' },
      { ...MARKO, serbian: 'Ja radim. Laku noć!', turkish: 'Ben çalışıyorum. İyi geceler!', english: 'I\'m working. Good night!' },
      { ...ANA, serbian: 'Laku noć! Vidimo se!', turkish: 'İyi geceler! Görüşürüz!', english: 'Good night! See you!' },
    ],
  },
};

export function getLessonIntro(lessonId: string): LessonIntro | undefined {
  return LESSON_INTROS[lessonId];
}

export const LESSON_INTRO_IDS: readonly string[] = Object.keys(LESSON_INTROS);
