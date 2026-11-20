import { Pressable, Text, View } from 'react-native';
import { Label } from '@components/common/Label';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { usePremium } from '@context/PremiumContext';
import { useT } from '@context/LocaleContext';
import { FREE_DAILY_LESSONS } from '@utils/premium';
import { formatLicenseDay } from '@utils/license';
import { LicenseCodeForm } from '@components/premium/LicenseCodeForm';
import { openSubscriptionManagement } from '@services/purchaseService';
import type { Colors } from '@design/colors';

/** Ayarlar > Abonelik: plan durumu, günlük ücretsiz hak ve Pro'ya geçiş. */
export function SubscriptionSection() {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { isPremium, monetizationEnabled, entitlement, license, licenseActive, activateLicense, removeLicense, usage, openPaywall, endTestSubscription } =
    usePremium();
  const t = useT();
  const copy = t.premium;

  if (!monetizationEnabled) return null;

  return (
    <View style={styles.section}>
      <Label style={styles.sectionTitle}>{copy.settings.section}</Label>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.icon, !isPremium && styles.iconFree]}>
            <Ionicons name="diamond" size={18} color={isPremium ? colors.text.onAccent : colors.brand.secondary} />
          </View>
          <View style={styles.textBlock}>
            <Text style={styles.title}>{isPremium ? copy.brand : copy.settings.freeTitle}</Text>
            <Text style={styles.subtitle}>
              {licenseActive && license?.ok && !entitlement.expiresAt
                ? copy.license.active(license.license.name, formatLicenseDay(license.license.lastDay, t.format.dateLocale))
                : isPremium && entitlement.source === 'store'
                ? copy.settings.storeBody
                : isPremium && entitlement.expiresAt
                ? (entitlement.isTrial ? copy.settings.trialBody : copy.settings.proBody)(t.format.dateWithYear(new Date(entitlement.expiresAt)))
                : copy.settings.freeBody(Math.min(usage.lessons, FREE_DAILY_LESSONS), FREE_DAILY_LESSONS)}
            </Text>
          </View>
        </View>

        {isPremium && entitlement.source === 'store' && (
          <Pressable
            style={styles.link}
            onPress={() => {
              openSubscriptionManagement().catch((error) => console.warn('Abonelik sayfası açılamadı:', error));
            }}
            accessibilityRole="link"
          >
            <Text style={styles.manageText}>{copy.settings.manage}</Text>
          </Pressable>
        )}
        {isPremium ? (
          entitlement.source === 'test' && (
            <Pressable
              style={styles.link}
              onPress={() => {
                endTestSubscription().catch((error) => console.warn('Test aboneliği bitirilemedi:', error));
              }}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>{copy.settings.cancelTest}</Text>
            </Pressable>
          )
        ) : (
          <Pressable style={[buttonBase, buttonVariants.filled, styles.button]} onPress={() => openPaywall('generic')} accessibilityRole="button">
            <Text style={styles.buttonText}>{copy.cta}</Text>
          </Pressable>
        )}
      </View>
      <LicenseCodeForm license={license} licenseActive={licenseActive} onActivate={activateLicense} onRemove={removeLicense} />
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    section: { marginTop: spacing.xl, gap: spacing.md },
    sectionTitle: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      letterSpacing: 0.4,
    },
    card: { backgroundColor: colors.background.feature, borderRadius: radius.xl, padding: spacing.md, gap: spacing.md },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    icon: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.secondary,
    },
    iconFree: { backgroundColor: colors.background.surface },
    textBlock: { flexShrink: 1 },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    button: { alignSelf: 'stretch' as const, alignItems: 'center' as const },
    buttonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
    link: { minHeight: minTouchSize, justifyContent: 'center' as const },
    linkText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.feedback.error },
    manageText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
