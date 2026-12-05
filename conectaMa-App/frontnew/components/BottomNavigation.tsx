import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from '../theme';
import { FloatingIcon } from './Animations';
import { bottomNavStyles as styles, discoverIconStyles } from './styles';

export type MainTab = 'home' | 'discover' | 'activity' | 'chats' | 'profile';

type TabConfig = {
  key: MainTab;
  label: string;
};

const TABS: TabConfig[] = [
  { key: 'home', label: 'Inicio' },
  { key: 'discover', label: 'Descubrir' },
  { key: 'activity', label: 'Actividad' },
  { key: 'chats', label: 'Chats' },
  { key: 'profile', label: 'Perfil' },
];

const TAB_STEP = 52 + 28;

const DiscoverGridSearchIcon = ({ color }: { color: string }) => (
  <View style={discoverIconStyles.box}>
    <View
      style={[
        discoverIconStyles.tile,
        discoverIconStyles.topLeft,
        { backgroundColor: color },
      ]}
    />
    <View
      style={[
        discoverIconStyles.tile,
        discoverIconStyles.topRight,
        { backgroundColor: color },
      ]}
    />
    <View
      style={[
        discoverIconStyles.tile,
        discoverIconStyles.bottomLeft,
        { backgroundColor: color },
      ]}
    />
    <View style={[discoverIconStyles.lens, { borderColor: color }]} />
    <View style={[discoverIconStyles.handle, { backgroundColor: color }]} />
  </View>
);

const renderTabIcon = (key: MainTab, isActive: boolean) => {
  switch (key) {
    case 'home':
      return (
        <Ionicons
          name={isActive ? 'home' : 'home-outline'}
          size={25}
          color={COLORS.white}
        />
      );
    case 'discover':
      return <DiscoverGridSearchIcon color={COLORS.white} />;
    case 'activity':
      return (
        <MaterialCommunityIcons
          name={isActive ? 'text-box-check' : 'text-box-check-outline'}
          size={25}
          color={COLORS.white}
        />
      );
    case 'chats':
      return (
        <MaterialCommunityIcons
          name={isActive ? 'chat' : 'chat-outline'}
          size={25}
          color={COLORS.white}
        />
      );
    case 'profile':
      return (
        <MaterialCommunityIcons
          name={isActive ? 'account-circle' : 'account-circle-outline'}
          size={26}
          color={COLORS.white}
        />
      );
  }
};

type Props = {
  activeTab: MainTab;
  onChange?: (tab: MainTab) => void;
  pulseActivity?: number;
};

export const BottomNavigation = ({
  activeTab,
  onChange,
  pulseActivity = 0,
}: Props) => {
  const activeIndex = Math.max(
    0,
    TABS.findIndex((tab) => tab.key === activeTab)
  );
  const translateX = useRef(
    new Animated.Value(activeIndex * TAB_STEP)
  ).current;
  const activityScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: activeIndex * TAB_STEP,
      friction: 9,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, translateX]);

  useEffect(() => {
    if (pulseActivity > 0) {
      Animated.sequence([
        Animated.timing(activityScale, {
          toValue: 1.2,
          duration: 140,
          useNativeDriver: true,
        }),
        Animated.spring(activityScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [pulseActivity, activityScale]);

  return (
    <View style={styles.nav}>
      <Animated.View
        pointerEvents="none"
        style={[styles.pill, { transform: [{ translateX }] }]}
      />

      <View style={styles.items}>
        {TABS.map((tab) => {
          const isActive = tab.key === activeTab;
          const isActivity = tab.key === 'activity';
          const shouldFloat = isActive && tab.key !== 'home';
          const iconNode = renderTabIcon(tab.key, isActive);

          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange?.(tab.key)}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <Animated.View
                style={[
                  styles.iconBox,
                  isActivity && { transform: [{ scale: activityScale }] },
                ]}
              >
                {shouldFloat ? (
                  <FloatingIcon triggerKey={activeTab}>{iconNode}</FloatingIcon>
                ) : (
                  iconNode
                )}
              </Animated.View>
              <Text style={styles.label}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};