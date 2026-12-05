import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS, FONTS } from '../theme';

export type MainTab = 'home' | 'discover' | 'activity' | 'chats' | 'profile';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type TabConfig = {
  key: MainTab;
  label: string;
  icon: IconName;
  activeIcon: IconName;
};

const TABS: TabConfig[] = [
  { key: 'home', label: 'Inicio', icon: 'home-outline', activeIcon: 'home' },
  { key: 'discover', label: 'Descubrir', icon: 'grid-outline', activeIcon: 'grid' },
  {
    key: 'activity',
    label: 'Actividad',
    icon: 'document-text-outline',
    activeIcon: 'document-text',
  },
  {
    key: 'chats',
    label: 'Chats',
    icon: 'chatbubbles-outline',
    activeIcon: 'chatbubbles',
  },
  { key: 'profile', label: 'Perfil', icon: 'person-outline', activeIcon: 'person' },
];

const ITEM_WIDTH = 52;
const ITEM_GAP = 28;
const NAV_PADDING = 15;

type Props = {
  activeTab: MainTab;
  onChange?: (tab: MainTab) => void;
};

/**
 * Barra inferior de 5 pestañas.
 * Diseño: fondo #007D6E, ítems de 52 px, icono de 30 px y label de 8.5 px.
 * La pestaña activa usa el icono relleno; las demás, el contorno.
 * Lienzo: 402 x 874.
 */
export const BottomNavigation = ({ activeTab, onChange }: Props) => (
  <View style={styles.nav}>
    <View style={styles.items}>
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange?.(tab.key)}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
          >
            <View style={styles.iconBox}>
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={25}
                color={COLORS.white}
              />
            </View>
            <Text style={styles.label}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    left: 0,
    top: 793,
    width: 402,
    height: 81,
    backgroundColor: COLORS.deepTeal,
    zIndex: 20,
  },
  items: {
    flexDirection: 'row',
    paddingHorizontal: NAV_PADDING,
    paddingTop: 13,
    paddingBottom: 22,
    gap: ITEM_GAP,
  },
  item: {
    width: ITEM_WIDTH,
    height: 46,
    alignItems: 'center',
    gap: 3,
    zIndex: 1,
  },
  iconBox: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    height: 13,
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 8.5,
    lineHeight: 13,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
