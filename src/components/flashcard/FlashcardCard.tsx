import { useEffect, useState } from 'react';
import { SerbianText } from '@components/SerbianText';
import { getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { GenderBadge } from '@components/GenderBadge';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Label } from '@components/common/Label';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { categoryTone } from '@design/identity';
import { springConfig, timingConfig } from '@design/animations';
import { CARD_HEIGHT, CARD_WIDTH, useFlashcardGestures } from '@hooks/useFlashcardGestures';
import { AudioButton } from './AudioButton';
import { PronunciationLabel } from '@components/PronunciationLabel';
import { useAudioSettings } from '@context/AudioContext';
import { useThemeColors, useDesignTokens, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { VocabularyCategory, VocabularyItem } from '@/types/vocabulary';
import { useLocale } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { categoryNameOf } from '@utils/localize';

interface FlashcardCardProps {
  word: VocabularyItem;
  category: VocabularyCategory;
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
  onSwipeDown: () => void;
}

/**
 * NOT: Bu bileşen FlashcardScreen tarafından `key={word.id}` ile render
 * edilmelidir — her yeni kelimede taze bir instance (ve dolayısıyla sıfırdan
 * başlayan shared value'lar: swipe konumu, flip durumu, giriş animasyonu)
 * garanti edilir. Ayrıntı için useFlashcardGestures.ts yorumuna bakınız.
 */
export function FlashcardCard({ word, category, onSwipeRight, onSwipeLeft, onSwipeDown }: FlashcardCardProps) {
  // Fiilse arka yüzde çekim özeti gösterilir; isim/sayı için undefined döner.
  const conjugation = getConjugation(word.id);
  // İsim değilse (fiil, sayı, zarf) undefined döner ve rozet hiç gösterilmez.
  const gender = getNounGender(word.id, word.serbian, word.category);
  const colors = useThemeColors();
  const { shadows } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { gesture, cardAnimatedStyle, knowOverlayStyle, learningOverlayStyle } = useFlashcardGestures({
    onSwipeRight,
    onSwipeLeft,
    onSwipeDown,
  });
  const { autoPlayEnabled } = useAudioSettings();
  const { t, language } = useLocale();
  const { meaning, secondaryMeaning, example } = useWordText();
  const secondary = secondaryMeaning(word);

  const [isFlipped, setIsFlipped] = useState(false);
  const flip = useSharedValue(0);

  const entranceScale = useSharedValue(0.92);
  const entranceOpacity = useSharedValue(0);

  useEffect(() => {
    entranceScale.value = withSpring(1, springConfig);
    entranceOpacity.value = withTiming(1, timingConfig.interaction);
    // key={word.id} sayesinde her yeni kelimede taze bir instance mount edilir — bu efekt tam olarak o an bir kere çalışır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleFlip = () => {
    const next = !isFlipped;
    setIsFlipped(next);
    flip.value = withTiming(next ? 1 : 0, timingConfig.interaction);
  };

  const entranceStyle = useAnimatedStyle(() => ({
    opacity: entranceOpacity.value,
    transform: [{ scale: entranceScale.value }],
  }));

  const frontFaceStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [0, 180]);
    const opacity = interpolate(flip.value, [0, 0.5, 0.5, 1], [1, 1, 0, 0], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ perspective: 1200 }, { rotateY: `${rotateY}deg` }],
    };
  });

  const backFaceStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [180, 360]);
    const opacity = interpolate(flip.value, [0, 0.5, 0.5, 1], [0, 0, 1, 1], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ perspective: 1200 }, { rotateY: `${rotateY}deg` }],
    };
  });

  return (
    <Animated.View style={[styles.entranceWrapper, entranceStyle]}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.card, shadows.medium, cardAnimatedStyle]}>
          <Animated.View style={[styles.stamp, styles.knowStamp, knowOverlayStyle]}>
            <Text style={styles.stampText}>{t.flashcard.know}</Text>
          </Animated.View>
          <Animated.View style={[styles.stamp, styles.learningStamp, learningOverlayStyle]}>
            <Text style={styles.stampText}>{t.flashcard.learning}</Text>
          </Animated.View>

          <Pressable style={StyleSheet.absoluteFill} onPress={toggleFlip}>
            <Animated.View style={[styles.face, frontFaceStyle]}>
              <View style={styles.badge}>
                <View style={[styles.badgeDot, { backgroundColor: categoryTone(colors, category.id) }]} />
                <Text style={styles.badgeText}>{categoryNameOf(category, language)}</Text>
              </View>
              {gender && (
                <View style={styles.genderSlot}>
                  <GenderBadge gender={gender.gender} pluralOnly={gender.pluralOnly} />
                </View>
              )}
              <View style={styles.audioSlot}>
                <AudioButton wordId={word.id} audioUrl={word.audio_url} text={word.serbian} autoPlay={autoPlayEnabled} />
              </View>

              <View style={styles.centerContent}>
                <PronunciationLabel
                  word={word.serbian}
                  pronunciation={word.pronunciation}
                  wordStyle={styles.serbianWord}
                  ipaStyle={styles.pronunciation}
                  showInfoTooltip
                />
              </View>

              <View style={styles.hint}>
                <Text style={styles.hintText}>{t.flashcard.tapToReveal}</Text>
                <Ionicons name="chevron-down-outline" size={14} color={colors.text.secondary} />
              </View>
            </Animated.View>

            <Animated.View style={[styles.face, styles.backFace, backFaceStyle]}>
              <View style={styles.centerContent}>
                <Text style={styles.turkishWord}>{meaning(word)}</Text>
                {secondary && <Text style={styles.englishWord}>{secondary}</Text>}
                <View style={styles.exampleBlock}>
                  <SerbianText style={styles.exampleText} inline>{word.exampleSerbianFull}</SerbianText>
                  <Text style={styles.exampleText}>{example(word)}</Text>
                </View>
                {conjugation && (
                  <View style={styles.conjugationHint}>
                    <Label style={styles.conjugationLabel}>{t.flashcard.presentTense}</Label>
                    <SerbianText style={styles.conjugationForms} inline>
                      {`ja ${conjugation.forms.ja} · ti ${conjugation.forms.ti} · on ${conjugation.forms.on}`}
                    </SerbianText>
                  </View>
                )}
              </View>
            </Animated.View>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

