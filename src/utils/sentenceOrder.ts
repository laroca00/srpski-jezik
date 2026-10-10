/**
 * Cümle kurma (kelime sıralama) sorusunun parçalayıcısı.
 *
 * Noktalama parçalardan atılır: "kako si?" kutucukları "kako" + "si" olur,
 * soru işareti bir kelime değil. Büyük harf ise KORUNUR — cümlenin ilk kelimesi
 * büyük harfle başladığı için başlangıcı ele verir. Bu bilinçli bir ipucu:
 * Sırpçada kelime sırası esnektir ("Pijem kafu ujutru" / "Ujutru pijem kafu"),
 * yalnızca kaynak cümle doğru sayıldığı için başlangıç noktasını vermek, doğru
 * ama farklı bir dizilişin yanlış sayılma ihtimalini ciddi ölçüde düşürür.
 */
export const SENTENCE_MIN_TOKENS = 3;
export const SENTENCE_MAX_TOKENS = 7;

export function tokenizeSentence(sentence: string): string[] {
  return sentence
    .split(/\s+/)
    .map((token) => token.replace(/^[„"'(¿¡]+|[.,!?;:"')]+$/g, ''))
    .filter((token) => token.length > 0);
}

export function isOrderableSentence(sentence: string): boolean {
  const tokens = tokenizeSentence(sentence);
  return tokens.length >= SENTENCE_MIN_TOKENS && tokens.length <= SENTENCE_MAX_TOKENS;
}

export function joinTokens(tokens: string[]): string {
  return tokens.join(' ');
}
