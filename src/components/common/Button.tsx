import { ActivityIndicator, StyleSheet, Text, View, type GestureResponderEvent, type PressableProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { buttonBase, buttonDisabled, buttonSizes, type ButtonSize, type ButtonVariant } from '@design/components';
import { useDesignTokens } from '@context/ThemeContext';
import { LedgePressable } from './LedgePressable';

interface ButtonProps extends Omit<PressableProps, 'style' | 'onPress' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Etiketin solundaki ikon (Ionicons adı). */
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: (event: GestureResponderEvent) => void;
}

/** Tüm uygulamadaki tek Button implementasyonu: eşikli (basınca çöken) yüzey. */
export function Button({ label, variant = 'filled', size = 'md', loading = false, icon, disabled, onPress, ...rest }: ButtonProps) {
  const { buttonFace, buttonTextColor } = useDesignTokens();
  const isDisabled = Boolean(disabled) || loading;
  const face = buttonFace[variant];

  return (
    <LedgePressable
      disabled={isDisabled}
      onPress={onPress}
      faceColor={face.face}
      ledgeColor={face.ledge}
      borderColor={face.border}
      depth={face.depth}
      accessibilityRole="button"
      containerStyle={isDisabled && buttonDisabled}
      style={[buttonBase, buttonSizes[size]]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={buttonTextColor[variant]} />
      ) : (
        <View style={styles.content}>
          {icon ? <Ionicons name={icon} size={18} color={buttonTextColor[variant]} /> : null}
          <Text style={[styles.label, { color: buttonTextColor[variant] }]}>{label}</Text>
        </View>
      )}
    </LedgePressable>
  );
}

const styles = StyleSheet.create({
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.body,
    letterSpacing: 0.2,
  },
});
