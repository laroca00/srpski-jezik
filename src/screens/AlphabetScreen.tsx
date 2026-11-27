import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { LedgePressable } from '@components/common/LedgePressable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { AudioButton } from '@components/flashcard/AudioButton';
import { ScriptToggle } from '@components/ScriptToggle';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import { ALPHABET_GROUPS } from '@data/alphabetData';
import type { AlphabetGroup, AlphabetLetter } from '@/types/alphabet';

const GROUP_ICON: Record<AlphabetGroup['id'], keyof typeof Ionicons.glyphMap> = {
  same: 'checkmark-circle-outline',
  false_friend: 'warning-outline',
  new: 'school-outline',
};

export function AlphabetScreen(_props: LessonsStackScreenProps<'Alphabet'>) {
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const [selected, setSelected] = useState<AlphabetLetter | null>(null);
  const { t } = useLocale();
  const copy = t.alphabetScreen;

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScriptText style={styles.subtitle}>{copy.intro}</ScriptText>

        <View style={styles.toggleCard}>
          <ScriptText style={styles.toggleTitle}>{copy.toggleTitle}</ScriptText>
          <ScriptText style={styles.toggleHint}>{copy.toggleHint}</ScriptText>
          <ScriptToggle />
        </View>

        {ALPHABET_GROUPS.map((group) => (
          <LetterSection key={group.id} group={group} selected={selected} onSelect={setSelected} />
        ))}

        <GrammarTestButton route="Alphabet" />

        <TopicExamButton route="Alphabet" />

        <View style={{ height: DETAIL_PANEL_HEIGHT + tabBarHeight }} />
      </ScrollView>

      {selected && <LetterDetail letter={selected} onClose={() => setSelected(null)} />}
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------

interface LetterSectionProps {
  group: AlphabetGroup;
  selected: AlphabetLetter | null;
  onSelect: (letter: AlphabetLetter) => void;
}

function LetterSection({ group, selected, onSelect }: LetterSectionProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const isWarning = group.id === 'false_friend';
  const { language } = useLocale();

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons
          name={GROUP_ICON[group.id]}
          size={18}
          color={isWarning ? colors.feedback.error : colors.brand.primary}
        />
        <ScriptText style={styles.sectionTitle}>{localized(group, 'title', language)}</ScriptText>
        <ScriptText style={styles.sectionCount}>{group.letters.length}</ScriptText>
      </View>
      <ScriptText style={styles.sectionDescription}>{localized(group, 'description', language)}</ScriptText>

      <View style={styles.grid}>
        {group.letters.map((letter) => (
          <LetterTile
            key={letter.latin}
            letter={letter}
            isSelected={selected?.latin === letter.latin}
            isWarning={isWarning}
            onPress={() => onSelect(letter)}
          />
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------

interface LetterTileProps {
  letter: AlphabetLetter;
  isSelected: boolean;
  isWarning: boolean;
  onPress: () => void;
}

function LetterTile({ letter, isSelected, isWarning, onPress }: LetterTileProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { t, language } = useLocale();

  return (
    <LedgePressable
      faceColor={isSelected ? colors.background.feature : colors.background.surface}
      ledgeColor={isSelected ? colors.brand.primary : isWarning ? colors.feedback.error : colors.border.ledge}
      borderColor={isSelected ? colors.brand.primary : isWarning ? colors.feedback.error : colors.border.default}
      borderRadius={radius.lg}
      depth={4}
      style={styles.tile}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={t.alphabetScreen.tileA11y(letter.cyrillic, letter.latin, localized(letter, 'sound', language))}
    >
      <ScriptText style={[styles.tileCyrillic, isSelected && styles.tileTextSelected]}>
        {letter.cyrillic}
        <ScriptText style={styles.tileCyrillicLower}>{letter.cyrillic.toLowerCase()}</ScriptText>
      </ScriptText>
      <ScriptText style={[styles.tileLatin, isSelected && styles.tileTextSelected]}>{letter.latin}</ScriptText>
    </LedgePressable>
  );
}

// ---------------------------------------------------------------------------

const DETAIL_PANEL_HEIGHT = 220;

interface LetterDetailProps {
  letter: AlphabetLetter;
  onClose: () => void;
}

function LetterDetail({ letter, onClose }: LetterDetailProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { shadows } = useDesignTokens();
  // Ekran bir bottom-tab navigator icindedir; tab bar panelin ustune biner.
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const note = letter.noteTr && letter.noteEn ? localized({ noteTr: letter.noteTr, noteEn: letter.noteEn }, 'note', language) : undefined;

  return (
    <Animated.View
      style={[styles.detail, { bottom: tabBarHeight + spacing.md }, shadows.strong]}
      entering={FadeInDown.springify().damping(18)}
      exiting={FadeOutDown.duration(200)}
      // key: harf değişince panel yeniden mount olsun, ses butonu taze başlasın.
      key={letter.latin}
    >
      <Pressable style={styles.detailClose} onPress={onClose} hitSlop={10} accessibilityLabel={t.alphabetScreen.closeDetail}>
        <Ionicons name="close" size={20} color={colors.text.secondary} />
      </Pressable>

      <View style={styles.detailTop}>
        <View style={styles.detailGlyphs}>
          <ScriptText style={styles.detailCyrillic}>
            {letter.cyrillic} {letter.cyrillic.toLowerCase()}
          </ScriptText>
          <ScriptText style={styles.detailLatin}>
            {letter.latin} {letter.latin.toLowerCase()}
          </ScriptText>
        </View>
        <View style={styles.detailSound}>
          <ScriptText style={styles.detailSoundLabel}>{t.alphabetScreen.sound}</ScriptText>
          <ScriptText style={styles.detailSoundValue}>{localized(letter, 'sound', language)}</ScriptText>
        </View>
      </View>

      {note && (
        <View style={styles.detailNote}>
          <Ionicons name="bulb-outline" size={14} color={colors.brand.secondary} />
          <ScriptText style={styles.detailNoteText}>{note}</ScriptText>
        </View>
      )}

      <View style={styles.detailExample}>
        <AudioButton
          wordId={`alphabet_${letter.latin}`}
          text={letter.exampleLatin}
          size={40}
        />
        <View style={styles.detailExampleText}>
          <ScriptText style={styles.detailExampleWord}>{letter.exampleLatin}</ScriptText>
          <ScriptText style={styles.detailExampleTr}>{localized(letter, 'example', language)}</ScriptText>
        </View>
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContent: { padding: spacing.lg, paddingBottom: spacing.xl },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      lineHeight: 20,
    },

    toggleCard: {
      marginTop: spacing.lg,
      padding: spacing.md,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
      gap: spacing.sm,
    },
    toggleTitle: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.primary,
    },
    toggleHint: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      lineHeight: 17,
    },

    section: { marginTop: spacing.xl },
    sectionHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    sectionTitle: {
      flex: 1,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
    },
    sectionCount: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.micro,
      color: colors.text.placeholder,
    },
    sectionDescription: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      lineHeight: 17,
    },

    grid: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: spacing.sm,
      marginTop: spacing.md,
    },
    tile: {
      minWidth: minTouchSize + 18,
      minHeight: minTouchSize + 12,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.sm,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    tileCyrillic: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
    },
    tileCyrillicLower: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
    },
    tileLatin: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginTop: 2,
    },
    tileTextSelected: { color: colors.text.primary },


    detail: {
      position: 'absolute' as const,
      left: spacing.md,
      right: spacing.md,
      padding: spacing.md,
      borderRadius: radius.xl,
      backgroundColor: colors.background.surface,
      borderWidth: 1,
      borderColor: colors.border.subtle,
      gap: spacing.sm,
    },
    detailClose: {
      position: 'absolute' as const,
      top: spacing.sm,
      right: spacing.sm,
      zIndex: 1,
    },
    detailTop: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingRight: spacing.lg,
    },
    detailGlyphs: { gap: 2 },
    detailCyrillic: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.display,
      color: colors.text.primary,
    },
    detailLatin: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
    },
    detailSound: { alignItems: 'flex-end' as const },
    detailSoundLabel: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.placeholder,
    },
    detailSoundValue: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.brand.primary,
    },

    detailNote: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
      padding: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: colors.background.secondary,
    },
    detailNoteText: {
      flex: 1,
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      lineHeight: 17,
    },

    detailExample: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
    },
    detailExampleText: { flex: 1 },
    detailExampleWord: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.primary,
    },
    detailExampleTr: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
    },
  };
}
