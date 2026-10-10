import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@components/common/Button';
import { useThemeColors, useThemedStyles, useTextStyles } from '@context/ThemeContext';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useT } from '@context/LocaleContext';
import type { Colors } from '@design/colors';

interface StartupErrorScreenProps {
  error: unknown;
  onRetry: () => void;
}

/**
 * `initializeDatabase` başarısız olduğunda gösterilir — ör. SQLite dosyasının
 * bozulması ya da diskte yer kalmaması. Veritabanına bağlı HİÇBİR hook
 * (useSettings, useProgress, vb.) burada kullanılamaz — onlar da aynı şekilde
 * patlar. Bilinçli olarak sadece Button + Reanimated + tema token'larına
 * bağlı, tamamen bağımsız bir ekran.
 *
 * NOT: `useVocabulary` artık veritabanına dokunmuyor (kelime içeriği bellekten
 * geliyor), ama bu ekranın bağımsızlığı yine de korunuyor — hata durumunda
 * ekranın neye bağlı olduğu konusunda tahmin yürütmek istemiyoruz.
 */
export function StartupErrorScreen({ error, onRetry }: StartupErrorScreenProps) {
  const colors = useThemeColors();
  const textStyles = useTextStyles();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const message = error instanceof Error ? error.message : String(error);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconWrapper}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.feedback.error} />
        </View>
        <Text style={[textStyles.heading1, styles.title]}>{t.startup.errorTitle}</Text>
        <Text style={styles.body}>{t.startup.errorBody}</Text>
        <Text style={styles.errorDetail} numberOfLines={3}>
          {message}
        </Text>
        <View style={styles.action}>
          <Button label={t.common.retry} onPress={onRetry} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, padding: spacing.xl },
    iconWrapper: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.background.secondary,
      marginBottom: spacing.md,
    },
    title: { textAlign: 'center' as const },
    body: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.secondary,
      textAlign: 'center' as const,
      marginTop: spacing.sm,
    },
    errorDetail: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.placeholder,
      textAlign: 'center' as const,
      marginTop: spacing.md,
    },
    action: { marginTop: spacing.xl, alignSelf: 'stretch' as const },
  };
}
