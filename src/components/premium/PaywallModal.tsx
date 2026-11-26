import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Label } from '@components/common/Label';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing, radius, minTouchSize, hitSlop } from '@design/spacing';
import { buttonBase, buttonDisabled } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { getOfferings, isStoreAvailable, PurchaseCancelledError, PurchasePendingError, type Offering } from '@services/purchaseService';
import { FREE_DAILY_LESSONS, FREE_DAILY_SPEAKING, type PaywallReason, type PlanId } from '@utils/premium';
import type { Colors } from '@design/colors';
import type { Messages } from '@/i18n';
import { LegalDocumentModal } from '@components/legal/LegalDocumentModal';
import type { LegalDocumentId } from '@data/legal';
import { formatLicenseDay, type LicenseResult } from '@utils/license';
import { LicenseCodeForm } from './LicenseCodeForm';

interface PaywallModalProps {
  /** null: kapalı. */
  reason: PaywallReason | null;
  onClose: () => void;
  onPurchase: (plan: PlanId) => Promise<void>;
  /** true: geri yüklenen aktif bir hak bulundu. */
  onRestore: () => Promise<boolean>;
  license: LicenseResult | null;
  onActivateLicense: (input: string) => Promise<LicenseResult>;
}

/**
 * Play Faturalandırma'nın olmadığı sürümde (Expo Go) satın alma yok: ödeme
 * almadan "Pro'ya geç" herkese bedava Pro demek olurdu. Bunun yerine aktivasyon
 * kodu alanı çıkar (hocalar, test edenler). APK/AAB'de planlar ve satın alma.
 */
const CODE_ONLY = !isStoreAvailable();

function reasonText(t: Messages, reason: PaywallReason): string {
  const reasons = t.premium.reasons;
  switch (reason) {
    case 'lessons':
      return reasons.lessons(FREE_DAILY_LESSONS);
    case 'speaking':
      return reasons.speaking(FREE_DAILY_SPEAKING);
    case 'generic':
    case 'hearts':
    case 'advanced':
    case 'mistakes':
    case 'stats':
    case 'ads':
      return reasons[reason];
  }
}

/**
 * Pro satış ekranı. Tek odak: plan seç → devam. Karşılaştırma tablosu
 * ücretsiz planın NE verdiğini de gösterir — "her şey kilitli" hissi yerine
 * "temel her şey ücretsiz, Pro sınırı kaldırır".
 */
