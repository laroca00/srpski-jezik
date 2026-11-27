import { useCallback, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScriptText } from '@components/common/ScriptText';
import { ExamEntryCard } from '@components/exam/ExamEntryCard';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { getUnitExamStats } from '@services/unitExamService';
import type { ExamStats } from '@services/topicExamService';
import { examPercent } from '@utils/topicExam';
import { UNIT_EXAM_LENGTH, unitExamStatus } from '@utils/unitExam';
import type { Colors } from '@design/colors';
import type { LessonsStackParamList } from '@navigation/types';

/**
 * Ünite sayfasında derslerin altındaki sınav girişi (Ö6). Tekrar dersi bitmeden
 * yalnızca bir not; sonra en iyi / son puanlı kart, %80 altında "tekrar et".
 */
export function UnitExamButton({ unitId, reviewCompleted }: { unitId: string; reviewCompleted: boolean }) {
  const styles = useThemedStyles(createStyles);
  const copy = useT().unitExam;
  const navigation = useNavigation<NativeStackNavigationProp<LessonsStackParamList>>();
  const [stats, setStats] = useState<ExamStats | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getUnitExamStats(unitId)
        .then((value) => {
          if (!cancelled) setStats(value);
        })
        .catch((error) => console.warn('Ünite sınavı sonuçları okunamadı:', error));
      return () => {
        cancelled = true;
      };
    }, [unitId]),
  );

  const status = unitExamStatus(reviewCompleted, stats?.best ?? null);
  if (status === 'locked') return <ScriptText style={styles.locked}>{copy.locked}</ScriptText>;

  const summary =
    stats?.best && stats.last ? copy.stats(examPercent(stats.best.correct, stats.best.total), examPercent(stats.last.correct, stats.last.total)) : copy.never;

  return (
    <ExamEntryCard
      title={copy.title}
      subtitle={copy.subtitle(UNIT_EXAM_LENGTH)}
      summary={summary}
      hint={status === 'retry' ? copy.retryHint : undefined}
      onPress={() => navigation.navigate('UnitExam', { unitId })}
    />
  );
}

function createStyles(colors: Colors) {
  return {
    locked: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
  };
}
