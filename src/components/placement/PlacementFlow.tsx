import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@components/common/Button';
import { ScriptText } from '@components/common/ScriptText';
import { KilimBand } from '@components/KilimBand';
import { ChoiceExercise } from '@components/quiz/ChoiceExercise';
import { CheckFooter } from '@components/quiz/CheckFooter';
import { useLocale } from '@context/LocaleContext';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useScriptPreference } from '@hooks/useScriptPreference';
import { answerFeedback } from '@services/haptics';
import { applyPlacement, buildPlacementQuestions, type PlacementRecord } from '@services/placementService';
import { UNITS } from '@data/lessonData';
import { PLACEMENT_MAX_QUESTIONS, placementProgress, placementStartUnitId } from '@utils/placement';
import { describeFeedback, isSerbianAnswer, type ExerciseFeedback } from '@utils/exerciseFeedback';
import { localized } from '@utils/localize';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { fontFamily, fontSize } from '@design/typography';
import type { Colors } from '@design/colors';
import type { QuizQuestion } from '@/types/quiz';

type Stage = 'intro' | 'test' | 'result';

interface PlacementFlowProps {
  /** 'onboarding': tanıtımın hemen ardından; 'settings': Ayarlar'dan yeniden. */
  entry: 'onboarding' | 'settings';
  /** Son sonuç (yalnızca Ayarlar girişinde gösterilir). */
  lastRecord?: PlacementRecord | null;
  /** Sonuç kaydedildikten sonra (ilerleme ekranları tazelensin). */
  onApplied?: () => void;
  /** Akış bitti: "Baştan başla", "Derslere geç" ya da testi bırakma. */
  onDone: () => void;
}

const UNIT_IDS = UNITS.map((unit) => unit.id);

/**
 * Seviye testi akışı: giriş → test → sonuç. Kural utils/placement.ts'te,
 * soru seçimi ve sonucu uygulama placementService'te.
 *
 * Oturum motoru (useExerciseSession) bilinçli olarak KULLANILMAZ: orada yanlış
 * cevaplanan soru kuyruğun sonuna yeniden eklenir, can düşer, XP ve kelime
 * istatistiği yazılır. Seviye testi bunların hiçbirini yapmaz; yalnızca
 * doğru/yanlış listesini büyütür ve ikinci yanlışta biter. Geri bildirim
 * paneli yine gösterilir: test de bir şey öğretsin, yanlışın doğrusu görülsün.
 */
export function PlacementFlow({ entry, lastRecord, onApplied, onDone }: PlacementFlowProps) {
  const [stage, setStage] = useState<Stage>('intro');
  const [record, setRecord] = useState<PlacementRecord | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const finish = useCallback(
    (passedBands: number) => {
      setStage('result');
      applyPlacement(passedBands)
        .then((saved) => {
          setRecord(saved);
          onApplied?.();
        })
        .catch((error) => {
          console.warn('Seviye testi sonucu kaydedilemedi:', error);
          setSaveFailed(true);
        });
    },
    [onApplied],
  );

  if (stage === 'test') return <PlacementTest onFinish={finish} onExit={onDone} />;
  if (stage === 'result') return <PlacementResult record={record} saveFailed={saveFailed} onDone={onDone} />;
  return <PlacementIntro entry={entry} lastRecord={lastRecord ?? null} onStart={() => setStage('test')} onSkip={onDone} />;
}

function unitOrder(unitId: string | null): number | null {
  if (unitId === null) return null;
  return UNITS.find((unit) => unit.id === unitId)?.order ?? null;
}

