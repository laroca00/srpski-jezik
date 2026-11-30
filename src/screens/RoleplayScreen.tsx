import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { DialogueBubble } from '@components/reading/DialogueBubble';
import { LedgePressable } from '@components/common/LedgePressable';
import { Button } from '@components/common/Button';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { springConfig } from '@design/animations';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useAudioSettings } from '@context/AudioContext';
import { useLocale } from '@context/LocaleContext';
import { getRoleplaySceneById } from '@data/roleplayData';
import { answerFeedback } from '@services/haptics';
import { useLessons } from '@hooks/useLessons';
import { useGamificationContext } from '@context/GamificationContext';
import { recordRoleplayCompletion } from '@services/roleplayService';
import type { RoleplayReward } from '@utils/roleplayReward';
import { localized, pick } from '@utils/localize';
import {
  chooseRoleplay,
  getRoleplayNode,
  isEndNode,
  roleplayChoiceOrder,
  startRoleplay,
  type RoleplayState,
  type RoleplayTurn,
} from '@utils/roleplay';
import type { RoleplayScene, RoleplayText } from '@/types/roleplay';
import type { Colors } from '@design/colors';

const lineEnter = FadeInDown.springify()
  .stiffness(springConfig.stiffness ?? 300)
  .damping(springConfig.damping ?? 25);

interface Correction {
  tone: 'wrong' | 'rude';
  feedbackTr: string;
  feedbackEn: string;
}

/** Düğüme girerken seçenek sırası bir kez karıştırılır; yanlış denemede sıra değişmez. */
function orderFor(scene: RoleplayScene, state: RoleplayState): number[] {
  return roleplayChoiceOrder(getRoleplayNode(scene, state.nodeId).choices.length);
}

/**
 * Rol yapma sahnesi: karşıdaki kişi konuşur, öğrenci karıştırılmış 2-3
 * seçenekten birini seçer. Uygun seçenek sohbeti ilerletir (dal seçimi
 * utils/roleplay'de); yanlış ya da kaba seçenek ilerletmez, kibar bir
 * düzeltme kartı gösterir ve denenen seçenek soluklaşır, öğrenci aynı
 * repliğe yeniden cevap verir. Sonda sohbetin tamamı ekranda kalır.
 *
 * 33. ünitedeki dersinden açıldıysa (`lessonId`) sona ulaşmak o dersi
 * tamamlar; Serbest çalışmadan açıldıysa tamamlamaz (sırası gelmemiş bir dersi
 * tamamlamak kilit sırasını bozardı). Can harcanmaz. Sona ulaşınca cevap başına
 * XP ve okuma becerisi kaydı (utils/roleplayReward, bkz. learning.md, Rol Yapma
 * Sahneleri); Serbest çalışmadan oynanan sahne de XP verir ve seriyi uzatır.
 */
