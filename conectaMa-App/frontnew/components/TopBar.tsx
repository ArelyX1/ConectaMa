import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../theme';

type Props = {
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
};

/**
 * Barra superior oscura de las pantallas principales.
 * Lienzo: 402 x 874.
 */
export const TopBar = ({ onMenuPress, onNotificationsPress }: Props) => (
  <View style={styles.bar}>
    <Pressable
      onPress={onMenuPress}
      style={({ pressed }) => [styles.menu, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel="Abrir menú"
      hitSlop={6}
    >
      <Ionicons name="menu" size={30} color={COLORS.white} />
    </Pressable>

    <Pressable
      onPress={onNotificationsPress}
      style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel="Notificaciones"
      hitSlop={6}
    >
      <Ionicons name="notifications-outline" size={28} color={COLORS.white} />
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 402,
    height: 97,
    backgroundColor: COLORS.deepTeal,
    zIndex: 10,
  },
  menu: {
    position: 'absolute',
    left: 21,
    top: 43,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bell: {
    position: 'absolute',
    left: 341,
    top: 43,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