function PlacementIntro({
  entry,
  lastRecord,
  onStart,
  onSkip,
}: {
  entry: PlacementFlowProps['entry'];
  lastRecord: PlacementRecord | null;
  onStart: () => void;
  onSkip: () => void;
}) {
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const { t } = useLocale();
  const copy = t.placement;
  const fromSettings = entry === 'settings';
  const lastStart = lastRecord ? unitOrder(placementStartUnitId(lastRecord.unitId, UNIT_IDS)) : null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Ekranın tek kimlik öğesi: köşeden taşan soluk dev harf (onboarding'in devamı). */}
      <Text style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no">
        Ш
      </Text>
      <ScrollView contentContainerStyle={styles.introContent} showsVerticalScrollIndicator={false}>
        <ScriptText style={[textStyles.display, styles.introTitle]} accessibilityRole="header">
          {copy.introTitle}
        </ScriptText>
        <ScriptText style={[textStyles.body, styles.secondary]}>{fromSettings ? copy.retakeBody : copy.introBody(PLACEMENT_MAX_QUESTIONS)}</ScriptText>
        {fromSettings && lastRecord && (
          <ScriptText style={[textStyles.caption, styles.secondary]}>
            {copy.lastResult(lastRecord.unitId === null ? null : lastStart)}
          </ScriptText>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button label={fromSettings ? copy.startTest : copy.know} onPress={onStart} />
        <Button label={fromSettings ? copy.back : copy.fromStart} variant="outlined" onPress={onSkip} />
      </View>
    </SafeAreaView>
  );
}

function PlacementTest({ onFinish, onExit }: { onFinish: (passedBands: number) => void; onExit: () => void }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { t, profile } = useLocale();
  const { preference } = useScriptPreference();
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [answer, setAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<ExerciseFeedback | null>(null);

  // Sorular bir kez seçilir: dil ya da alfabe testin ortasında değişmez.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const bands = useMemo(() => buildPlacementQuestions(profile.language, preference), []);
  const questions: QuizQuestion[] = useMemo(() => bands.flat(), [bands]);
  const bandSizes = useMemo(() => bands.map((band) => band.length), [bands]);
  const question = questions[answers.length] ?? null;

  // Hiç soru üretilemediyse (olmamalı) test boş geçilir: baştan başlanır.
  useEffect(() => {
    if (questions.length === 0) onFinish(0);
  }, [questions.length, onFinish]);

  const check = () => {
    if (!question || answer === null || feedback) return;
    const described = describeFeedback(t, question, answer);
    answerFeedback(described.correct);
    setFeedback(described);
  };

  const next = () => {
    if (!feedback) return;
    const updated = [...answers, feedback.correct];
    const progress = placementProgress(updated, bandSizes);
    if (progress.done) {
      onFinish(progress.passedBands);
      return;
    }
    setAnswers(updated);
    setAnswer(null);
    setFeedback(null);
  };

  if (!question) return <SafeAreaView style={styles.container} />;

  const total = questions.length;
  const current = answers.length + 1;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={onExit} hitSlop={8} style={styles.exit} accessibilityRole="button" accessibilityLabel={t.placement.exit}>
          <Ionicons name="close" size={24} color={colors.text.secondary} />
        </Pressable>
        <View
          style={styles.track}
          accessibilityRole="progressbar"
          accessibilityLabel={t.placement.questionOf(current, total)}
          accessibilityValue={{ min: 0, max: total, now: answers.length }}
        >
          <View style={[styles.fill, { width: `${(answers.length / total) * 100}%` }]} />
        </View>
        <ScriptText style={styles.counter} accessibilityElementsHidden importantForAccessibility="no">
          {`${current}/${total}`}
        </ScriptText>
      </View>

      <View style={styles.flex} key={question.id}>
        <ChoiceExercise question={question} answer={answer} onChange={setAnswer} locked={feedback !== null} />
      </View>

      <CheckFooter
        canCheck={answer !== null}
        feedback={feedback}
        solutionIsSerbian={isSerbianAnswer(question.type)}
        onCheck={check}
        onContinue={next}
      />
    </SafeAreaView>
  );
}

function PlacementResult({ record, saveFailed, onDone }: { record: PlacementRecord | null; saveFailed: boolean; onDone: () => void }) {
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const { t, profile } = useLocale();
  const copy = t.placement;

  const startId = record ? placementStartUnitId(record.unitId, UNIT_IDS) : null;
  const startUnit = UNITS.find((unit) => unit.id === startId) ?? null;
  const placedOrder = record ? unitOrder(record.unitId) : null;
  const fromBeginning = record !== null && record.unitId === null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.resultContent} showsVerticalScrollIndicator={false}>
        {record ? (
          <>
            {/* Ekranın tek dolu bloğu; kilim bandı kenarında (ekran başına bir kez). */}
            <View style={styles.resultBlock} accessible accessibilityRole="header">
              <View style={styles.resultBlockText}>
                <ScriptText style={[textStyles.heading1, styles.onAccent]}>
                  {fromBeginning || !startUnit ? copy.resultStartTitle : copy.resultTitle(startUnit.order)}
                </ScriptText>
                {startUnit && (
                  <ScriptText style={[textStyles.body, styles.onAccent]}>
                    {copy.resultUnit(startUnit.order, localized(startUnit, 'title', profile.language))}
                  </ScriptText>
                )}
              </View>
              <KilimBand height={20} tones={[colors.text.onAccent, colors.brand.secondary, colors.text.onAccent]} />
            </View>
            <ScriptText style={[textStyles.body, styles.secondary]}>
              {fromBeginning || placedOrder === null ? copy.resultStartBody : copy.resultBody(placedOrder)}
            </ScriptText>
          </>
        ) : (
          <ScriptText style={[textStyles.body, styles.secondary]} accessibilityLiveRegion="polite">
            {saveFailed ? copy.saveFailed : copy.saving}
          </ScriptText>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button label={copy.toLessons} onPress={onDone} disabled={!record && !saveFailed} loading={!record && !saveFailed} />
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    flex: { flex: 1 },
    glyph: {
      position: 'absolute' as const,
      top: -spacing['2xl'] - spacing.xl,
      right: -spacing.xl,
      fontFamily: fontFamily.display,
      fontSize: 360,
      lineHeight: 380,
      color: colors.text.primary,
      opacity: 0.05,
    },
    introContent: { flexGrow: 1, justifyContent: 'center' as const, paddingHorizontal: spacing.xl, gap: spacing.md },
    introTitle: { color: colors.text.primary },
    secondary: { color: colors.text.secondary },
    footer: { gap: spacing.sm, paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.md },
    header: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    exit: { width: minTouchSize, height: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    track: {
      flex: 1,
      height: 14,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
      overflow: 'hidden' as const,
    },
    fill: { height: '100%' as const, borderRadius: radius.full, backgroundColor: colors.brand.primary },
    counter: { minWidth: 40, textAlign: 'right' as const, fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    resultContent: { flexGrow: 1, justifyContent: 'center' as const, paddingHorizontal: spacing.xl, gap: spacing.lg },
    resultBlock: { borderRadius: radius.xl, backgroundColor: colors.brand.primary, overflow: 'hidden' as const },
    resultBlockText: { padding: spacing.xl, gap: spacing.sm },
    onAccent: { color: colors.text.onAccent },
  };
}
