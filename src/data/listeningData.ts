import type { ComprehensionQuestion, Dialogue, Story } from '@/types/reading';
import { getDialogueById } from './dialogueData';
import { getStoryById } from './storyData';

/**
 * Diyalogların dinleyerek anlama soruları (29 Kasım, backlog "Diyaloglara dinleme
 * anlama soruları"). Elle yazıldı; `evidence` cevabın geçtiği repliğin sırası
 * (`lines` dizisinde, 0'dan). Hikâye sorularındaki D2 kuralı burada da geçerli:
 * doğru şık çeviride birebir geçmez (çıkarım ya da başka sözle), yalnız çeviriyi
 * eşleştirerek cevaplanamaz. İlk şık doğru cevaptır.
 */
export const DIALOGUE_LISTENING_QUESTIONS: Readonly<Record<string, readonly ComprehensionQuestion[]>> = {
  d_restaurant: [
    {
      promptTr: 'Kaç kişi yemek yiyecek?',
      promptEn: 'How many people are eating?',
      optionsTr: ['Konuşan ve bir kişi daha', 'Yalnızca konuşan', 'Kalabalık bir grup'],
      optionsEn: ['The speaker and one other person', 'Only the speaker', 'A big group'],
      evidence: 1,
    },
    {
      promptTr: 'Konuşan neden et istemiyor?',
      promptEn: 'Why does the speaker not want meat?',
      optionsTr: ['Vejetaryen olduğu için', 'Hasta olduğu için', 'Restoranda et olmadığı için'],
      optionsEn: ['Because they are vegetarian', 'Because they are ill', 'Because the restaurant has no meat'],
      evidence: 5,
    },
    {
      promptTr: 'Konuşan sonunda ne yiyor?',
      promptEn: 'What does the speaker end up eating?',
      optionsTr: ['Garsonun önerdiği yemeği', 'Bir tabak et', 'Yalnızca ekmek'],
      optionsEn: ['The dish the waiter recommends', 'A plate of meat', 'Only bread'],
      evidence: 7,
    },
  ],
  d_doctor: [
    {
      promptTr: 'Hastanın şikâyeti ne?',
      promptEn: 'What is wrong with the patient?',
      optionsTr: ['Başı ağrıyor ve ateşi var', 'Yalnızca karnı ağrıyor', 'Kendini iyi hissediyor'],
      optionsEn: ['A headache and a fever', 'Only a stomach ache', 'Nothing, they feel fine'],
      evidence: 3,
    },
    {
      promptTr: 'İlaç ne sıklıkla alınacak?',
      promptEn: 'How often should the medicine be taken?',
      optionsTr: ['Her gün iki defa', 'Günde bir defa', 'Haftada iki defa'],
      optionsEn: ['Two times every day', 'Once a day', 'Twice a week'],
      evidence: 4,
    },
    {
      promptTr: 'Eczane nerede?',
      promptEn: 'Where is the pharmacy?',
      optionsTr: ['Hastaneye yakın', 'Bankanın yanında', 'Şehrin dışında'],
      optionsEn: ['Near the hospital', 'Next to the bank', 'Outside the city'],
      evidence: 6,
    },
  ],
  d_shopping: [
    {
      promptTr: 'Ceket bugün neden daha ucuz?',
      promptEn: 'Why is the jacket cheaper today?',
      optionsTr: ['İndirim olduğu için', 'Eski bir ceket olduğu için', 'Küçük beden olduğu için'],
      optionsEn: ['There is a sale', 'It is an old jacket', 'It is a small size'],
      evidence: 2,
    },
    {
      promptTr: 'Müşteri ne istiyor?',
      promptEn: 'What does the customer ask for?',
      optionsTr: ['Bir beden büyüğünü', 'Başka bir rengi', 'Daha ucuz bir ceketi'],
      optionsEn: ['One size up', 'A different colour', 'A cheaper jacket'],
      evidence: 3,
    },
    {
      promptTr: 'Müşteri nasıl ödemek istiyor?',
      promptEn: 'How does the customer want to pay?',
      optionsTr: ['Banka kartıyla', 'Nakit parayla', 'Avroyla'],
      optionsEn: ['With a bank card', 'In cash', 'In euros'],
      evidence: 5,
    },
  ],
  d_directions: [
    {
      promptTr: 'Bankaya gelince ne yapmalı?',
      promptEn: 'What should you do at the bank?',
      optionsTr: ['Sola dönmek', 'Sağa dönmek', 'Otobüse binmek'],
      optionsEn: ['Go left', 'Go right', 'Get on the bus'],
      evidence: 1,
    },
    {
      promptTr: 'Otogar uzak mı?',
      promptEn: 'Is the bus station far?',
      optionsTr: ['Hayır, yürüyerek gidilebilir', 'Evet, taksi gerekiyor', 'Evet, bir saat sürüyor'],
      optionsEn: ['No, you can walk there', 'Yes, you need a taxi', 'Yes, it takes an hour'],
      evidence: 3,
    },
    {
      promptTr: 'Otobüs bileti nereden alınır?',
      promptEn: 'Where do you buy the bus ticket?',
      optionsTr: ['Otobüste, şoförden', 'Bir gişeden', 'İnternetten'],
      optionsEn: ['On the bus, from the driver', 'At a ticket office', 'Online'],
      evidence: 5,
    },
  ],
  d_cafe: [
    {
      promptTr: 'Konuşan nasıl hissediyor?',
      promptEn: 'How does the speaker feel?',
      optionsTr: ['Yorgun ama mutlu', 'Hasta ve mutsuz', 'Dinlenmiş ve sakin'],
      optionsEn: ['Tired but happy', 'Ill and unhappy', 'Rested and calm'],
      evidence: 1,
    },
    {
      promptTr: 'Konuşan neden mutlu?',
      promptEn: 'Why is the speaker happy?',
      optionsTr: ['İş bulduğu için', 'Tatile çıktığı için', 'Kahve içtiği için'],
      optionsEn: ['They got a job', 'They are going on holiday', 'They are drinking coffee'],
      evidence: 5,
    },
    {
      promptTr: 'Sinemaya ne zaman gidiyorlar?',
      promptEn: 'When are they going to the cinema?',
      optionsTr: ['Cuma akşamı', 'Cumartesi sabahı', 'Bu akşam'],
      optionsEn: ['On Friday evening', 'On Saturday morning', 'Tonight'],
      evidence: 7,
    },
  ],
  d_airport: [
    {
      promptTr: 'Yolcu hangi ülkeye gidiyor?',
      promptEn: 'Which country is the passenger going to?',
      optionsTr: ['Türkiye’ye', 'Sırbistan’a', 'Avusturya’ya'],
      optionsEn: ['To Turkey', 'To Serbia', 'To Austria'],
      evidence: 3,
    },
    {
      promptTr: 'Yolcunun kaç çantası var?',
      promptEn: 'How many bags does the passenger have?',
      optionsTr: ['Tek bir tane', 'İki tane', 'Hiç yok'],
      optionsEn: ['Just one', 'Two', 'None'],
      evidence: 5,
    },
    {
      promptTr: 'Uçuşta ne sorun var?',
      promptEn: 'What is wrong with the flight?',
      optionsTr: ['Otuz dakika geç kalkıyor', 'İptal edildi', 'Kapısı değişti'],
      optionsEn: ['It leaves thirty minutes late', 'It is cancelled', 'Its gate has changed'],
      evidence: 6,
    },
  ],
};

/** Diyalog, dinleme ekranının ve soru üreticisinin beklediği biçimde: replikler cümle olur. */
export function dialogueAsStory(dialogue: Dialogue, questions: readonly ComprehensionQuestion[]): Story {
  return {
    id: dialogue.id,
    titleTr: dialogue.titleTr,
    titleEn: dialogue.titleEn,
    icon: dialogue.icon,
    sentences: dialogue.lines.map(({ serbian, turkish, english }) => ({ serbian, turkish, english })),
    questions: [...questions],
  };
}

/** Dinleme modunda açılabilen metin: hikâye ya da anlama sorusu yazılmış diyalog. */
export function getListeningStory(id: string): Story | undefined {
  const story = getStoryById(id);
  if (story) return story;
  const dialogue = getDialogueById(id);
  const questions = DIALOGUE_LISTENING_QUESTIONS[id];
  return dialogue && questions ? dialogueAsStory(dialogue, questions) : undefined;
}

export function hasListeningQuestions(dialogueId: string): boolean {
  return (DIALOGUE_LISTENING_QUESTIONS[dialogueId]?.length ?? 0) > 0;
}
