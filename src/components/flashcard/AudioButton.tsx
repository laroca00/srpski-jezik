import { useEffect } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { buttonRipple } from '@design/components';
import { spacing } from '@design/spacing';
import { useAudio } from '@hooks/useAudio';
import { useThemeColors, useDesignTokens, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

interface AudioButtonProps {
  wordId: string;
  audioUrl?: string;
  /** expo-speech TTS fallback için Sırpça metin (audioUrl yoksa veya indirilemezse kullanılır). */
  text: string;
  size?: number;
  /** Soru/kart yüklendiğinde bir kere otomatik çal. */
  autoPlay?: boolean;
  /** Ana butonun yanında küçük bir "baştan çal" ikonu gösterir (ör. Pronunciation Challenge). */
  showReplay?: boolean;
}

export function AudioButton({ wordId, audioUrl, text, size = 48, autoPlay = false, showReplay = false }: AudioButtonProps) {
  const colors = useThemeColors();
  const { shadows } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { play, pause, replay, isLoading, isPlaying, isPaused } = useAudio({ wordId, audioUrl, fallbackText: text });
  const pulse = useSharedValue(1);
  const iconSize = Math.round(size * 0.42);

  useEffect(() => {
    if (autoPlay) {
      play();
    }
    // Sadece mount'ta bir kere — soru/kart değişince bileşen zaten key ile yeniden mount edilir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isPlaying) {
      pulse.value = withRepeat(withSequence(withTiming(1.08, { duration: 320 }), withTiming(1, { duration: 320 })), -1, true);
    } else {
      pulse.value = withTiming(1, { duration: 150 });
    }
  }, [isPlaying, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const handlePress = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const icon = isPlaying ? 'pause' : isPaused ? 'play' : 'volume-medium-outline';

  return (
    <View style={styles.row}>
      <Animated.View style={pulseStyle}>
        <Pressable
          onPress={handlePress}
          disabled={isLoading}
          android_ripple={{ ...buttonRipple, color: `${colors.brand.primary}2E` }}
          hitSlop={8}
          style={[styles.button, shadows.soft, { width: size, height: size, borderRadius: size / 2 }]}
        >
          {isLoading ? (
            <ActivityIndicator size={size >= 64 ? 'large' : 'small'} color={colors.brand.primary} />
          ) : (
            <Ionicons name={icon} size={iconSize} color={colors.brand.primary} />
          )}
        </Pressable>
      </Animated.View>

      {showReplay && (
        <Pressable
          onPress={replay}
          disabled={isLoading}
          hitSlop={8}
          style={[styles.replayButton, shadows.soft]}
        >
          <Ionicons name="refresh" size={16} color={colors.text.secondary} />
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
    },
    button: {
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.background.surface,
      borderWidth: 1,
      borderColor: colors.border.default,
    },
    replayButton: {
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.background.secondary,
    },
  };
}
