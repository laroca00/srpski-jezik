import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { getTopicExamStats, type TopicExamResult } from '@services/topicExamService';
import { examPercent, topicExamLength, type TopicExamRoute } from '@utils/topicExam';
import type { Colors } from '@design/colors';
import type { LessonsStackParamList } from '@navigation/types';

/**
 * Kural ekranında konu testinin altındaki sınav girişi (Ö1). Ekranın dolu renkli
 * bloğu konu testi olduğu için bu düz yüzeyli basılabilir kart; en iyi ve son
 * sonucu gösterir (ekrana her dönüşte yeniden okunur).
 */
export function TopicExamButton({ route }: { route: TopicExamRoute }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const copy = useT().topicExam;
  const navigation = useNavigation<NativeStackNavigationProp<LessonsStackParamList>>();
  const [stats, setStats] = useState<{ best: TopicExamResult | null; last: TopicExamResult | null } | null>(null);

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
    <LedgePressable
      onPress={() => navigation.navigate('TopicExam', { route })}
      faceColor={colors.background.surface}
      ledgeColor={colors.border.ledge}
      borderColor={colors.border.default}
      borderRadius={radius.lg}
      depth={4}
      containerStyle={styles.wrap}
      style={styles.face}
      accessibilityRole="button"
      accessibilityLabel={`${copy.title}. ${copy.subtitle(topicExamLength(route))} ${summary}`}
    >
      <View style={styles.textBlock}>
        <ScriptText style={styles.title}>{copy.title}</ScriptText>
        <ScriptText style={styles.subtitle}>{copy.subtitle(topicExamLength(route))}</ScriptText>
        <ScriptText style={styles.stats}>{summary}</ScriptText>
      </View>
      <Ionicons name="chevron-forward" size={22} color={colors.text.secondary} />
    </LedgePressable>
  );
}

function createStyles(colors: Colors) {
  return {
    wrap: { marginTop: spacing.md },
    face: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, padding: spacing.lg },
    textBlock: { flexShrink: 1, flexGrow: 1, gap: spacing.xs },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
    stats: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
