import React from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../theme';
import { topBarStyles as styles } from './styles';

type Props = {
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
};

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