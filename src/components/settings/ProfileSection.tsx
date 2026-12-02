import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LiquidSwitch } from '@components/common/LiquidSwitch';
import { Label } from '@components/common/Label';
import { KilimAvatar } from '@components/common/KilimAvatar';
import { AVATARS } from '@data/avatars';
import { getPixelAvatar } from '@data/pixelAvatars';
import { tapFeedback } from '@services/haptics';
import { toUpper } from '@utils/localize';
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

const localizedAvatarName = (id: string, language: AppLanguage) => {
  const avatar = getPixelAvatar(id);
  return avatar ? (language === 'tr' ? avatar.nameTr : avatar.nameEn) : undefined;
};
/** 48 + 2 × (2 boşluk + 2 kenar) = 56: dokunma alanı 44'ün üstünde. */
const AVATAR_OPTION = 48;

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

  const initial = profile.name.trim() ? toUpper(profile.name.trim().slice(0, 1), profile.language) : '';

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
      <Label style={styles.sectionTitle}>{copy.section}</Label>

      <View style={[cardBase, styles.card]}>
        <View style={styles.guestRow}>
          <KilimAvatar avatarId={profile.avatar} initial={initial} size={48} />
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

        <View style={styles.textBlock}>
          <Text style={styles.title}>{copy.avatar}</Text>
          <Text style={styles.subtitle}>{copy.avatarDescription}</Text>
        </View>
        <View style={styles.avatarGrid}>
          {[null, ...AVATARS.map((avatar) => avatar.id)].map((id) => {
            const selected = profile.avatar === id;
            return (
              <Pressable
                key={id ?? 'initial'}
                onPress={() => {
                  tapFeedback();
                  saveProfilePatch({ avatar: id });
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={id === null ? copy.avatarInitial : (localizedAvatarName(id, profile.language) ?? copy.avatarInitial)}
                style={({ pressed }) => [styles.avatarOption, selected && { borderColor: colors.brand.primary }, pressed && styles.avatarPressed]}
              >
                <KilimAvatar avatarId={id} initial={initial} size={AVATAR_OPTION} />
              </Pressable>
            );
          })}
        </View>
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
          <LiquidSwitch
            value={profile.bilingual}
            onValueChange={(bilingual) => saveProfilePatch({ bilingual })}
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
    },
    card: { gap: spacing.md },
    guestRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    avatarGrid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm },
    // Seçili avatarın halkası: 2px kenar + 2px boşluk; seçili değilken kenar şeffaf, yerleşim kaymaz.
    avatarOption: {
      padding: 2,
      borderRadius: radius.full,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    avatarPressed: { opacity: 0.7 },
    // flex:1 değil: dikey kartta flexBasis 0 yüksekliği sıfırlar (bkz. SettingsScreen).
    textBlock: { flexShrink: 1, flexGrow: 1 },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    options: { flexDirection: 'row' as const, gap: spacing.sm },
    switchRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
  };
}
