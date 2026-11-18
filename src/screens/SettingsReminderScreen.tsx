import { useEffect, useState } from 'react';
import { Alert, Linking, Switch, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { Card } from '@components/common/Card';
import { SettingsPage, createSettingsStyles } from '@components/settings/SettingsPage';
import { SegmentOption } from '@components/settings/SegmentOption';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import {
  getReminderSettings,
  requestReminderPermission,
  saveReminderSettings,
  type ReminderSettings,
} from '@services/notificationService';
import { DEFAULT_REMINDER_TIME, REMINDER_TIME_OPTIONS, formatReminderTime } from '@utils/reminder';
import type { SettingsStackScreenProps } from '@navigation/types';

/** Günlük hatırlatma: aç/kapa ve saat. */
export function SettingsReminderScreen(_props: SettingsStackScreenProps<'SettingsReminder'>) {
  const styles = useThemedStyles(createSettingsStyles);
  const colors = useThemeColors();
  const t = useT();
  const copy = t.settings.reminder;
  const [reminder, setReminder] = useState<ReminderSettings>({ enabled: false, ...DEFAULT_REMINDER_TIME });

  useEffect(() => {
    getReminderSettings()
      .then(setReminder)
      .catch((error) => console.warn('Hatırlatma ayarı okunamadı:', error));
  }, []);

  const update = (next: ReminderSettings) => {
    setReminder(next);
    saveReminderSettings(next).catch((error) => console.warn('Hatırlatma kaydedilemedi:', error));
  };

  const toggle = async (enabled: boolean) => {
    if (!enabled) {
      update({ ...reminder, enabled: false });
      return;
    }
    // İzin, kullanıcı anahtarı açtığı AN istenir — açılışta sormak, neden
    // sorulduğunu bilmeyen kullanıcıya "hayır" dedirtir ve sistem bir daha sormaz.
    const granted = await requestReminderPermission();
    if (!granted) {
      Alert.alert(copy.permissionTitle, copy.permissionBody, [
        { text: t.common.cancel, style: 'cancel' },
        { text: copy.openSettings, onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    update({ ...reminder, enabled: true });
  };

  return (
    <SettingsPage>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowTextBlock}>
            <ScriptText style={styles.rowTitle}>{copy.title}</ScriptText>
            <ScriptText style={styles.rowSubtitle}>{copy.description}</ScriptText>
          </View>
          <Switch
            value={reminder.enabled}
            onValueChange={(value) => {
              toggle(value).catch((error) => console.warn('Hatırlatma açılamadı:', error));
            }}
            trackColor={{ false: colors.border.default, true: colors.brand.primary }}
            thumbColor={colors.background.surface}
            accessibilityLabel={copy.title}
          />
        </View>
        {reminder.enabled && (
          <View style={styles.options}>
            {REMINDER_TIME_OPTIONS.map((option) => (
              <SegmentOption
                key={formatReminderTime(option.hour, option.minute)}
                label={formatReminderTime(option.hour, option.minute)}
                isActive={reminder.hour === option.hour && reminder.minute === option.minute}
                onPress={() => update({ enabled: true, hour: option.hour, minute: option.minute })}
              />
            ))}
          </View>
        )}
      </Card>
    </SettingsPage>
  );
}
