import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { COLORS, FONTS, MAIN_DESIGN } from '../theme';

type Props = {
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
};

/**
 * Placeholder de Chats.
 * La pestaña existe en el diseño, pero todavía no hay una pantalla de chats
 * definida. Este archivo solo evita que la pestaña quede muerta en la vista
 * previa; se puede reemplazar cuando llegue el diseño real.
 */
export const ChatsPlaceholderScreen = ({
  onTabChange,
  onMenuPress,
  onNotificationsPress,
}: Props) => (
  <View style={styles.screen}>
    <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
      <TopBar
        onMenuPress={onMenuPress}
        onNotificationsPress={onNotificationsPress}
      />

      <Text style={styles.title}>Chats</Text>

      <View style={styles.empty}>
        <Ionicons
          name="chatbubbles-outline"
          size={88}
          color={COLORS.softTeal}
        />
        <Text style={styles.emptyText}>
          Aquí aparecerán tus conversaciones.
        </Text>
      </View>

      <BottomNavigation activeTab="chats" onChange={onTabChange} />
    </DesignCanvas>
  </View>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  title: {
    position: 'absolute',
    left: 22,
    top: 126,
    color: COLORS.teal,
    fontFamily: FONTS.montserratBold,
    fontSize: 26,
    lineHeight: 32,
  },
  empty: {
    position: 'absolute',
    left: 52,
    top: 360,
    width: 298,
    alignItems: 'center',
    gap: 16,
  },
  emptyText: {
    color: COLORS.mutedTeal,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
});
