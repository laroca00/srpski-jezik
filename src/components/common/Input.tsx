import { useState } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useDesignTokens, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

interface InputProps extends TextInputProps {
  label?: string;
  errorMessage?: string;
}

export function Input({ label, errorMessage, style, onFocus, onBlur, ...rest }: InputProps) {
  const { inputBase, inputError, inputFocused, inputPlaceholderColor } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(errorMessage);

  return (
    <View>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[inputBase, isFocused && inputFocused, hasError && inputError, styles.text, style]}
        placeholderTextColor={inputPlaceholderColor}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        {...rest}
      />
      {hasError && <Text style={styles.error}>{errorMessage}</Text>}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    label: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginBottom: spacing.xs,
    },
    text: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.primary,
    },
    error: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.feedback.error,
      marginTop: spacing.xs,
    },
  };
}
