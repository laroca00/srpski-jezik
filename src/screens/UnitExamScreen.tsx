import { useCallback, useState } from 'react';
import { ExerciseSession } from '@components/quiz/ExerciseSession';
import { useLocale } from '@context/LocaleContext';
import { buildQuizOptions } from '@services/quizService';
import { generateUnitExam, saveUnitExamResult, unitExamQuizId } from '@services/unitExamService';
import type { SessionResult } from '@hooks/useExerciseSession';
import type { LessonsStackScreenProps } from '@navigation/types';

/**
 * Ünite sonu sınavı (Ö6): 15 soru, konu sınavıyla aynı sınav modu (geri bildirim,
 * tekrar, can ve ders hakkı yok). Sorular açılışta bir kez kurulur.
 */
export function UnitExamScreen({ route, navigation }: LessonsStackScreenProps<'UnitExam'>) {
  const { language } = useLocale();
  const { unitId } = route.params;
  const [groups] = useState(() => generateUnitExam(unitId, language));

  const handleFinish = useCallback(
    ({ summary }: SessionResult) => {
      saveUnitExamResult(unitId, summary.answers).catch((error) => console.warn('Ünite sınavı sonucu kaydedilemedi:', error));
      navigation.replace('UnitExamResult', { unitId, answers: summary.answers });
    },
    [unitId, navigation],
  );

  return (
    <ExerciseSession
      categoryId={unitExamQuizId(unitId)}
      words={[]}
      groups={groups}
      options={buildQuizOptions([], 'latin', { language })}
      heartsMode="none"
      exam
      onFinish={handleFinish}
      onExit={() => navigation.goBack()}
    />
  );
}
