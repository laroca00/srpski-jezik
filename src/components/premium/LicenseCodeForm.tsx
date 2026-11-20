import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Input } from '@components/common/Input';
import { Button } from '@components/common/Button';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, minTouchSize } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { LicenseResult } from '@utils/license';
import { answerFeedback } from '@services/haptics';
import type { Colors } from '@design/colors';

interface LicenseCodeFormProps {
  license: LicenseResult | null;
  licenseActive: boolean;
  onActivate: (input: string) => Promise<LicenseResult>;
  /** Verilmezse "Kodu kaldır" gösterilmez (paywall'da gerek yok). */
  onRemove?: () => Promise<void>;
  /** Kod geçerli çıkınca (paywall kendini kapatır). */
  onActivated?: (result: LicenseResult) => void;
}

/**
 * Aktivasyon kodu alanı: Ayarlar > Abonelik altında ve test mağazasında
 * paywall'ın satın alma düğmelerinin yerinde. Hocalara ve test edenlere
 * verilen imzalı kod (scripts/pro-codes.mjs) buraya yapıştırılır; aynı kod
 * linkle de gelebilir (PremiumContext). Context okumaz: PaywallModal da
 * kullanıyor ve PremiumContext'i okursa require döngüsü oluşur.
 */
export function LicenseCodeForm({ license, licenseActive, onActivate, onRemove, onActivated }: LicenseCodeFormProps) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const copy = t.premium.license;
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  // Kod geçerliyken durum (kimin için, ne zamana kadar) abonelik kartında yazar; burada yalnızca kaldırma.
  if (licenseActive && license?.ok) {
    if (!onRemove) return null;
    return (
      <Pressable
        style={styles.link}
        onPress={() => {
          onRemove().catch((cause) => console.warn('Kod kaldırılamadı:', cause));
        }}
        accessibilityRole="button"
      >
        <Text style={styles.linkText}>{copy.remove}</Text>
      </Pressable>
    );
  }

  const submit = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const result = await onActivate(code);
      if (result.ok) {
        answerFeedback(true);
        setCode('');
        onActivated?.(result);
      } else {
        setError(copy.errors[result.reason]);
      }
    } catch (cause) {
      console.warn('Kod etkinleştirilemedi:', cause);
      setError(t.common.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.block}>
      <Text style={styles.title}>{copy.title}</Text>
      <Text style={styles.hint}>{license && !license.ok && license.reason === 'expired' ? copy.errors.expired : copy.hint}</Text>
      <Input
        value={code}
        onChangeText={(value) => {
          setCode(value);
          setError(undefined);
        }}
        placeholder={copy.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        errorMessage={error}
        accessibilityLabel={copy.title}
      />
      <Button label={copy.activate} variant="outlined" onPress={submit} loading={busy} disabled={!code.trim() || busy} />
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    block: { gap: spacing.sm },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    link: { minHeight: minTouchSize, justifyContent: 'center' as const, alignSelf: 'flex-start' as const },
    linkText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
