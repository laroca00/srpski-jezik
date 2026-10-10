import { ActivityIndicator, Pressable, StyleSheet, Text, type GestureResponderEvent, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { fontFamily, fontSize } from '@design/typography';
import { timingConfig } from '@design/animations';
import { buttonBase, buttonDisabled, buttonRipple, buttonSizes, type ButtonSize, type ButtonVariant } from '@design/components';
import { useDesignTokens } from '@context/ThemeContext';

interface ButtonProps extends Omit<PressableProps, 'style' | 'onPress'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
}

/** Tüm uygulamadaki tek Button implementasyonu — design/components.ts'teki stil tokenlarını tüketir. */
export function Button({ label, variant = 'filled', size = 'md', loading = false, disabled, onPress, ...rest }: ButtonProps) {
  const { buttonVariants, buttonTextColor } = useDesignTokens();
  const scale = useSharedValue(1);
  const isDisabled = Boolean(disabled) || loading;

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = () => {
    if (!isDisabled) scale.value = withTiming(0.98, timingConfig.interaction);
  };
  const handlePressOut = () => {
    scale.value = withTiming(1, timingConfig.interaction);
  };

  const content = loading ? (
    <ActivityIndicator color={buttonTextColor[variant]} />
  ) : (
    <Text style={[styles.label, { color: buttonTextColor[variant] }]}>{label}</Text>
  );

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        disabled={isDisabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        android_ripple={variant === 'filled' ? buttonRipple : undefined}
        style={[buttonBase, buttonSizes[size], buttonVariants[variant], isDisabled && buttonDisabled]}
        {...rest}
      >
        {content}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.body,
  },
});
