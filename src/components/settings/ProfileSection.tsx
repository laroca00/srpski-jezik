import { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { UpperText } from '@components/common/UpperText';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@components/common/Input';
import { useLocale } from '@context/LocaleContext';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import type { Colors } from '@design/colors';
import { PROFILE_NAME_MAX_LENGTH, normalizeName } from '@services/profileService';
import { rescheduleReminders } from '@services/notificationService';
import type { AppLanguage } from '@/types/profile';
import { SegmentOption } from './SegmentOption';

const LANGUAGES: AppLanguage[] = ['tr', 'en'];

/**
 * Ayarlar'ın ilk bölümü. Hesap sistemi gelene kadar profil "misafir"dir;
 * üstteki satır giriş eklendiğinde "Giriş yap / hesap" satırına dönüşecek.
 */
export function ProfileSection() {
  const colors = useThemeColors();
  const { cardBase } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { profile, t, update } = useLocale();
  const copy = t.settings.profile;
  // Her tuşta veritabanına yazmamak için isim yerelde düzenlenir, odak çıkınca kaydedilir.
  const [draftName, setDraftName] = useState(profile.name);

  const saveName = () => {
    const name = normalizeName(draftName);
    setDraftName(name);
    if (name === profile.name) return;
    update({ name }).catch((error) => console.warn('İsim kaydedilemedi:', error));
  };

  const saveProfilePatch = (patch: Parameters<typeof update>[0]) => {
    update(patch)
      // Zamanlanmış bildirimlerin metni kurulduğu anın dilinde; dil değişince yeniden kurulmalı.
      .then(() => (patch.language ? rescheduleReminders() : undefined))
      .catch((error) => console.warn('Profil kaydedilemedi:', error));
  };

  return (
    <View style={styles.section}>
      <UpperText style={styles.sectionTitle}>{copy.section}</UpperText>

      <View style={[cardBase, styles.card]}>
        <View style={styles.guestRow}>
          <View style={styles.avatar}>
            <Ionicons name="person-outline" size={20} color={colors.brand.primary} />
          </View>
          <View style={styles.textBlock}>
            <Text style={styles.title}>{profile.name || copy.guest}</Text>
            <Text style={styles.subtitle}>{copy.guestDescription}</Text>
          </View>
        </View>

        <Input
          label={copy.nameLabel}
          value={draftName}
          onChangeText={setDraftName}
          onBlur={saveName}
          onSubmitEditing={saveName}
          placeholder={copy.namePlaceholder}
          maxLength={PROFILE_NAME_MAX_LENGTH}
          autoCapitalize="words"
          returnKeyType="done"
        />
      </View>

      <View style={[cardBase, styles.card]}>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{copy.language}</Text>
          <Text style={styles.subtitle}>{copy.languageDescription}</Text>
        </View>
        <View style={styles.options}>
          {LANGUAGES.map((language) => (
            <SegmentOption
              key={language}
              label={t.languageNames[language]}
              isActive={profile.language === language}
              onPress={() => saveProfilePatch({ language })}
            />
          ))}
        </View>

        <View style={styles.switchRow}>
          <View style={styles.textBlock}>
            <Text style={styles.title}>{copy.bilingual(t.otherLanguageName)}</Text>
            <Text style={styles.subtitle}>{copy.bilingualDescription}</Text>
          </View>
          <Switch
            value={profile.bilingual}
            onValueChange={(bilingual) => saveProfilePatch({ bilingual })}
            trackColor={{ false: colors.border.default, true: colors.brand.primary }}
            thumbColor={colors.background.surface}
            accessibilityLabel={copy.bilingual(t.otherLanguageName)}
          />
        </View>
      </View>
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
    card: { gap: spacing.md },
    guestRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: radius.full,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.background.feature,
    },
    // flex:1 değil: dikey kartta flexBasis 0 yüksekliği sıfırlar (bkz. SettingsScreen).
    textBlock: { flexShrink: 1, flexGrow: 1 },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    options: { flexDirection: 'row' as const, gap: spacing.sm },
    switchRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
  };
}