export function PaywallModal({ reason, onClose, onPurchase, onRestore, license, onActivateLicense }: PaywallModalProps) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const copy = t.premium;
  const [offerings, setOfferings] = useState<Offering[]>([]);
  /** Mağaza cevap verdi ama plan yok (ürün henüz Play'de tanımlı değil ya da bağlantı yok). */
  const [plansMissing, setPlansMissing] = useState(false);
  const [selected, setSelected] = useState<PlanId>('yearly');
  const [busy, setBusy] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocumentId | null>(null);

  useEffect(() => {
    if (!reason) return;
    getOfferings(language)
      .then((loaded) => {
        setOfferings(loaded);
        setPlansMissing(loaded.length === 0);
      })
      .catch((error) => {
        console.warn('[Paywall] Planlar okunamadı:', error);
        setPlansMissing(true);
      });
  }, [reason, language]);

  const selectedOffering = offerings.find((offering) => offering.plan === selected);
  const trialDays = selectedOffering?.trialDays ?? 0;

  const handlePurchase = async () => {
    setBusy(true);
    try {
      await onPurchase(selected);
      onClose();
      Alert.alert(copy.brand, trialDays > 0 ? copy.trialStarted(trialDays) : copy.purchased);
    } catch (error) {
      if (error instanceof PurchaseCancelledError) return;
      if (error instanceof PurchasePendingError) {
        Alert.alert(copy.brand, copy.purchasePending);
        return;
      }
      console.warn('[Paywall] Satın alma başarısız:', error);
      Alert.alert(t.common.error, copy.purchaseFailed);
    } finally {
      setBusy(false);
    }
  };

  const handleActivated = (result: LicenseResult) => {
    if (!result.ok) return;
    onClose();
    Alert.alert(copy.brand, copy.license.success(result.license.name, formatLicenseDay(result.license.lastDay, t.format.dateLocale)));
  };

  const handleRestore = async () => {
    const restored = await onRestore();
    if (restored) {
      onClose();
      Alert.alert(copy.brand, copy.purchased);
    } else {
      Alert.alert(copy.brand, copy.restoreNone);
    }
  };

  return (
    <Modal visible={reason !== null} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <Pressable onPress={onClose} hitSlop={hitSlop} style={styles.close} accessibilityRole="button" accessibilityLabel={t.common.close}>
            <Ionicons name="close" size={24} color={colors.text.secondary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.header}>
            <View style={styles.badge}>
              <Ionicons name="diamond" size={14} color={colors.text.onAccent} />
              <Text style={styles.badgeText}>{copy.badge}</Text>
            </View>
            <Text style={styles.title} accessibilityRole="header">
              {copy.title}
            </Text>
            {reason && <Text style={styles.subtitle}>{reasonText(t, reason)}</Text>}
          </Animated.View>

          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHead]}>
              <Label style={[styles.cellLabel, styles.headText]} />
              <Label style={[styles.cell, styles.headText]}>{copy.compareFree}</Label>
              <Label style={[styles.cell, styles.headText, styles.proText]}>{copy.comparePro}</Label>
            </View>
            {copy.features.map((feature, index) => (
              <View key={feature.label} style={[styles.tableRow, index > 0 && styles.tableDivider]}>
                <Text style={styles.cellLabel}>{feature.label}</Text>
                <Text style={styles.cell}>{feature.free}</Text>
                <Text style={[styles.cell, styles.proText]}>{feature.pro}</Text>
              </View>
            ))}
          </View>

          {CODE_ONLY ? (
            <View style={styles.codeBlock}>
              <LicenseCodeForm license={license} licenseActive={false} onActivate={onActivateLicense} onActivated={handleActivated} />
            </View>
          ) : (
          <View style={styles.plans} accessibilityRole="radiogroup">
            {plansMissing && <Text style={styles.plansMissing}>{copy.plansUnavailable}</Text>}
            {offerings.map((offering) => {
              const isSelected = offering.plan === selected;
              return (
                <Pressable
                  key={offering.plan}
                  onPress={() => setSelected(offering.plan)}
                  style={[styles.plan, isSelected && styles.planSelected]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                >
                  <View style={[styles.radio, isSelected && styles.radioOn]}>
                    {isSelected && <Ionicons name="checkmark" size={14} color={colors.text.onAccent} />}
                  </View>
                  <View style={styles.planText}>
                    <View style={styles.planTitleRow}>
                      <Text style={styles.planTitle}>{copy.plans[offering.plan]}</Text>
                      {offering.savingsPercent ? (
                        <View style={styles.savePill}>
                          <Text style={styles.saveText}>{copy.plans.save(offering.savingsPercent)}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.planMeta}>
                      {offering.monthlyEquivalentLabel ? copy.plans.perMonth(offering.monthlyEquivalentLabel) : copy.plans.perMonthBilled}
                    </Text>
                    {offering.trialDays > 0 && <Text style={styles.trialBadge}>{copy.trialBadge(offering.trialDays)}</Text>}
                  </View>
                  <View style={styles.planPriceBlock}>
                    <Text style={styles.planPrice}>{offering.priceLabel}</Text>
                    <Text style={styles.planMeta}>{offering.plan === 'yearly' ? copy.plans.perYear : ''}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          )}
        </ScrollView>

        {CODE_ONLY ? (
          <View style={styles.footer}>
            <Text style={styles.testMode}>{copy.testMode}</Text>
          </View>
        ) : (
        <View style={styles.footer}>
          {/* Deneme koşulu butonun HEMEN üstünde: mağaza kuralları deneme sonrası ücretin açıkça görünmesini istiyor. */}
          {selectedOffering && trialDays > 0 && (
            <Text style={styles.trialTerms}>{copy.trialThen(trialDays, selectedOffering.priceLabel, copy.period[selected])}</Text>
          )}
          <Pressable
            style={[buttonBase, buttonVariants.filled, styles.cta, (busy || offerings.length === 0) && buttonDisabled]}
            onPress={handlePurchase}
            disabled={busy || offerings.length === 0}
            accessibilityRole="button"
          >
            {busy ? (
              <ActivityIndicator color={colors.text.onAccent} />
            ) : (
              <Text style={styles.ctaText}>{trialDays > 0 ? copy.trialCta(trialDays) : copy.cta}</Text>
            )}
          </Pressable>
          <Pressable style={styles.restore} onPress={handleRestore} accessibilityRole="button">
            <Text style={styles.restoreText}>{copy.restore}</Text>
          </Pressable>
          <Text style={styles.legal}>{copy.legal}</Text>
          <View style={styles.legalLinks}>
            {(['terms', 'subscription', 'privacy'] as const).map((id) => (
              <Pressable key={id} onPress={() => setLegalDoc(id)} hitSlop={hitSlop} accessibilityRole="link">
                <Text style={styles.legalLink}>{t.legal.documents[id]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        )}
      </SafeAreaView>
      <LegalDocumentModal documentId={legalDoc} onClose={() => setLegalDoc(null)} />
    </Modal>
  );
}

function createStyles(colors: Colors) {
  return {
    codeBlock: { gap: spacing.md, marginTop: spacing.lg },
    plansMissing: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, textAlign: 'center' as const },
    container: { flex: 1, backgroundColor: colors.background.primary },
    topBar: { flexDirection: 'row' as const, justifyContent: 'flex-end' as const, paddingHorizontal: spacing.md },
    close: { width: minTouchSize, height: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.lg },
    header: { alignItems: 'flex-start' as const, gap: spacing.sm },
    badge: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: spacing.xs,
      borderRadius: radius.full,
      backgroundColor: colors.brand.secondary,
    },
    badgeText: { fontFamily: fontFamily.bold, fontSize: fontSize.micro, color: colors.text.onAccent },
    title: { fontFamily: fontFamily.serifBold, fontSize: fontSize.heading1, color: colors.text.primary },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: 22, color: colors.text.secondary },

    table: { backgroundColor: colors.background.secondary, borderRadius: radius.xl, paddingHorizontal: spacing.md },
    tableRow: { flexDirection: 'row' as const, alignItems: 'center' as const, paddingVertical: spacing.sm + 2, gap: spacing.sm },
    tableHead: { paddingBottom: spacing.xs },
    tableDivider: { borderTopWidth: 1, borderTopColor: colors.border.subtle },
    headText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.text.secondary },
    cellLabel: { flexGrow: 1, flexShrink: 1, flexBasis: 0, fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.primary },
    cell: { width: 76, textAlign: 'center' as const, fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    proText: { fontFamily: fontFamily.semiBold, color: colors.brand.primary },

    plans: { gap: spacing.sm },
    plan: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      padding: spacing.md,
      borderRadius: radius.xl,
      borderWidth: 1.5,
      borderColor: colors.border.default,
      backgroundColor: colors.background.surface,
    },
    planSelected: { borderColor: colors.brand.primary, backgroundColor: colors.background.feature },
    radio: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: colors.border.strong,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    radioOn: { backgroundColor: colors.brand.primary, borderColor: colors.brand.primary },
    planText: { flexGrow: 1, flexShrink: 1 },
    planTitleRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, flexWrap: 'wrap' as const },
    planTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    savePill: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.brand.secondary },
    saveText: { fontFamily: fontFamily.bold, fontSize: fontSize.micro, color: colors.text.onAccent },
    planMeta: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, marginTop: 2 },
    planPriceBlock: { alignItems: 'flex-end' as const },
    planPrice: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.text.primary },

    footer: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border.subtle,
      gap: spacing.xs,
    },
    cta: { alignSelf: 'stretch' as const, alignItems: 'center' as const },
    ctaText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
    restore: { minHeight: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    restoreText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
    testMode: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.brand.secondary, textAlign: 'center' as const },
    legal: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, lineHeight: lineHeight.micro, color: colors.text.placeholder, textAlign: 'center' as const },
    trialBadge: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.brand.primary, marginTop: 2 },
    trialTerms: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      color: colors.text.primary,
      textAlign: 'center' as const,
      marginBottom: spacing.xs,
    },
    legalLinks: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      justifyContent: 'center' as const,
      columnGap: spacing.md,
      rowGap: spacing.xs,
      paddingTop: spacing.xs,
    },
    legalLink: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.text.secondary, textDecorationLine: 'underline' as const },
  };
}
