import { useCallback, useState } from 'react';
import { ExerciseSession } from '@components/quiz/ExerciseSession';
import { useLocale } from '@context/LocaleContext';
import { buildQuizOptions } from '@services/quizService';
import { generateTopicExam, saveTopicExamResult, topicExamQuizId } from '@services/topicExamService';
import type { SessionResult } from '@hooks/useExerciseSession';
import type { LessonsStackScreenProps } from '@navigation/types';

/**
 * Konu sınavı (Ö1): 20 soru, geri bildirimsiz, tekrarsız, can harcamaz, ders
 * hakkı yemez. Sorular açılışta bir kez kurulur; sonuç kaydedilip döküm
 * ekranına geçilir.
 */
export function TopicExamScreen({ route, navigation }: LessonsStackScreenProps<'TopicExam'>) {
  const { language } = useLocale();
  const examRoute = route.params.route;
  const [groups] = useState(() => generateTopicExam(examRoute, language));

  const handleFinish = useCallback(
    ({ summary }: SessionResult) => {
      saveTopicExamResult(examRoute, summary.answers).catch((error) => console.warn('Konu sınavı sonucu kaydedilemedi:', error));
      navigation.replace('TopicExamResult', { route: examRoute, answers: summary.answers });
    },
    [examRoute, navigation],
  );

  return (
    <ExerciseSession
      categoryId={topicExamQuizId(examRoute)}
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
