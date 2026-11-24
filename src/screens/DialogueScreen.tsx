import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { DialogueBubble } from '@components/reading/DialogueBubble';
import { GlossChips } from '@components/reading/GlossChips';
import { Label } from '@components/common/Label';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { buttonBase } from '@design/components';
import { springConfig } from '@design/animations';
import { useDesignTokens, useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useAudioSettings } from '@context/AudioContext';
import { useLocale } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { getDialogueById } from '@data/dialogueData';
import { ALL_LESSONS } from '@data/lessonData';
import { localized } from '@utils/localize';
import { dialogueLineId } from '@utils/reading';
import type { Colors } from '@design/colors';

const lineEnter = FadeInDown.springify()
  .stiffness(springConfig.stiffness ?? 300)
  .damping(springConfig.damping ?? 25);

/**
 * Diyalog dersinin okuma adımı: replikler "Devam" ile tek tek açılır (sohbet
 * hızında okunsun, göz sona kaymasın), açılan replik bir kez seslendirilir.
 * Balona dokununca çevirisi açılır; hepsini birden açmak için üstte anahtar
 * var. Sonunda alıştırma (LessonQuiz 'reading') başlar — ders ancak o bitince
 * tamamlanır.
 *
 * Ders kimliği diyalogdan çözülür, parametreyle taşınmaz: Serbest çalışmadan
 * açılan diyalog da aynı derse bağlı (GrammarTestButton'daki ilke).
 */
