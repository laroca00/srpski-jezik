import type { QuizQuestion, QuizQuestionType } from '@/types/quiz';
import type { MistakeEntry } from './mistakeBook';
import { getNounGender } from '@data/nounData';
import { toAccusative } from './accusative';
import { toLocative } from './locative';
import { toGenitive } from './genitive';
import { toInstrumental } from './instrumental';
import { toDative } from './dative';
import { toLatin } from './transliterate';

/**
 * Hâl karışıklıkları — saf kurallar, kaynak hata defteri.
 *
 * Kelime karışıklığı (kafa ⇄ voda) hangi kelimenin seçildiğini söyler; bu
 * modül hâl sorusunda seçilen yanlış biçimin NE olduğunu söyler: ismin yalın
 * hâli mi ("Idem u kuća"), başka bir hâli mi (lokativ yerine akuzatif:
 * "u kuću"), yoksa hiçbir hâle uymayan bir ek mi ("-u her şeye"). Hâl
 * sorusunun şıkları tam bu üç kaynaktan kurulur (quizService.caseDistractors).
 *
 * Ayrı tablo yok: hata defteri soruyu ve son yanlış cevabı zaten saklıyor,
 * doğru bilinen soru defterden çıkıyor. Karışıklık listesi böylece "şu an
 * hâlâ yapılan" hataları gösterir, düzelen kendiliğinden kaybolur.
 */

export type NounCase = 'accusative' | 'locative' | 'genitive' | 'instrumental' | 'dative';

/** Seçilen biçimin kaynağı. 'nominative': yalın hâl; 'ending': hiçbir hâle uymayan ek. */
export type ChosenForm = NounCase | 'nominative' | 'ending';

const CASE_OF_TYPE: Partial<Record<QuizQuestionType, NounCase>> = {
  accusative: 'accusative',
  locative: 'locative',
  genitive: 'genitive',
  instrumental: 'instrumental',
  dative: 'dative',
};

const CASE_ORDER: readonly NounCase[] = ['accusative', 'locative', 'genitive', 'instrumental', 'dative'];

const normalize = (form: string) => toLatin(form).trim().toLowerCase();

/**
 * Hâl sorusunda seçilen yanlış biçim neydi. Biçim birden çok hâle uyabilir
 * (oca: akuzatif ve genitiv); hepsi döner. Hâl sorusu değilse, cevap yoksa ya
 * da cevap doğruysa null.
 */
export function classifyCaseMistake(
  question: Pick<QuizQuestion, 'type' | 'word' | 'correctAnswer'>,
  selected: string | undefined,
): { asked: NounCase; chosen: ChosenForm[] } | null {
  const asked = CASE_OF_TYPE[question.type];
  if (!asked || !selected) return null;
  const picked = normalize(selected);
  if (!picked || picked === normalize(question.correctAnswer)) return null;

  const { word } = question;
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) return null;
  if (picked === normalize(word.serbian)) return { asked, chosen: ['nominative'] };

  const forms: Record<NounCase, string> = {
    accusative: toAccusative(word.serbian, noun),
    locative: toLocative(word.serbian, noun),
    genitive: toGenitive(word.serbian, noun),
    instrumental: toInstrumental(word.serbian, noun),
    dative: toDative(word.serbian, noun),
  };
  const chosen = CASE_ORDER.filter((name) => normalize(forms[name]) === picked);
  return { asked, chosen: chosen.length > 0 ? chosen : ['ending'] };
}

export interface CaseConfusion {
  asked: NounCase;
  chosen: ChosenForm[];
  /** Bu karışıklıktaki yanlışların toplamı (defter satırlarının wrongCount'u). */
  count: number;
  lastAt: number;
  /** En yeni örnek: seçilen biçim → doğrusu. */
  example: { wordId: string; selected: string; correct: string };
}

/**
 * Defter satırlarını yönlü hâl karışıklıklarına toplar: "lokativ yerine yalın"
 * ile "yalın yerine lokativ" farklı hatalardır (ikincisi zaten sorulmuyor).
 * En çok yapılan önce, eşitlikte en yeni önce.
 */
export function rankCaseConfusions(entries: readonly MistakeEntry[], limit: number): CaseConfusion[] {
  const groups = new Map<string, CaseConfusion>();
  for (const entry of entries) {
    const result = classifyCaseMistake(entry.question, entry.selectedAnswer);
    if (!result || !entry.selectedAnswer) continue;
    const key = `${result.asked}>${result.chosen.join('+')}`;
    const existing = groups.get(key);
    const newer = !existing || entry.lastAt >= existing.lastAt;
    groups.set(key, {
      asked: result.asked,
      chosen: result.chosen,
      count: (existing?.count ?? 0) + entry.wrongCount,
      lastAt: Math.max(existing?.lastAt ?? 0, entry.lastAt),
      example: newer
        ? { wordId: entry.question.word.id, selected: normalize(entry.selectedAnswer), correct: normalize(entry.question.correctAnswer) }
        : existing.example,
    });
  }
  return Array.from(groups.values())
    .sort((a, b) => b.count - a.count || b.lastAt - a.lastAt)
    .slice(0, limit);
}