export function RoleplayScreen({ route, navigation }: LessonsStackScreenProps<'Roleplay'>) {
  const { sceneId, lessonId } = route.params;
  const scene = getRoleplaySceneById(sceneId);
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { autoPlayEnabled } = useAudioSettings();
  const { t, language } = useLocale();
  const copy = t.roleplay;
  const { markCompleted } = useLessons();
  const { completeActivity } = useGamificationContext();
  const [reward, setReward] = useState<RoleplayReward | null>(null);

  const scrollRef = useRef<ScrollView>(null);
  const [state, setState] = useState<RoleplayState | null>(() => (scene ? startRoleplay(scene) : null));
  const [order, setOrder] = useState<number[]>(() => (scene && state ? orderFor(scene, state) : []));
  const [tried, setTried] = useState<number[]>([]);
  const [correction, setCorrection] = useState<Correction | null>(null);
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [openTranslations, setOpenTranslations] = useState<number[]>([]);

  if (!scene || !state) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={[]}>
        <Text style={styles.missing}>{copy.notFound}</Text>
      </SafeAreaView>
    );
  }

  const current = getRoleplayNode(scene, state.nodeId);
  const finished = isEndNode(current);
  // Geçilmiş replikler + şu anki replik (sonda bu kapanış repliğidir; finalTurns ile aynı).
  const turns: RoleplayTurn[] = [...state.turns, { speaker: 'other', text: current.line }];
  const other = localized(scene, 'other', language);
  const translationOf = (text: RoleplayText) => pick(language, text.turkish, text.english);

  const choose = (index: number) => {
    const result = chooseRoleplay(scene, state, index);
    if (result.outcome.kind === 'corrected') {
      answerFeedback(false);
      setState(result.state);
      setTried((list) => [...list, index]);
      setCorrection(result.outcome);
      return;
    }
    answerFeedback(true);
    if (isEndNode(getRoleplayNode(scene, result.state.nodeId))) {
      if (lessonId) markCompleted(lessonId).catch((error) => console.warn('[RoleplayScreen] Ders tamamlanamadı:', error));
      recordRoleplayCompletion(scene.id, result.state.replies)
        .then((earned) => {
          setReward(earned);
          return completeActivity();
        })
        .catch((error) => console.warn('[RoleplayScreen] Sahne kaydedilemedi:', error));
    }
    setState(result.state);
    setOrder(orderFor(scene, result.state));
    setTried([]);
    setCorrection(null);
  };

  const restart = () => {
    const fresh = startRoleplay(scene);
    setState(fresh);
    setOrder(orderFor(scene, fresh));
    setTried([]);
    setCorrection(null);
    setReward(null);
    setOpenTranslations([]);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const toggleLine = (index: number) =>
    setOpenTranslations((list) => (list.includes(index) ? list.filter((item) => item !== index) : [...list, index]));

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.xl }]}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        <Text style={textStyles.heading1}>{localized(scene, 'title', language)}</Text>

        <View style={styles.sceneCard}>
          <Ionicons name={scene.icon as keyof typeof Ionicons.glyphMap} size={20} color={colors.brand.secondary} />
          <View style={styles.sceneText}>
            <Text style={styles.sceneLabel}>{copy.scene}</Text>
            <Text style={styles.sceneBody}>{localized(scene, 'scene', language)}</Text>
          </View>
        </View>

        <View style={styles.toolbar}>
          <Text style={styles.hint}>{copy.tapLineHint}</Text>
          <Pressable
            style={[styles.toggle, showAllTranslations && styles.toggleActive]}
            onPress={() => setShowAllTranslations((value) => !value)}
            accessibilityRole="switch"
            accessibilityState={{ checked: showAllTranslations }}
            accessibilityLabel={copy.showTranslations}
          >
            <Ionicons name="language-outline" size={14} color={showAllTranslations ? colors.brand.primary : colors.text.secondary} />
            <Text style={[styles.toggleText, showAllTranslations && styles.toggleTextActive]}>
              {showAllTranslations ? copy.hideTranslations : copy.showTranslations}
            </Text>
          </Pressable>
        </View>

        <View style={styles.lines}>
          {turns.map((turn, index) => {
            const isNewest = index === turns.length - 1;
            return (
              <Animated.View key={`${state.sceneId}_${index}`} entering={index === 0 ? undefined : lineEnter}>
                <DialogueBubble
                  text={turn.text.serbian}
                  speaker={turn.speaker === 'you' ? copy.you : other}
                  isYou={turn.speaker === 'you'}
                  translation={translationOf(turn.text)}
                  showTranslation={showAllTranslations || openTranslations.includes(index)}
                  audioId={`roleplay_${scene.id}_${index}`}
                  autoPlay={autoPlayEnabled && isNewest && turn.speaker === 'other'}
                  onPress={() => toggleLine(index)}
                />
              </Animated.View>
            );
          })}
        </View>

        {!finished && (
          <View style={styles.choices}>
            <Text style={styles.yourTurn}>{copy.yourTurn}</Text>
            {order.map((dataIndex) => {
              const choice = current.choices[dataIndex];
              const wasTried = tried.includes(dataIndex);
              return (
                <LedgePressable
                  key={`${current.id}_${dataIndex}`}
                  onPress={() => choose(dataIndex)}
                  disabled={wasTried}
                  borderColor={colors.border.default}
                  style={styles.choiceFace}
                  containerStyle={wasTried && styles.choiceTried}
                  accessibilityRole="button"
                  accessibilityLabel={copy.choiceA11y(choice.serbian)}
                  accessibilityHint={wasTried ? copy.triedA11y : undefined}
                  accessibilityState={{ disabled: wasTried }}
                >
                  <SerbianText style={[styles.choiceText, wasTried && styles.choiceTextTried]}>{choice.serbian}</SerbianText>
                  {showAllTranslations ? <Text style={styles.choiceTranslation}>{translationOf(choice)}</Text> : null}
                </LedgePressable>
              );
            })}

            {correction && (
              <Animated.View
                key={`${current.id}_${tried.length}`}
                entering={FadeIn.duration(200)}
                style={styles.correction}
                accessibilityLiveRegion="polite"
              >
                <Ionicons
                  name={correction.tone === 'rude' ? 'hand-left-outline' : 'swap-horizontal-outline'}
                  size={20}
                  color={correction.tone === 'rude' ? colors.brand.secondary : colors.feedback.error}
                />
                <View style={styles.correctionText}>
                  <Text style={styles.correctionTitle}>{correction.tone === 'rude' ? copy.rudeTitle : copy.wrongTitle}</Text>
                  <ScriptText style={styles.correctionBody}>{pick(language, correction.feedbackTr, correction.feedbackEn)}</ScriptText>
                  <Text style={styles.correctionHint}>{copy.tryAgain}</Text>
                </View>
              </Animated.View>
            )}
          </View>
        )}

        {finished && (
          <Animated.View entering={FadeIn.duration(250)} style={styles.doneCard}>
            <Text style={styles.doneTitle}>{copy.doneTitle}</Text>
            <Text style={styles.doneBody}>{state.mistakes === 0 ? copy.donePerfect : copy.doneMistakes(state.mistakes)}</Text>
            {reward && reward.xp > 0 ? (
              <View style={styles.xpRow} accessible accessibilityLabel={copy.xpA11y(reward.xp, reward.firstTry, reward.replies)}>
                <Ionicons name="star" size={16} color={colors.brand.primary} />
                <Text style={styles.xpText}>{copy.xpEarned(reward.xp)}</Text>
                <Text style={styles.xpNote}>{copy.xpNote(reward.firstTry, reward.replies)}</Text>
              </View>
            ) : null}
            {lessonId ? (
              <View style={styles.lessonDone}>
                <Ionicons name="checkmark-circle" size={16} color={colors.feedback.success} />
                <Text style={styles.lessonDoneText}>{copy.lessonDone}</Text>
              </View>
            ) : null}
            <View style={styles.doneActions}>
              <Button label={copy.again} icon="refresh" onPress={restart} />
              <Button label={lessonId ? copy.backToLesson : copy.back} variant="ghost" onPress={() => navigation.goBack()} />
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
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
    sceneLabel: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.brand.secondary },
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

    choices: { gap: spacing.sm, marginTop: spacing.xl },
    yourTurn: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    choiceFace: {
      minHeight: minTouchSize + spacing.sm,
      justifyContent: 'center' as const,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm + 2,
      gap: 2,
    },
    choiceTried: { opacity: 0.45 },
    choiceText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: 22, color: colors.text.primary },
    choiceTextTried: { textDecorationLine: 'line-through' as const },
    choiceTranslation: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 19, color: colors.text.secondary },

    correction: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
      marginTop: spacing.sm,
      padding: spacing.md,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border.default,
      backgroundColor: colors.background.surface,
    },
    correctionText: { flexShrink: 1, gap: spacing.xs },
    correctionTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    correctionBody: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 20, color: colors.text.primary },
    correctionHint: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },

    doneCard: {
      marginTop: spacing.xl,
      padding: spacing.lg,
      gap: spacing.sm,
      borderRadius: radius.xl,
      backgroundColor: colors.background.feature,
    },
    doneTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    doneBody: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 20, color: colors.text.secondary },
    lessonDone: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    xpRow: { flexDirection: 'row' as const, alignItems: 'center' as const, flexWrap: 'wrap' as const, gap: spacing.xs },
    xpText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    xpNote: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    lessonDoneText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    doneActions: { gap: spacing.xs, marginTop: spacing.sm },
  };
}
