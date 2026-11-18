import { View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { Card } from '@components/common/Card';
import { SettingsPage, createSettingsStyles } from '@components/settings/SettingsPage';
import { SegmentOption } from '@components/settings/SegmentOption';
import { ScriptToggle } from '@components/ScriptToggle';
import { useTheme, useThemedStyles, type ThemeMode } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { SettingsStackScreenProps } from '@navigation/types';

const THEME_MODES: ThemeMode[] = ['light', 'dark', 'system'];

/** Görünüm: tema ve Sırpça yazım (Latin / Kiril / ikisi). */
export function SettingsAppearanceScreen(_props: SettingsStackScreenProps<'SettingsAppearance'>) {
  const styles = useThemedStyles(createSettingsStyles);
  const { mode, setMode } = useTheme();
  const t = useT();
  const copy = t.settings.appearance;

  return (
    <SettingsPage>
      <Card style={styles.card}>
        <ScriptText style={styles.rowTitle}>{copy.theme}</ScriptText>
        <View style={styles.options}>
          {THEME_MODES.map((option) => (
            <SegmentOption key={option} label={copy[option]} isActive={mode === option} onPress={() => setMode(option)} />
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <View>
          <ScriptText style={styles.rowTitle}>{copy.script}</ScriptText>
          <ScriptText style={styles.rowSubtitle}>{copy.scriptDescription}</ScriptText>
        </View>
        <ScriptToggle />
      </Card>
    </SettingsPage>
  );
}
