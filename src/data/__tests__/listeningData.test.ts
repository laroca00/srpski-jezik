import { DIALOGUE_LISTENING_QUESTIONS, getListeningStory } from '@data/listeningData';
import { DIALOGUES } from '@data/dialogueData';
import { getStoryById } from '@data/storyData';
import { generateListeningStoryQuiz } from '@services/quizService';
import { isComprehensionGiveaway } from '@utils/reading';

/**
 * 29 Kasım: diyalogların dinleyerek anlama soruları. Kanıt replikleri elle yazıldı
 * (dizinden türetilmedi): her sorunun cevabı bu Sırpça replikte duyulur.
 */
const EVIDENCE_LINES: Record<string, readonly string[]> = {
  d_restaurant: ['Da, imam rezervaciju za dvoje.', 'Ja sam vegetarijanac. Šta je vaša preporuka?', 'Odlično, uzimam supu.'],
  d_doctor: ['Da, imam visoku temperaturu.', 'Evo recepta. Pijte ovaj lek dva puta dnevno.', 'Blizu je, pored bolnice.'],
  d_shopping: ['Pet hiljada dinara. Danas je popust.', 'Imate li ovo u većoj veličini?', 'Odlično. Mogu li da platim karticom?'],
  d_directions: ['Idite pravo, pa skrenite levo kod banke.', 'Ne, pet minuta peške.', 'Autobus broj sedam. Kartu kupite kod vozača.'],
  d_cafe: ['Umoran sam, ali sam srećan.', 'Zato što imam novi posao.', 'U petak, posle posla.'],
  d_airport: ['Putujem u Istanbul.', 'Imam samo jednu torbu.', 'U redu. Let ima kašnjenje od pola sata.'],
};

describe('diyalogların dinleme soruları', () => {
  it('her diyaloğun 3 sorusu var ve kanıtları elle yazılan repliklerle aynı', () => {
    expect(Object.keys(DIALOGUE_LISTENING_QUESTIONS).sort()).toEqual(DIALOGUES.map((dialogue) => dialogue.id).sort());
    for (const dialogue of DIALOGUES) {
      const questions = DIALOGUE_LISTENING_QUESTIONS[dialogue.id];
      expect({ id: dialogue.id, lines: questions.map((question) => dialogue.lines[question.evidence]?.serbian) }).toEqual({ id: dialogue.id, lines: EVIDENCE_LINES[dialogue.id] });
    }
  });

  it('şıklar iki dilde eşli, tekrarsız ve en az üç', () => {
    for (const questions of Object.values(DIALOGUE_LISTENING_QUESTIONS)) {
      for (const question of questions) {
        expect(question.promptTr.trim()).not.toBe('');
        expect(question.promptEn.trim()).not.toBe('');
        expect(question.optionsTr.length).toBeGreaterThanOrEqual(3);
        expect(question.optionsEn.length).toBe(question.optionsTr.length);
        expect(new Set(question.optionsTr).size).toBe(question.optionsTr.length);
        expect(new Set(question.optionsEn).size).toBe(question.optionsEn.length);
      }
    }
  });

  it('hiçbir soru cevabı çeviriden birebir okutmaz (D2 kuralı), iki dilde de', () => {
    for (const dialogue of DIALOGUES) {
      const story = getListeningStory(dialogue.id)!;
      for (const language of ['tr', 'en'] as const) {
        expect({ id: dialogue.id, language, giveaways: story.questions.filter((question) => isComprehensionGiveaway(story, question, language)).map((question) => question.promptEn) }).toEqual({ id: dialogue.id, language, giveaways: [] });
      }
    }
  });

  it('getListeningStory: hikâye aynen, diyalog replikleri cümle olarak; bilinmeyen kimlik yok', () => {
    expect(getListeningStory('s_ana')).toBe(getStoryById('s_ana'));
    const cafe = getListeningStory('d_cafe')!;
    expect(cafe.sentences).toHaveLength(8);
    expect(cafe.sentences[0]).toEqual({ serbian: 'Ćao! Kako si? Izgledaš umorno.', turkish: 'Selam! Nasılsın? Yorgun görünüyorsun.', english: 'Hi! How are you? You look tired.' });
    expect(getListeningStory('d_yok')).toBeUndefined();
  });

  it('soru üreticisi: metinsiz dinleme sorusu, ilk şık doğru, kanıt açıklamada', () => {
    const questions = generateListeningStoryQuiz(getListeningStory('d_cafe')!, { language: 'en' }).flatMap((group) => group.questions);
    expect(questions.map((question) => question.correctAnswer)).toEqual(['Tired but happy', 'They got a job', 'On Friday evening']);
    expect(questions.every((question) => question.type === 'listening_comprehension')).toBe(true);
    expect(questions[0].listeningText).toContain('Umoran sam, ali sam srećan.');
    expect(questions[1].explanation).toContain('Zato što imam novi posao.');
    expect(questions[2].options).toHaveLength(3);
  });
});
