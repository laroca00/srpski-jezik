import type { ReactNode } from 'react';
import { Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { ledgeDepth, radius as radiusTokens } from '@design/spacing';
import { useThemeColors } from '@context/ThemeContext';
import { pressFeedback } from '@services/haptics';

const PRESS_SPRING = { stiffness: 520, damping: 30, mass: 0.6 };

interface LedgePressableProps extends Omit<PressableProps, 'style' | 'children'> {
  children: ReactNode;
  /** Yüzün dolgu rengi (varsayılan: kart yüzeyi). */
  faceColor?: string;
  /** Alt eşiğin rengi (varsayılan: nötr eşik). Yüzün bir ton koyusu olmalı. */
  ledgeColor?: string;
  /** Yüzün kenarlık rengi; verilmezse kenarlık çizilmez. */
  borderColor?: string;
  borderRadius?: number;
  /** Eşik yüksekliği; 0 verilirse düz (basınca çökmeyen) yüzey olur. */
  depth?: number;
  /** Yüzün iç düzeni (padding, hizalama). */
  style?: StyleProp<ViewStyle>;
  /** Dış kabın düzeni (flex, margin, genişlik). */
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Uygulamadaki "basılabilir" hissinin tek kaynağı: yüz, alttaki koyu eşiğin
 * üstünde durur ve basınca eşiğin içine çöker (yay ile geri kalkar). Buton,
 * quiz şıkkı, kelime kutucuğu ve basılabilir kartlar bunu kullanır; düz bilgi
 * kartları KULLANMAZ. Kural: eşiği olan şeye basılır, olmayana basılmaz.
 */
export function LedgePressable({
  children,
  faceColor,
  ledgeColor,
  borderColor,
  borderRadius = radiusTokens.md,
  depth = ledgeDepth,
  style,
  containerStyle,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: LedgePressableProps) {
  const colors = useThemeColors();
  const pressed = useSharedValue(0);
  const ledge = ledgeColor ?? colors.border.ledge;

  const faceStyle = useAnimatedStyle(() => ({ transform: [{ translateY: pressed.value * depth }] }));

  return (
    <View style={[{ borderRadius, backgroundColor: depth > 0 ? ledge : 'transparent', paddingBottom: depth }, containerStyle]}>
      <Animated.View style={faceStyle}>
        <Pressable
          disabled={disabled}
          onPressIn={(event) => {
            if (!disabled) {
              pressed.value = withSpring(1, PRESS_SPRING);
              // Yüz eşiğe çöktüğü an: görselle aynı kare.
              pressFeedback();
            }
            onPressIn?.(event);
          }}
          onPressOut={(event) => {
            pressed.value = withSpring(0, PRESS_SPRING);
            onPressOut?.(event);
          }}
          style={[
            {
              borderRadius,
              backgroundColor: faceColor ?? colors.background.surface,
              borderWidth: borderColor ? 1.5 : 0,
              borderColor,
            },
            style,
          ]}
          {...rest}
        >
          {children}
        </Pressable>
      </Animated.View>
    </View>
  );
}
