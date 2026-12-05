import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { ChatRow } from '../components/ChatRow';
import type {
  ChatConversation,
  ChatVariant,
} from '../components/ChatRow';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { COLORS, FONTS, MAIN_DESIGN } from '../theme';

type Props = {
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onOpenChat?: (chat: ChatConversation, variant: ChatVariant) => void;
};

const REQUEST_CHATS: ChatConversation[] = [
  {
    id: 'request-1',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
  },
  {
    id: 'request-2',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
  },
  {
    id: 'request-3',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
  },
  {
    id: 'request-4',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
  },
  {
    id: 'request-5',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
    expiresInDays: 5,
  },
  {
    id: 'request-6',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
    expiresInDays: 5,
  },
];

const APPLICATION_CHATS: ChatConversation[] = [
  {
    id: 'application-1',
    name: 'Maria Quispe',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
  },
  {
    id: 'application-2',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
  },
  {
    id: 'application-3',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
  },
  {
    id: 'application-4',
    name: 'Nickname Usuario',
    service: 'Cuidado de los Niños',
    preview: '¡Buenas! Encontré tu solicitud en mi feed y...',
    time: '00:00 AM',
    expiresInDays: 5,
  },
];

/**
 * Lista de chats con las pestañas “Mis solicitudes” y “Mis postulaciones”.
 * Lienzo del diseño: 402 x 874.
 */
export const ChatsScreen = ({
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onOpenChat,
}: Props) => {
  const [variant, setVariant] = useState<ChatVariant>('request');
  const isRequest = variant === 'request';
  const chats = isRequest ? REQUEST_CHATS : APPLICATION_CHATS;

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <TopBar
          onMenuPress={onMenuPress}
          onNotificationsPress={onNotificationsPress}
        />

        <Text
          style={[
            styles.title,
            isRequest ? styles.titleRequest : styles.titleApplication,
          ]}
        >
          Chat
        </Text>

        <Text style={styles.note}>
          Los chats se eliminarán automáticamente después de 31 días.
        </Text>

        <Pressable
          onPress={() => setVariant('request')}
          style={({ pressed }) => [
            styles.tab,
            styles.tabLeft,
            isRequest ? styles.requestTabActive : styles.requestTabIdle,
            pressed && styles.pressed,
          ]}
          accessibilityRole="tab"
          accessibilityState={{ selected: isRequest }}
          accessibilityLabel="Mis solicitudes"
        >
          <Text
            style={[
              styles.tabTitleRequest,
              isRequest ? styles.tabTextActive : styles.tabTextRequest,
            ]}
          >
            Mis solicitudes
          </Text>
          <Text
            style={[
              styles.tabCaption,
              isRequest ? styles.tabTextActive : styles.tabTextRequest,
            ]}
          >
            Chats Recibidos
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setVariant('application')}
          style={({ pressed }) => [
            styles.tab,
            styles.tabRight,
            !isRequest
              ? styles.applicationTabActive
              : styles.applicationTabIdle,
            pressed && styles.pressed,
          ]}
          accessibilityRole="tab"
          accessibilityState={{ selected: !isRequest }}
          accessibilityLabel="Mis postulaciones"
        >
          <Text
            style={[
              styles.tabTitleApplication,
              !isRequest ? styles.tabTextActive : styles.tabTextApplication,
            ]}
          >
            Mis postulaciones
          </Text>
          <Text
            style={[
              styles.tabCaption,
              !isRequest ? styles.tabTextActive : styles.tabTextApplication,
            ]}
          >
            Chats Iniciados
          </Text>
        </Pressable>

        {chats.map((chat, index) => (
          <ChatRow
            key={chat.id}
            chat={chat}
            variant={variant}
            top={262 + index * 77}
            onPress={() => onOpenChat?.(chat, variant)}
          />
        ))}

        <BottomNavigation activeTab="chats" onChange={onTabChange} />
      </DesignCanvas>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  title: {
    position: 'absolute',
    left: 22,
    top: 131,
    fontFamily: FONTS.montserratBold,
    fontSize: 26,
    lineHeight: 32,
  },
  titleRequest: {
    color: COLORS.teal,
  },
  titleApplication: {
    color: COLORS.chatPurple,
  },
  note: {
    position: 'absolute',
    left: 22,
    top: 166,
    width: 289,
    color: COLORS.deepTeal,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 10,
    lineHeight: 13,
  },
  tab: {
    position: 'absolute',
    top: 191,
    width: 145,
    height: 43,
    borderRadius: 20,
    borderWidth: 2,
  },
  tabLeft: {
    left: 52,
  },
  tabRight: {
    left: 205,
  },
  requestTabActive: {
    backgroundColor: COLORS.teal,
    borderColor: COLORS.deepTeal,
  },
  requestTabIdle: {
    backgroundColor: COLORS.chatTealSoft,
    borderColor: COLORS.deepTeal,
  },
  applicationTabActive: {
    backgroundColor: COLORS.chatPurple,
    borderColor: COLORS.chatPurpleDeep,
  },
  applicationTabIdle: {
    backgroundColor: COLORS.chatPurpleSoft,
    borderColor: COLORS.chatPurpleDeep,
  },
  tabTitleRequest: {
    position: 'absolute',
    left: 20,
    top: 8,
    width: 105,
    textAlign: 'center',
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 13,
    lineHeight: 16,
  },
  tabTitleApplication: {
    position: 'absolute',
    left: 7,
    top: 8,
    width: 131,
    textAlign: 'center',
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 13,
    lineHeight: 16,
  },
  tabCaption: {
    position: 'absolute',
    left: 29,
    top: 26,
    width: 87,
    textAlign: 'center',
    fontFamily: FONTS.nunitoRegular,
    fontSize: 8,
    lineHeight: 11,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  tabTextRequest: {
    color: COLORS.teal,
  },
  tabTextApplication: {
    color: COLORS.chatPurpleDeep,
  },
  pressed: {
    opacity: 0.85,
  },
});
