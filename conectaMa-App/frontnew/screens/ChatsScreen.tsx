import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StaggeredItem } from '../components/Animations';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { ChatRow } from '../components/ChatRow';
import type {
  ChatConversation,
  ChatVariant,
} from '../components/ChatRow';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { MAIN_DESIGN } from '../theme';
import { chatsScreenStyles as styles } from './styles';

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
          activeTab="chats"
          onTabChange={onTabChange}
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
          <StaggeredItem key={`${variant}-${chat.id}`} index={index}>
            <ChatRow
              chat={chat}
              variant={variant}
              top={262 + index * 77}
              onPress={() => onOpenChat?.(chat, variant)}
            />
          </StaggeredItem>
        ))}

        <BottomNavigation activeTab="chats" onChange={onTabChange} />
      </DesignCanvas>
    </View>
  );
};