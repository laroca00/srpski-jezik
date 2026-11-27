import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScriptText } from '@components/common/ScriptText';
import { useLocale } from '@context/LocaleContext';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { toUpper } from '@utils/localize';
import { tapFeedback } from '@services/haptics';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing, minTouchSize } from '@design/spacing';
import type { Colors } from '@design/colors';

/** Alt sayfanın başlığın üstüne bindiği pay (Figma referansındaki gibi). */
export const SHEET_OVERLAP = radius.xl + spacing.sm;

const AVATAR = 84;

interface SettingsHeaderProps {
  /** Adın altındaki tek satır (dil, hedef gibi). */
  subtitle: string;
  onEditProfile: () => void;
  onChangeGoal: () => void;
}

/**
 * Ayarlar'ın üstündeki dolu marka bloğu: ekranın tek öne çıkan bloğu. Baş
 * harfli avatar, ad, tek satır bilgi ve iki hızlı düğme. Altındaki gruplar
 * yuvarlak köşeli bir sayfa olarak bunun üstüne biner.
 */
export function SettingsHeader({ subtitle, onEditProfile, onChangeGoal }: SettingsHeaderProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { t, profile } = useLocale();
  const name = profile.name.trim();
  const initial = name ? toUpper(name.slice(0, 1), profile.language) : '';

  return (
    <View style={[styles.block, { paddingTop: insets.top + spacing.md }]}>
      <ScriptText style={styles.title} accessibilityRole="header">
        {t.settings.title}
      </ScriptText>

      <View style={styles.identity}>
        <View style={styles.avatar}>
          {initial ? <Text style={styles.initial}>{initial}</Text> : <Ionicons name="person" size={38} color={colors.text.onAccent} />}
        </View>
        <ScriptText style={styles.name} numberOfLines={1}>
          {name || t.settings.profile.guest}
        </ScriptText>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <View style={styles.actions}>
        <HeaderButton icon="create-outline" label={t.settings.home.editProfile} onPress={onEditProfile} filled />
        <HeaderButton icon="flag-outline" label={t.settings.home.changeGoal} onPress={onChangeGoal} />
      </View>
    </View>
  );
}

function HeaderButton({ icon, label, onPress, filled = false }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; filled?: boolean }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={() => {
        tapFeedback();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.button, filled ? styles.buttonFilled : styles.buttonOutline, pressed && styles.buttonPressed]}
    >
      <Ionicons name={icon} size={18} color={filled ? colors.brand.primary : colors.text.onAccent} />
      <Text style={[styles.buttonLabel, filled && styles.buttonLabelFilled]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return {
    block: {
      backgroundColor: colors.brand.primary,
      paddingHorizontal: spacing.lg,
      paddingBottom: SHEET_OVERLAP + spacing.lg,
    },
    title: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.onAccent },
    identity: { alignItems: 'center' as const, marginTop: spacing.md, gap: 2 },
    avatar: {
      width: AVATAR,
      height: AVATAR,
      borderRadius: AVATAR / 2,
      borderWidth: 3,
      borderColor: colors.text.onAccent,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      marginBottom: spacing.sm,
    },
    initial: { fontFamily: fontFamily.bold, fontSize: 36, color: colors.text.onAccent },
    name: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.onAccent },
    subtitle: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.onAccent, opacity: 0.8 },
    actions: { flexDirection: 'row' as const, gap: spacing.sm, marginTop: spacing.lg },
    button: {
      flex: 1,
      minHeight: minTouchSize,
      borderRadius: radius.full,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.xs + 2,
      paddingHorizontal: spacing.md,
    },
    buttonFilled: { backgroundColor: colors.text.onAccent },
    buttonOutline: { borderWidth: 1.5, borderColor: colors.text.onAccent },
    buttonPressed: { opacity: 0.75 },
    buttonLabel: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.onAccent },
    buttonLabelFilled: { color: colors.brand.primary },
  };
}
