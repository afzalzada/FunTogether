import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, shadows, borderRadius } from '../theme/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  gradient?: boolean;
  gradientColors?: string[];
  shadow?: 'sm' | 'md' | 'lg';
  padding?: number;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  gradient = false,
  gradientColors = colors.gradients.primary,
  shadow = 'md',
  padding = 16,
}) => {
  const cardStyle = [
    styles.card,
    shadows[shadow],
    { padding },
    style,
  ];

  if (gradient) {
    return (
      <LinearGradient
        colors={gradientColors}
        style={cardStyle}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {children}
      </LinearGradient>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    marginVertical: 8,
  },
});