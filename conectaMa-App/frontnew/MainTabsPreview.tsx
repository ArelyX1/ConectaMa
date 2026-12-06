import React, { useState } from 'react';
import type { SessionUser } from './api/auth';
import { SlideScreen } from './components/Animations';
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

type Props = {
  initialPulse?: boolean;
  user?: SessionUser | null;
  onLogout?: () => void;
};

export const MainTabsPreview = ({
  initialPulse = false,
  user = null,
  onLogout,
}: Props) => {
  const [tab, setTab] = useState<MainTab>('home');
  const [openChat, setOpenChat] = useState<OpenChat | null>(null);
  const [creatingRequest, setCreatingRequest] = useState(false);
  const [activityPulse, setActivityPulse] = useState(initialPulse ? 1 : 0);

  const fullName =
    [
      user?.person?.cname,
      user?.person?.cmiddlename,
      user?.person?.cpaternalsurname,
      user?.person?.cmaternalsurname,
    ]
      .filter(Boolean)
      .join(' ') || 'Usuario';

  const nickname = user?.cusername ? `@${user.cusername}` : '@usuario';
  const documentNumber = user?.person?.cididentificationnumber ?? '';
  const documentLabel = documentNumber
    ? `${
        user?.person?.nididentificationtype === 2 ? 'Pasaporte' : 'DNI'
      } • ${documentNumber.slice(0, 4)}${'*'.repeat(
        Math.max(0, documentNumber.length - 4)
      )}`
    : undefined;

  const handleTabChange = (next: MainTab) => {
    setOpenChat(null);
    setTab(next);
  };

  if (creatingRequest) {
    return (
      <SlideScreen onSwipeBack={() => setCreatingRequest(false)}>
        <RequestFormScreen
          onClose={() => setCreatingRequest(false)}
          onViewRequest={() => {
            setCreatingRequest(false);
            setActivityPulse((p) => p + 1);
            setTab('activity');
          }}
          onGoHome={() => {
            setCreatingRequest(false);
            setActivityPulse((p) => p + 1);
            setTab('home');
          }}
        />
      </SlideScreen>
    );
  }

  if (tab === 'discover') {
    return <DiscoverScreen onTabChange={handleTabChange} />;
  }

  if (tab === 'activity') {
    return (
      <ActivityScreen
        onTabChange={handleTabChange}
        pulseActivity={activityPulse}
      />
    );
  }

  if (tab === 'chats') {
    if (openChat) {
      return (
        <SlideScreen onSwipeBack={() => setOpenChat(null)}>
          <ChatDetailScreen
            variant={openChat.variant}
            name={openChat.conversation.name}
            service={openChat.conversation.service}
            onBack={() => setOpenChat(null)}
          />
        </SlideScreen>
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
    return (
      <ProfileScreen
        initialName={fullName}
        initialNickname={nickname}
        email={user?.cemail}
        documentLabel={documentLabel}
        onLogout={onLogout}
        onTabChange={handleTabChange}
      />
    );
  }

  return (
    <HomeScreen
      userName={user?.person?.cname ?? 'Usuario'}
      onTabChange={handleTabChange}
      onMamiMatchPress={() => setTab('discover')}
      onAlertPress={() => setCreatingRequest(true)}
      pulseActivity={activityPulse}
    />
  );
};

export default MainTabsPreview;