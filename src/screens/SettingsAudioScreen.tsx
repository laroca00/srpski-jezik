import { Switch, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { Card } from '@components/common/Card';
import { SettingsPage, createSettingsStyles } from '@components/settings/SettingsPage';
import { SegmentOption } from '@components/settings/SegmentOption';
import { PLAYBACK_RATES, useAudioSettings } from '@context/AudioContext';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { SettingsStackScreenProps } from '@navigation/types';

/** Ses: kart açılınca otomatik okuma ve okuma hızı. */
export function SettingsAudioScreen(_props: SettingsStackScreenProps<'SettingsAudio'>) {
  const styles = useThemedStyles(createSettingsStyles);
  const colors = useThemeColors();
  const { autoPlayEnabled, setAutoPlayEnabled, playbackRate, setPlaybackRate } = useAudioSettings();
  const t = useT();
  const copy = t.settings.audio;

  return (
    <SettingsPage>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowTextBlock}>
            <ScriptText style={styles.rowTitle}>{copy.autoPlay}</ScriptText>
            <ScriptText style={styles.rowSubtitle}>{copy.autoPlayDescription}</ScriptText>
          </View>
          <Switch
            value={autoPlayEnabled}
            onValueChange={setAutoPlayEnabled}
            trackColor={{ false: colors.border.default, true: colors.brand.primary }}
            thumbColor={colors.background.surface}
            accessibilityLabel={copy.autoPlay}
          />
        </View>
      </Card>

      <Card style={styles.card}>
        <ScriptText style={styles.rowTitle}>{copy.rate}</ScriptText>
        <View style={styles.options}>
          {PLAYBACK_RATES.map((rate) => (
            <SegmentOption key={rate} label={`${rate}x`} isActive={rate === playbackRate} onPress={() => setPlaybackRate(rate)} />
          ))}
        </View>
      </Card>
    </SettingsPage>
  );
}
