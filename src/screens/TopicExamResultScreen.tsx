import { ExamResultView } from '@components/exam/ExamResultView';
import { useT } from '@context/LocaleContext';
import { topicExamPassed } from '@utils/topicExam';
import type { LessonsStackScreenProps } from '@navigation/types';

/** Konu sınavının sonu (Ö1): puan, beceri dökümü, yanlışların doğrusu ve kuralı. */
export function TopicExamResultScreen({ route, navigation }: LessonsStackScreenProps<'TopicExamResult'>) {
  const t = useT();
  return (
    <ExamResultView
      title={t.topicExam.title}
      answers={route.params.answers}
      passed={topicExamPassed}
      onRetake={() => navigation.replace('TopicExam', { route: route.params.route })}
      onDone={() => navigation.goBack()}
    />
  );
}
