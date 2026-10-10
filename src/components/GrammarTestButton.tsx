import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { ALL_LESSONS } from '@data/lessonData';
import { GRAMMAR_QUIZ_LENGTH } from '@services/quizService';
import type { Colors } from '@design/colors';
import type { GrammarRoute } from '@/types/lesson';
import type { LessonsStackParamList } from '@navigation/types';

/**
 * Kural ekranının sonundaki öne çıkan kart: dilbilgisi dersinin konu testini
 * açar. Ders kimliği ekrandan (rota adından) çözülür, parametreyle taşınmaz —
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
    <Pressable
      style={styles.card}
      onPress={() => navigation.navigate('LessonQuiz', { lessonId: lesson.id, mode: 'grammar' })}
      accessibilityRole="button"
    >
      <View style={styles.textBlock}>
        <Text style={styles.title}>{t.grammarTest.title}</Text>
        <Text style={styles.subtitle}>{t.grammarTest.subtitle(GRAMMAR_QUIZ_LENGTH)}</Text>
      </View>
      <Ionicons name="play-circle" size={36} color={colors.brand.primary} />
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return {
    card: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      minHeight: minTouchSize,
      marginTop: spacing.xl,
      padding: spacing.lg,
      borderRadius: radius.xl,
      backgroundColor: colors.background.feature,
    },
    textBlock: { flexShrink: 1, flexGrow: 1 },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
  };
}
