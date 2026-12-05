import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENTS } from '../theme';
import { sharedStyles } from './styles';

type Props = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Permite usar otros degradados además del teal → violeta. */
  colors?: readonly [string, string, ...string[]];
};

export const GradientBackground = ({
  children,
  style,
  colors = GRADIENTS.tealViolet,
}: Props) => (
  <LinearGradient
    colors={colors}
    start={{ x: 0.5, y: 0 }}
    end={{ x: 0.5, y: 1 }}
    style={[sharedStyles.fill, style]}
  >
    {children}
  </LinearGradient>
);