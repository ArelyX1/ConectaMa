import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS } from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
};

/**
 * Botón blanco de 283 x 56 del diseño.
 */
export const PrimaryButton = ({ label, onPress, style, labelStyle }: Props) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}
  >
    <Text style={[styles.label, labelStyle]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    width: 283,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 24,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
});
