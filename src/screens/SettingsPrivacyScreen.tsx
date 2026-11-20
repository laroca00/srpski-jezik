import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { LegalSection } from '@components/settings/LegalSection';
import { SettingsPage, createSettingsStyles } from '@components/settings/SettingsPage';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { clearAllData } from '@services/databaseService';
import { clearAudioCache } from '@services/audioService';
import { rescheduleReminders } from '@services/notificationService';
import { adPrivacyOptionsRequired, showAdPrivacyOptions } from '@services/rewardedAdService';
import type { SettingsStackScreenProps } from '@navigation/types';

/** Gizlilik ve veri: yasal metinler, veriyi dışa aktarma, her şeyi sıfırlama. */
export function SettingsPrivacyScreen(_props: SettingsStackScreenProps<'SettingsPrivacy'>) {
  const styles = useThemedStyles(createSettingsStyles);
  const colors = useThemeColors();
  const t = useT();
  const copy = t.settings.data;
  const [isResetting, setIsResetting] = useState(false);
  // Yalnızca onay gereken bölgede (AB/İngiltere) Google ayrı bir giriş noktası istiyor.
  const [adOptionsVisible, setAdOptionsVisible] = useState(false);

  useEffect(() => {
    adPrivacyOptionsRequired()
      .then(setAdOptionsVisible)
      .catch((error) => console.warn('Reklam onay durumu okunamadı:', error));
  }, []);

  const reset = () => {
    Alert.alert(copy.reset, copy.confirmBody, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: copy.confirm,
        style: 'destructive',
        onPress: async () => {
          setIsResetting(true);
          try {
            await clearAllData();
            await clearAudioCache();
            // Ayarlar silindi (hatırlatma kapalı sayılır); zamanlanmış bildirimler de gitmeli.
            await rescheduleReminders();
            Alert.alert(t.common.done, copy.resetDone);
          } catch (error) {
            console.error('Veri sıfırlama hatası:', error);
            Alert.alert(t.common.error, copy.resetFailed);
          } finally {
            setIsResetting(false);
          }
        },
      },
    ]);
  };

  return (
    <SettingsPage>
      <LegalSection />

      <View style={styles.card}>
        <ListGroup>
          {adOptionsVisible && (
            <ListRow
              title={copy.adPrivacy}
              meta={copy.adPrivacyDescription}
              onPress={() => {
                showAdPrivacyOptions().catch((error) => console.warn('Reklam onay formu açılamadı:', error));
              }}
            />
          )}
          <ListRow
            title={copy.reset}
            meta={copy.resetDescription}
            onPress={isResetting ? undefined : reset}
            showChevron={false}
            trailing={
              isResetting ? (
                <ActivityIndicator color={colors.feedback.error} />
              ) : (
                <Ionicons name="trash-outline" size={20} color={colors.feedback.error} />
              )
            }
          />
        </ListGroup>
      </View>
    </SettingsPage>
  );
}
