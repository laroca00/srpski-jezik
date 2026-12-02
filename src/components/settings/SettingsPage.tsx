import { TabScrollView } from '@components/layout/TabScrollView';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

/**
 * Ayarlar alt sayfalarının ortak iskeleti: kaydırılabilir içerik, kenar boşluğu
 * ve yüzen sekme çubuğunun altında kalmayan alt boşluk. Başlık stack
 * başlığından gelir; sayfa kendi başlığını tekrar yazmaz.
 *
 * Klavye: Android'de kenardan kenara düzende pencere klavyeyle küçülmüyor;
 * KeyboardAvoidingView olmadan Profil'deki ad ve aktivasyon kodu alanları
 * klavyenin altında kalıyordu. Klavye açıkken düğmeye dokunmak ilk dokunuşta
 * çalışsın diye keyboardShouldPersistTaps.
 */
export function SettingsPage({ children }: { children: ReactNode }) {
  const styles = useThemedStyles(createSettingsStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background.primary }} behavior="padding">
      <TabScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {children}
      </TabScrollView>
    </KeyboardAvoidingView>
  );
}

export function createSettingsStyles(colors: Colors) {
  return {
    content: { padding: spacing.lg, gap: spacing.md },
    card: { gap: spacing.md },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
    // flex:1 KULLANILMAZ: flexBasis 0 demek ve bu blok dikey (column) kartların
    // içinde de kullanılıyor — orada yüksekliği sıfırlayıp başlığı görünmez yapıyordu.
    rowTextBlock: { flexShrink: 1, paddingRight: spacing.md },
    rowTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    rowSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 21, color: colors.text.secondary, marginTop: 2 },
    options: { flexDirection: 'row' as const, gap: spacing.sm },
    footnote: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 21, color: colors.text.secondary, paddingHorizontal: spacing.xs },
    dangerText: { color: colors.feedback.error },
  };
}