function createStyles(colors: Colors) {
  return {
    // Kart ekranın %70'i ama hiçbir zaman boştaki alandan uzun değil: başlık, sekme
    // şeridi ve yüzen sekme çubuğuyla sabit yükseklik sığmıyor, kart onların altına giriyordu.
    entranceWrapper: {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      maxHeight: '100%' as const,
    },
    card: {
      width: '100%' as const,
      height: '100%' as const,
      borderRadius: radius.xl,
      backgroundColor: colors.background.surface,
      borderWidth: 1,
      borderColor: colors.border.default,
      overflow: 'hidden' as const,
    },
    face: {
      ...StyleSheet.absoluteFill,
      backfaceVisibility: 'hidden' as const,
      padding: spacing.lg,
    },
    backFace: {
      backgroundColor: colors.background.surface,
    },
    badge: {
      position: 'absolute' as const,
      top: spacing.md,
      left: spacing.md,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm + 2,
      borderRadius: radius.full,
      zIndex: 1,
      // Nötr zemin + kimlik noktası: dolu kategori rengi, kartın cinsiyet rozetiyle çakışıyordu.
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      backgroundColor: colors.background.secondary,
    },
    badgeDot: { width: 8, height: 8, borderRadius: radius.full },
    badgeText: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
    },
    audioSlot: {
      position: 'absolute' as const,
      top: spacing.md,
      right: spacing.md,
      zIndex: 1,
    },
    centerContent: {
      flex: 1,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.xs,
    },
    serbianWord: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.display,
      letterSpacing: -0.4,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    pronunciation: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    turkishWord: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.serifAccent,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    englishWord: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    genderSlot: {
      // Kartın alt kenarı tab bar'ın altında kaldığı için rozet ortada değil,
      // kategori rozetinin altında sabit duruyor — her zaman görünür.
      position: 'absolute' as const,
      top: spacing.md + 30,
      left: spacing.md,
      zIndex: 1,
    },
    conjugationHint: {
      marginTop: spacing.md,
      alignItems: 'center' as const,
      gap: 2,
    },
    conjugationLabel: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.micro,
      color: colors.text.placeholder,
      letterSpacing: 0.5,
    },
    conjugationForms: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    exampleBlock: {
      marginTop: spacing.lg,
      gap: spacing.xs,
    },
    exampleText: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    hint: {
      position: 'absolute' as const,
      bottom: spacing.md,
      left: 0,
      right: 0,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 4,
    },
    hintText: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
    },
    stamp: {
      position: 'absolute' as const,
      top: spacing.xl,
      zIndex: 2,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm,
      borderRadius: radius.sm,
      borderWidth: 3,
    },
    knowStamp: {
      left: spacing.lg,
      borderColor: colors.feedback.success,
      transform: [{ rotate: '-12deg' }],
    },
    learningStamp: {
      right: spacing.lg,
      borderColor: colors.brand.secondary,
      transform: [{ rotate: '12deg' }],
    },
    stampText: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.caption,
      color: colors.text.primary,
    },
  };
}
