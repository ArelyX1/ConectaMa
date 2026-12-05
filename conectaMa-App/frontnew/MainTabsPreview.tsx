import React, { useState } from 'react';
import type { MainTab } from './components/BottomNavigation';
import type {
  ChatConversation,
  ChatVariant,
} from './components/ChatRow';
import { ActivityScreen } from './screens/ActivityScreen';
import { ChatDetailScreen } from './screens/ChatDetailScreen';
import { ChatsScreen } from './screens/ChatsScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RequestFormScreen } from './screens/RequestFormScreen';

type OpenChat = {
  conversation: ChatConversation;
  variant: ChatVariant;
};

/**
 * Vista previa de las pantallas principales con la barra de 5 pestañas.
 * No reemplaza la navegación actual de la app.
 */
export const MainTabsPreview = () => {
  const [tab, setTab] = useState<MainTab>('home');
  const [openChat, setOpenChat] = useState<OpenChat | null>(null);
  const [creatingRequest, setCreatingRequest] = useState(false);

  const handleTabChange = (next: MainTab) => {
    setOpenChat(null);
    setTab(next);
  };

  if (creatingRequest) {
    return (
      <RequestFormScreen
        onClose={() => setCreatingRequest(false)}
        onViewRequest={() => {
          setCreatingRequest(false);
          setTab('activity');
        }}
        onGoHome={() => {
          setCreatingRequest(false);
          setTab('home');
        }}
      />
    );
  }

  if (tab === 'discover') {
    return <DiscoverScreen onTabChange={handleTabChange} />;
  }

  if (tab === 'activity') {
    return <ActivityScreen onTabChange={handleTabChange} />;
  }

  if (tab === 'chats') {
    if (openChat) {
      return (
        <ChatDetailScreen
          variant={openChat.variant}
          name={openChat.conversation.name}
          service={openChat.conversation.service}
          onBack={() => setOpenChat(null)}
        />
      );
    }

    return (
      <ChatsScreen
        onTabChange={handleTabChange}
        onOpenChat={(conversation, variant) =>
          setOpenChat({ conversation, variant })
        }
      />
    );
  }

  if (tab === 'profile') {
    return <ProfileScreen onTabChange={handleTabChange} />;
  }

  return (
    <HomeScreen
      onTabChange={handleTabChange}
      onMamiMatchPress={() => setTab('discover')}
      onAlertPress={() => setCreatingRequest(true)}
    />
  );
};

export default MainTabsPreview;
