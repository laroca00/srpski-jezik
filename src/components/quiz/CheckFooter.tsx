import { Pressable, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { SerbianText } from '@components/SerbianText';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { Button } from '@components/common/Button';
import { springConfig } from '@design/animations';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { ExerciseFeedback } from '@utils/exerciseFeedback';
import { useT } from '@context/LocaleContext';
import { KilimMark } from './KilimMark';

interface CheckFooterProps {
  canCheck: boolean;
  feedback: ExerciseFeedback | null;
  /** Çözüm Sırpçaysa kullanıcının alfabesiyle gösterilir. */
  solutionIsSerbian: boolean;
  onCheck: () => void;
  onContinue: () => void;
  /** Yalnızca dinleme sorularında: "Şu an dinleyemiyorum". */
  onDisableAudio?: () => void;
}

/** Bundan uzun çözüm cümle sayılır ve küçük puntoyla yazılır. */
const LONG_SOLUTION_CHARS = 20;

const panelEnter = SlideInDown.springify()
  .stiffness(springConfig.stiffness ?? 300)
  .damping(springConfig.damping ?? 25);

/**
 * Her soru tipinin ortak alt çubuğu. Kontrol öncesi "Kontrol Et" (seçim
 * yapılana kadar pasif); kontrol sonrası alttan açılan panel.
 *
 * Panel sakin bir karar verir: zemin nötr yüzey, durum rengi yalnızca kilim
 * işaretinde ve tek kelimelik başlıkta. Panelin en büyük yazısı doğru biçimdir
 * ve her zaman ana metin renginde durur — öğrencinin aklında kalacak şey hata
 * renginde gösterilmez. Yanlışta öğrencinin kendi cevabı üstte, soluk ve üstü
 * çizili; ikisi alt alta karşılaştırılır. "Devam" her iki durumda ilerleme
 * eylemidir (marka yeşili), ceza gibi kırmızıya boyanmaz.
 */
export function CheckFooter({ canCheck, feedback, solutionIsSerbian, onCheck, onContinue, onDisableAudio }: CheckFooterProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const t = useT();

  if (!feedback) {
    return (
      <View style={styles.bar}>
        {onDisableAudio && (
          <Pressable onPress={onDisableAudio} style={styles.audioOff} accessibilityRole="button" hitSlop={8}>
            <Ionicons name="volume-mute-outline" size={16} color={colors.text.secondary} />
            <Text style={styles.audioOffText}>{t.exercise.cantListen}</Text>
          </Pressable>
        )}
        <Button label={t.exercise.check} onPress={onCheck} disabled={!canCheck} accessibilityState={{ disabled: !canCheck }} />
      </View>
    );
  }

  const tone = feedback.correct ? colors.feedback.success : colors.feedback.error;
  // Sırpça çözüm kullanıcının alfabesinde; öteki metinler (Kiril sorusunun
  // "Добро јутро = Dobro jutro" çözümü dahil) ScriptText ile, yoksa Sofia Sans
  // küçük Kiril'i Bulgar biçimiyle çizer (т → m).
  const AnswerText = solutionIsSerbian ? SerbianText : ScriptText;
  // Kelime ya da kısa ifade büyük durur; cümle (kelime bankası) bir boy küçük, yoksa panel ekranı kaplar.
  const longSolution = (feedback.solution?.length ?? 0) > LONG_SOLUTION_CHARS;
  const summary = [
    feedback.title,
    feedback.given ? `${t.feedback.yourAnswer}: ${feedback.given}` : null,
    feedback.solution ? `${t.feedback.correctAnswer}: ${feedback.solution}` : null,
    feedback.note ?? null,
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <Animated.View entering={panelEnter} style={[styles.bar, styles.panel]}>
      <View style={styles.verdict} accessible accessibilityLiveRegion="polite" accessibilityLabel={summary}>
        <View style={styles.titleRow}>
          <KilimMark state={feedback.correct ? 'correct' : 'wrong'} color={tone} />
          <Text style={[styles.title, { color: tone }]}>{feedback.title}</Text>
        </View>

        {(feedback.given || feedback.solution) && (
          <View style={styles.answers}>
            {feedback.given && <AnswerText style={styles.given}>{feedback.given}</AnswerText>}
            {feedback.solution && <AnswerText style={[styles.solution, longSolution && styles.solutionLong]}>{feedback.solution}</AnswerText>}
          </View>
        )}

        {feedback.note && (
          <View style={styles.why}>
            <Text style={styles.whyLabel}>{t.feedback.why}</Text>
            <ScriptText style={styles.note}>{feedback.note}</ScriptText>
          </View>
        )}
      </View>

      <Button label={t.exercise.continue} onPress={onContinue} />
    </Animated.View>
  );
}

function createStyles(colors: Colors) {
  return {
    bar: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.lg,
      gap: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border.default,
      backgroundColor: colors.background.primary,
    },
    panel: {
      paddingTop: spacing.lg,
      gap: spacing.lg,
      backgroundColor: colors.background.surface,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
    },
    verdict: { gap: spacing.md },
    titleRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body },
    answers: { gap: spacing.xs },
    given: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      lineHeight: lineHeight.body,
      color: colors.text.secondary,
      textDecorationLine: 'line-through' as const,
    },
    solution: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading1,
      lineHeight: lineHeight.heading1,
      color: colors.text.primary,
    },
    solutionLong: { fontSize: fontSize.heading2, lineHeight: lineHeight.heading2 },
    // "Neden" satırı (D2b): açıklama verdiktin altında ayrı bir blok, başlığıyla.
    why: { gap: 2 },
    whyLabel: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    note: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 22, color: colors.text.secondary },
    audioOff: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      alignSelf: 'center' as const,
      gap: spacing.xs,
      minHeight: minTouchSize,
    },
    audioOffText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
