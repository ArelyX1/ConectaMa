import React, { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from '../theme';
import { SpringBottomSheet } from './Animations';
import type { MainTab } from './BottomNavigation';
import {
  actionSheetStyles,
  topBarOverlayStyles,
  topBarStyles as styles,
} from './styles';

type Props = {
  activeTab?: MainTab;
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
};

const QUICK_TABS: {
  key: MainTab;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
}[] = [
  {
    key: 'home',
    label: 'Inicio',
    renderIcon: (active) => (
      <Ionicons
        name={active ? 'home' : 'home-outline'}
        size={22}
        color={COLORS.white}
      />
    ),
  },
  {
    key: 'discover',
    label: 'Descubrir',
    renderIcon: (active) => (
      <Ionicons
        name={active ? 'grid' : 'grid-outline'}
        size={22}
        color={COLORS.white}
      />
    ),
  },
  {
    key: 'activity',
    label: 'Actividad',
    renderIcon: (active) => (
      <MaterialCommunityIcons
        name={active ? 'text-box-check' : 'text-box-check-outline'}
        size={22}
        color={COLORS.white}
      />
    ),
  },
  {
    key: 'chats',
    label: 'Chats',
    renderIcon: (active) => (
      <MaterialCommunityIcons
        name={active ? 'chat' : 'chat-outline'}
        size={22}
        color={COLORS.white}
      />
    ),
  },
  {
    key: 'profile',
    label: 'Perfil',
    renderIcon: (active) => (
      <MaterialCommunityIcons
        name={active ? 'account-circle' : 'account-circle-outline'}
        size={23}
        color={COLORS.white}
      />
    ),
  },
];

const MOCK_NOTIFICATIONS = [
  {
    id: '1',
    title: 'Nueva postulación recibida',
    body: 'Maria Quispe mostró interés en tu solicitud de Niñería por S/ 30.00.',
    time: 'Hace 5 min',
  },
  {
    id: '2',
    title: 'Identidad verificada',
    body: 'Tu documento fue validado correctamente en ConectaMa.',
    time: 'Ayer',
  },
];

export const TopBar = ({
  activeTab,
  onTabChange,
  onMenuPress,
  onNotificationsPress,
}: Props) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <>
      <View style={styles.bar}>
        <Pressable
          onPress={() => {
            setMenuOpen(true);
            onMenuPress?.();
          }}
          style={({ pressed }) => [styles.menu, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Abrir menú rápido"
          hitSlop={8}
        >
          <Ionicons name="menu" size={30} color={COLORS.white} />
        </Pressable>

        <Pressable
          onPress={() => {
            setNotifOpen(true);
            onNotificationsPress?.();
          }}
          style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Notificaciones"
          hitSlop={8}
        >
          <Ionicons name="notifications-outline" size={26} color={COLORS.white} />
        </Pressable>
      </View>

      {/* Menú horizontal verde superpuesto (3 rayas) */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable
          style={topBarOverlayStyles.menuBackdrop}
          onPress={() => setMenuOpen(false)}
        >
          <View style={topBarOverlayStyles.horizontalMenu}>
            {QUICK_TABS.map((item) => {
              const isActive = item.key === activeTab;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => {
                    setMenuOpen(false);
                    onTabChange?.(item.key);
                  }}
                  style={[
                    topBarOverlayStyles.menuItem,
                    isActive && topBarOverlayStyles.menuItemActive,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                >
                  {item.renderIcon(isActive)}
                  <Text style={topBarOverlayStyles.menuLabel}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>

      {/* Panel de notificaciones (Campanita) */}
      <SpringBottomSheet
        visible={notifOpen}
        onClose={() => setNotifOpen(false)}
      >
        <Text style={actionSheetStyles.title}>Notificaciones</Text>
        {MOCK_NOTIFICATIONS.map((item) => (
          <View key={item.id} style={topBarOverlayStyles.notifCard}>
            <Text style={topBarOverlayStyles.notifTitle}>{item.title}</Text>
            <Text style={topBarOverlayStyles.notifBody}>{item.body}</Text>
            <Text style={topBarOverlayStyles.notifTime}>{item.time}</Text>
          </View>
        ))}
        <Pressable
          onPress={() => setNotifOpen(false)}
          style={actionSheetStyles.cancelBtn}
        >
          <Text style={actionSheetStyles.cancelBtnText}>Cerrar</Text>
        </Pressable>
      </SpringBottomSheet>
    </>
  );
};