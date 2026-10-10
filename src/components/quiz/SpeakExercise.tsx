import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AudioButton } from '@components/flashcard/AudioButton';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import type { Colors } from '@design/colors';
import type { ExerciseInputProps } from './ChoiceExercise';

/**
 * Dinle ve tekrarla. Puanlanmaz: kullanıcı cümleyi sesli söylediğini onaylar,
 * onay cevabı doldurur ve Kontrol Et açılır. Gerçek telaffuz tanıma native
 * modül ister (Expo Go'yu kapatır) — bu adım yine de sesli üretim alışkanlığı kazandırır.
 */
export function SpeakExercise({ question, answer, onChange, locked }: ExerciseInputProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const t = useT();
  const { example } = useWordText();
  const { word } = question;
  const confirmed = answer !== null;

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
      <Text style={styles.instruction}>{t.lessonFlow.speakInstruction}</Text>
      <AudioButton wordId={`${word.id}_sentence`} text={word.exampleSerbianFull} size={80} autoPlay showReplay />
      <View style={styles.sentenceCard}>
        <SerbianText style={styles.sentence}>{word.exampleSerbianFull}</SerbianText>
        <Text style={styles.translation}>{example(word)}</Text>
      </View>
      <Text style={styles.hint}>{t.lessonFlow.speakHint}</Text>

      <Pressable
        style={[styles.confirm, confirmed && styles.confirmActive]}
        onPress={() => onChange(confirmed ? null : question.correctAnswer)}
        disabled={locked}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: confirmed, disabled: locked }}
      >
        <Ionicons name={confirmed ? 'checkmark-circle' : 'mic-outline'} size={22} color={confirmed ? colors.text.onAccent : colors.brand.primary} />
        <Text style={[styles.confirmText, confirmed && styles.confirmTextActive]}>
          {confirmed ? t.lessonFlow.speakConfirmed : t.lessonFlow.speakConfirm}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flexGrow: 1, justifyContent: 'center' as const, alignItems: 'center' as const, padding: spacing.lg, gap: spacing.lg },
    instruction: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    sentenceCard: {
      alignSelf: 'stretch' as const,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: spacing.xs,
      alignItems: 'center' as const,
    },
    sentence: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary, textAlign: 'center' as const },
    translation: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.secondary, textAlign: 'center' as const },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, textAlign: 'center' as const },
    confirm: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      minHeight: minTouchSize,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radius.full,
      borderWidth: 1.5,
      borderColor: colors.brand.primary,
    },
    confirmActive: { backgroundColor: colors.brand.primary },
    confirmText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
    confirmTextActive: { color: colors.text.onAccent },
  };
}
