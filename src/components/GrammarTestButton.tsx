import { Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { KilimBand } from '@components/KilimBand';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { ALL_LESSONS } from '@data/lessonData';
import { GRAMMAR_QUIZ_LENGTH } from '@services/quizService';
import type { Colors } from '@design/colors';
import type { GrammarRoute } from '@/types/lesson';
import type { LessonsStackParamList } from '@navigation/types';

/**
 * Kural ekranının sonundaki öne çıkan blok: dilbilgisi dersinin konu testini
 * açar. Kural ekranları bilgi ekranıdır (düz kartlar); dolu renk ve kilim
 * bandı yalnızca burada, ekranın tek eylemi olduğu için.
 *
 * Ders kimliği ekrandan (rota adından) çözülür, parametreyle taşınmaz —
 * böylece Serbest çalışmadan açılan kural ekranında da test aynı derse bağlıdır.
 */
export function GrammarTestButton({ route }: { route: GrammarRoute }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const t = useT();
  const navigation = useNavigation<NativeStackNavigationProp<LessonsStackParamList>>();
  const lesson = ALL_LESSONS.find((item) => item.kind === 'grammar' && item.grammarRoute === route);
  if (!lesson) return null;

  return (
    <LedgePressable
      onPress={() => navigation.navigate('LessonQuiz', { lessonId: lesson.id, mode: 'grammar' })}
      faceColor={colors.brand.primary}
      ledgeColor={colors.brand.primaryLedge}
      borderRadius={radius.xl}
      depth={6}
      containerStyle={styles.wrap}
      style={styles.face}
      accessibilityRole="button"
    >
      <View style={styles.body}>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{t.grammarTest.title}</Text>
          <Text style={styles.subtitle}>{t.grammarTest.subtitle(GRAMMAR_QUIZ_LENGTH)}</Text>
        </View>
        <Ionicons name="arrow-forward" size={24} color={colors.text.onAccent} />
      </View>
      <KilimBand height={21} tones={[colors.text.onAccent, colors.brand.secondary, colors.accent.clay]} />
    </LedgePressable>
  );
}

function createStyles(colors: Colors) {
  return {
    wrap: { marginTop: spacing.xl },
    face: { overflow: 'hidden' as const },
    body: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, padding: spacing.lg },
    textBlock: { flexShrink: 1, flexGrow: 1, gap: spacing.xs },
    title: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.onAccent },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.onAccent, opacity: 0.9 },
  };
}
