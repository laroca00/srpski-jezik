import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { ScriptText } from '@components/common/ScriptText';
import { KilimAvatar } from '@components/common/KilimAvatar';
import { useLocale } from '@context/LocaleContext';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { toUpper } from '@utils/localize';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import type { VocabularyLevel } from '@/types/vocabulary';

const AVATAR = 56;

interface StudentCardProps {
  level: VocabularyLevel;
  knownWords: number;
  streak: number;
  onPress: () => void;
}

/**
 * Ayarlar'ın üstündeki öğrenci kartı: seçilen kilim avatarı, ad, dil yönü ve
 * uygulamada zaten sayılan üç değer (seviye, bilinen kelime, gün serisi).
 * Basınca profil açılır. Kart nötr yüzey; ekrandaki renk avatardan gelir.
 */
export function StudentCard({ level, knownWords, streak, onPress }: StudentCardProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { t, profile } = useLocale();
  const copy = t.settings.home;
  const name = profile.name.trim() || t.settings.profile.guest;
  const initial = profile.name.trim() ? toUpper(profile.name.trim().slice(0, 1), profile.language) : '';
  const locale = profile.language === 'tr' ? 'tr-TR' : 'en-GB';

  return (
    <LedgePressable
      onPress={onPress}
      faceColor={colors.background.surface}
      borderColor={colors.border.card}
      borderRadius={radius.xl}
      depth={6}
      style={styles.face}
      accessibilityRole="button"
      accessibilityLabel={copy.cardA11y(name, level, knownWords, streak)}
    >
      <View style={styles.identity}>
        <KilimAvatar avatarId={profile.avatar} initial={initial} size={AVATAR} />
        <View style={styles.nameBlock}>
          <ScriptText style={styles.name} numberOfLines={1}>
            {name}
          </ScriptText>
          <Text style={styles.route} numberOfLines={1}>
            {copy.route}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.text.placeholder} />
      </View>

      <View style={styles.stats}>
        <Stat value={level} label={copy.level} />
        <Stat value={knownWords.toLocaleString(locale)} label={copy.words} />
        <Stat value={String(streak)} label={copy.streak} />
      </View>

    </LedgePressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    face: { padding: spacing.lg },
    identity: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    nameBlock: { flexShrink: 1, flexGrow: 1 },
    name: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.primary },
    route: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary },
    // İstatistikler kartın içinde ince bir çizgiyle ayrılır.
    stats: {
      flexDirection: 'row' as const,
      marginTop: spacing.lg,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border.subtle,
    },
    stat: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
    statValue: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.heading1,
      lineHeight: lineHeight.heading1,
      color: colors.text.primary,
      fontVariant: ['tabular-nums' as const],
    },
    statLabel: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
  };
}
