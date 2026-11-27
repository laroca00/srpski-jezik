import { useCallback, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ExamEntryCard } from '@components/exam/ExamEntryCard';
import { useT } from '@context/LocaleContext';
import { getTopicExamStats, type ExamStats } from '@services/topicExamService';
import { examPercent, topicExamLength, type TopicExamRoute } from '@utils/topicExam';
import type { LessonsStackParamList } from '@navigation/types';

/**
 * Kural ekranında konu testinin altındaki sınav girişi (Ö1); en iyi ve son
 * sonucu gösterir (ekrana her dönüşte yeniden okunur).
 */
export function TopicExamButton({ route }: { route: TopicExamRoute }) {
  const copy = useT().topicExam;
  const navigation = useNavigation<NativeStackNavigationProp<LessonsStackParamList>>();
  const [stats, setStats] = useState<ExamStats | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getTopicExamStats(route)
        .then((value) => {
          if (!cancelled) setStats(value);
        })
        .catch((error) => console.warn('Konu sınavı sonuçları okunamadı:', error));
      return () => {
        cancelled = true;
      };
    }, [route]),
  );

  const summary =
    stats?.best && stats.last ? copy.stats(examPercent(stats.best.correct, stats.best.total), examPercent(stats.last.correct, stats.last.total)) : copy.never;

  return (
    <ExamEntryCard
      title={copy.title}
      subtitle={copy.subtitle(topicExamLength(route))}
      summary={summary}
      onPress={() => navigation.navigate('TopicExam', { route })}
    />
  );
}
