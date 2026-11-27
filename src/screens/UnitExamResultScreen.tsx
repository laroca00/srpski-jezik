import { ExamResultView } from '@components/exam/ExamResultView';
import { useT } from '@context/LocaleContext';
import { getUnitById } from '@data/lessonData';
import { unitExamPassed } from '@utils/unitExam';
import type { LessonsStackScreenProps } from '@navigation/types';

/** Ünite sınavının sonu (Ö6): %80 altında tekrar dersine yönlendirir. */
export function UnitExamResultScreen({ route, navigation }: LessonsStackScreenProps<'UnitExamResult'>) {
  const t = useT();
  const { unitId, answers } = route.params;
  const review = getUnitById(unitId)?.lessons.find((lesson) => lesson.kind === 'review');
  return (
    <ExamResultView
      title={t.unitExam.title}
      answers={answers}
      passed={unitExamPassed}
      failedHint={t.unitExam.retryHint}
      failedAction={review ? { label: t.unitExam.goReview, onPress: () => navigation.replace('LessonDetail', { lessonId: review.id }) } : undefined}
      onRetake={() => navigation.replace('UnitExam', { unitId })}
      onDone={() => navigation.goBack()}
    />
  );
}
