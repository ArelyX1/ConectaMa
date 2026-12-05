import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
const PILL_WIDTH = 53;
const TAB_STEP = ITEM_WIDTH + ITEM_GAP;

const pillLeftFor = (index: number) =>
  NAV_PADDING + index * TAB_STEP + (ITEM_WIDTH - PILL_WIDTH) / 2;

type Props = {
  activeTab: MainTab;
  onChange?: (tab: MainTab) => void;
};

/**
 * Barra inferior de 5 pestañas con indicador deslizante.
 * Lienzo: 402 x 874.
 */
export const BottomNavigation = ({ activeTab, onChange }: Props) => {
  const activeIndex = Math.max(
    0,
    TABS.findIndex((tab) => tab.key === activeTab)
  );
  const translateX = useRef(new Animated.Value(pillLeftFor(activeIndex))).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: pillLeftFor(activeIndex),
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [activeIndex, translateX]);

  return (
    <View style={styles.nav}>
      <Animated.View
        pointerEvents="none"
        style={[styles.pill, { transform: [{ translateX }] }]}
      />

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
                  size={24}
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
};

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    left: 0,
    top: 774,
    width: 402,
    height: 100,
    backgroundColor: COLORS.deepTeal,
    zIndex: 20,
  },
  pill: {
    position: 'absolute',
    left: 0,
    top: 13,
    width: PILL_WIDTH,
    height: 46.5,
    borderRadius: 11,
    backgroundColor: COLORS.navHighlight,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  items: {
    flexDirection: 'row',
    paddingHorizontal: NAV_PADDING,
    paddingTop: 13,
    gap: ITEM_GAP,
  },
  item: {
    width: ITEM_WIDTH,
    height: 46.5,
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
