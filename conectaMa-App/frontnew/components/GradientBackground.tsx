import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS } from '../theme';

type Props = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Permite usar otros degradados además del teal → violeta. */
  colors?: readonly [string, string, ...string[]];
};

/**
 * Fondo degradado vertical.
 * Por defecto usa #43A79B → #8491DB.
 */
export const GradientBackground = ({
  children,
  style,
  colors = GRADIENTS.tealViolet,
}: Props) => (
  <LinearGradient
    colors={colors}
    start={{ x: 0.5, y: 0 }}
    end={{ x: 0.5, y: 1 }}
    style={[styles.fill, style]}
  >
    {children}
  </LinearGradient>
);

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