export function DialogueScreen({ route, navigation }: LessonsStackScreenProps<'Dialogue'>) {
  const { dialogueId } = route.params;
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const tabBarHeight = useBottomTabBarHeight();
  const { autoPlayEnabled } = useAudioSettings();
  const { t, language } = useLocale();
  const { combinedMeaning } = useWordText();
  const copy = t.reading;

  const dialogue = getDialogueById(dialogueId);
  const lesson = ALL_LESSONS.find((item) => item.dialogueId === dialogueId);
  const scrollRef = useRef<ScrollView>(null);
  const [shown, setShown] = useState(1);
  // Yalnızca "Devam" ile açılan replik çalar; "Tümünü göster" sekiz sesi üst üste kuyruğa sokardı.
  const [autoPlayIndex, setAutoPlayIndex] = useState<number | null>(0);
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [openTranslations, setOpenTranslations] = useState<number[]>([]);

  if (!dialogue) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={[]}>
        <Text style={styles.missing}>{copy.notFound}</Text>
      </SafeAreaView>
    );
  }

  const total = dialogue.lines.length;
  const done = shown >= total;
  const replyCount = dialogue.lines.filter((line) => line.role === 'you' && line.replyDistractors?.length).length;
  const other = localized(dialogue, 'other', language);

  const revealNext = () => {
    setAutoPlayIndex(shown);
    setShown(Math.min(total, shown + 1));
  };
  const revealAll = () => {
    setAutoPlayIndex(null);
    setShown(total);
  };
  const toggleLine = (index: number) =>
    setOpenTranslations((current) => (current.includes(index) ? current.filter((item) => item !== index) : [...current, index]));
  const startPractice = () => {
    if (lesson) navigation.navigate('LessonQuiz', { lessonId: lesson.id, mode: 'reading' });
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        <Text style={textStyles.heading1}>{localized(dialogue, 'title', language)}</Text>

        <View style={styles.sceneCard}>
          <Ionicons name={dialogue.icon as keyof typeof Ionicons.glyphMap} size={20} color={colors.brand.secondary} />
          <View style={styles.sceneText}>
            <Label style={styles.sceneLabel}>{copy.scene}</Label>
            <Text style={styles.sceneBody}>{localized(dialogue, 'scene', language)}</Text>
          </View>
        </View>

        <View style={styles.toolbar}>
          <Text style={styles.hint}>{copy.tapLineHint}</Text>
          <Pressable
            style={[styles.toggle, showAllTranslations && styles.toggleActive]}
            onPress={() => setShowAllTranslations((value) => !value)}
            accessibilityRole="switch"
            accessibilityState={{ checked: showAllTranslations }}
          >
            <Ionicons name="language-outline" size={14} color={showAllTranslations ? colors.brand.primary : colors.text.secondary} />
            <Text style={[styles.toggleText, showAllTranslations && styles.toggleTextActive]}>
              {showAllTranslations ? copy.hideTranslations : copy.showTranslations}
            </Text>
          </Pressable>
        </View>

        <View style={styles.lines}>
          {dialogue.lines.slice(0, shown).map((line, index) => (
            <Animated.View key={index} entering={index === 0 ? undefined : lineEnter}>
              <DialogueBubble
                text={line.serbian}
                speaker={line.role === 'you' ? copy.you : other}
                isYou={line.role === 'you'}
                translation={combinedMeaning(line)}
                showTranslation={showAllTranslations || openTranslations.includes(index)}
                audioId={dialogueLineId(dialogue.id, index)}
                autoPlay={autoPlayEnabled && index === autoPlayIndex}
                onPress={() => toggleLine(index)}
              />
              {/* Dokunarak açılan replikte kelimeler (hikâyedeki gibi); "tümünü göster"de değil, kalabalık olurdu. */}
              {openTranslations.includes(index) ? (
                <View style={styles.gloss}>
                  <GlossChips sentence={line.serbian} onOpenWord={(wordId) => navigation.navigate('WordDetail', { wordId })} />
                </View>
              ) : null}
            </Animated.View>
          ))}
        </View>

        {done && (
          <Animated.View entering={FadeIn.duration(250)} style={styles.doneCard}>
            <Text style={styles.doneTitle}>{copy.dialogueDone}</Text>
            <Text style={styles.doneBody}>{copy.dialogueDoneBody(replyCount)}</Text>
          </Animated.View>
        )}

        <View style={{ height: tabBarHeight + 150 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: tabBarHeight + spacing.md }]}>
        <Pressable
          style={[buttonBase, buttonVariants.filled, styles.primaryButton, done && !lesson && styles.hidden]}
          onPress={done ? startPractice : revealNext}
          disabled={done && !lesson}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>{done ? copy.toPractice : copy.next}</Text>
          {!done && <Text style={styles.counter}>{`${shown}/${total}`}</Text>}
        </Pressable>
        {!done && (
          <Pressable style={styles.secondaryButton} onPress={revealAll} accessibilityRole="button">
            <Text style={styles.secondaryText}>{copy.showAll}</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    gloss: { marginTop: spacing.sm, marginBottom: spacing.xs },
    container: { flex: 1, backgroundColor: colors.background.primary },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    missing: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.secondary },
    content: { padding: spacing.lg },

    sceneCard: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
      marginTop: spacing.md,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.background.secondary,
    },
    sceneText: { flexShrink: 1, gap: 2 },
    sceneLabel: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.secondary },
    sceneBody: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 20, color: colors.text.primary },

    toolbar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: spacing.sm,
      marginTop: spacing.lg,
    },
    hint: { flexShrink: 1, fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    toggle: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      minHeight: minTouchSize,
      paddingHorizontal: spacing.sm + 2,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.border.default,
    },
    toggleActive: { borderColor: colors.brand.primary, backgroundColor: colors.background.feature },
    toggleText: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
    toggleTextActive: { color: colors.brand.primary },

    lines: { gap: spacing.sm, marginTop: spacing.md },

    doneCard: {
      marginTop: spacing.lg,
      padding: spacing.md,
      gap: spacing.xs,
      borderRadius: radius.lg,
      backgroundColor: colors.background.feature,
    },
    doneTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    doneBody: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 20, color: colors.text.secondary },

    footer: {
      position: 'absolute' as const,
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      backgroundColor: colors.background.primary,
      borderTopWidth: 1,
      borderTopColor: colors.border.subtle,
    },
    primaryButton: {
      alignSelf: 'stretch' as const,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
    },
    hidden: { opacity: 0 },
    primaryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
    counter: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.onAccent, opacity: 0.8 },
    secondaryButton: { minHeight: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    secondaryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
